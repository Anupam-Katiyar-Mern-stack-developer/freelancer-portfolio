import http from 'node:http';
import https from 'node:https';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

function publicIPv4(ip) {
  const p = ip.split('.').map(Number);
  return isIP(ip) === 4 && ![0, 10, 127].includes(p[0]) && p[0] < 224 && !(p[0] === 169 && p[1] === 254) && !(p[0] === 172 && p[1] >= 16 && p[1] <= 31) && !(p[0] === 192 && (p[1] === 168 || p[1] === 0)) && !(p[0] === 100 && p[1] >= 64 && p[1] <= 127) && !(p[0] === 198 && (p[1] === 18 || p[1] === 19));
}
export function pinnedAddressLookup(address) {
  return (_hostname, options, callback) => options?.all
    ? callback(null, [{ address, family: 4 }])
    : callback(null, address, 4);
}
export async function publicPage(address, redirects = 0, deadline = Date.now() + 12000) {
  if (Date.now() >= deadline) throw new Error('Website check timed out');
  const url = new URL(address);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || (url.port && !['80', '443'].includes(url.port))) throw new Error('Only public HTTP(S) websites can be checked');
  const addresses = await lookup(url.hostname, { family: 4, all: true });
  if (!addresses.length || addresses.some(item => !publicIPv4(item.address))) throw new Error('Private/internal destinations are blocked');
  const result = await new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? https : http).get(url, { headers: { 'User-Agent': 'AnukodeWebsiteReview/1.0', 'Accept': 'text/html' }, lookup: pinnedAddressLookup(addresses[0].address) }, response => {
      if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location) { response.resume(); resolve({ redirect: new URL(response.headers.location, url).href }); return; }
      if (!(response.headers['content-type'] || '').includes('text/html')) { response.resume(); reject(new Error('The URL did not return an HTML page')); return; }
      response.setEncoding('utf8');
      let text = '', size = 0; response.on('data', chunk => { size += Buffer.byteLength(chunk); if (size > 1024 * 1024) { response.destroy(); reject(new Error('Page too large for a quick audit')); } else text += chunk; });
      response.on('end', () => resolve({ url: url.href, status: response.statusCode, text })); response.on('error', reject);
    });
    const timer = setTimeout(() => request.destroy(new Error('Website check timed out')), Math.max(1, deadline - Date.now()));
    request.on('close', () => clearTimeout(timer));
    request.setTimeout(10000, () => request.destroy(new Error('Website check timed out'))); request.on('error', reject);
  });
  if (result.redirect) { if (redirects >= 3) throw new Error('Too many redirects'); return publicPage(result.redirect, redirects + 1, deadline); }
  return result;
}
export async function auditWebsite(website) {
  if (!website) return { state: 'unlisted', issues: [], checkedAt: new Date().toISOString(), summary: 'No website listed in source. Confirm with the business.' };
  try {
    const page = await publicPage(/^https?:\/\//i.test(website) ? website : 'https://' + website);
    return analysePage(page);
  } catch (error) { return { state: 'inconclusive', issues: [], checkedAt: new Date().toISOString(), summary: error.message }; }
}
export function analysePage(page) {
  const issues = [];
  if (page.status >= 400) issues.push('Website returned HTTP ' + page.status);
  if (page.url.startsWith('http:')) issues.push('Final page does not use HTTPS');
  if (!/<title\b[^>]*>\s*[^<\s]/i.test(page.text)) issues.push('Page title missing');
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(page.text)) issues.push('Mobile viewport meta tag missing in initial HTML');
  if (!/<meta\b[^>]*name\s*=\s*["']description["']/i.test(page.text)) issues.push('Search description missing in initial HTML');
  return { state: issues.length ? 'issues_detected' : 'no_issues_detected', issues, checkedAt: new Date().toISOString(), finalUrl: page.url, summary: 'Automated homepage checks only; review manually before pitching.' };
}
