import { publicPage } from './website-audit.service.js';

const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const decode = text => String(text).replace(/&#(x[0-9a-f]+|\d+);/gi, (_, value) => {
  const code = value[0].toLowerCase() === 'x' ? parseInt(value.slice(1), 16) : Number(value);
  return code <= 0x10ffff ? String.fromCodePoint(code) : '';
}).replace(/&commat;/gi, '@').replace(/&period;/gi, '.').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"');
const normalize = text => String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function phoneValue(value) {
  const phone = String(value || '').replace(/^(?:tel:)/i, '').split(/[;?]/)[0].trim();
  return /^[+\d()\s.\-]+$/.test(phone) && /^\+?\d{8,15}$/.test(phone.replace(/[()\s.\-]/g, '')) ? phone : '';
}

export function extractBusinessContacts(html) {
  const emails = [], phones = [];
  const addEmail = value => {
    const email = String(value || '').replace(/^mailto:/i, '').split('?')[0].trim().toLowerCase();
    if (emailPattern.test(email) && !/\.(png|jpg|webp|svg)$/i.test(email) && !/@(?:example\.(?:com|org)|sentry\.io)$/i.test(email)) emails.push(email);
  };
  const addPhone = value => { const phone = phoneValue(value); if (phone) phones.push(phone); };
  const decoded = decode(html);
  for (const match of decoded.matchAll(/href\s*=\s*["'](mailto:|tel:)([^"']+)["']/gi)) {
    let value = match[2];
    try { value = decodeURIComponent(value); } catch { /* Retain unescaped text. */ }
    if (match[1].toLowerCase() === 'mailto:') value.split(/[,;]/).forEach(addEmail);
    else addPhone(value);
  }
  for (const match of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const visit = (node, depth = 0) => {
        if (!node || typeof node !== 'object' || depth > 12) return;
        if (typeof node.email === 'string') addEmail(decode(node.email));
        if (typeof node.telephone === 'string') addPhone(node.telephone);
        for (const child of Object.values(node)) if (typeof child === 'object') visit(child, depth + 1);
      };
      visit(JSON.parse(match[1]));
    } catch { /* Invalid structured data does not invalidate the page. */ }
  }
  const visible = decoded.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ');
  for (const match of visible.matchAll(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi)) addEmail(match[0]);
  for (const match of visible.matchAll(/(?:phone|telephone|call|mobile|contact)\s*[:\-]?\s*(\+?\d[\d() .\-]{7,22}\d)/gi)) addPhone(match[1]);
  return { emails: [...new Set(emails)], phones: [...new Set(phones)] };
}

export function contactPageLinks(html, address) {
  const base = new URL(address), links = [];
  for (const match of decode(html).matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try {
      const url = new URL(match[1], base);
      if (url.origin === base.origin && /contact|about|reach|location/i.test(url.pathname + ' ' + match[2]) && url.href !== base.href) {
        url.hash = '';
        links.push(url.href);
      }
    } catch { /* Ignore malformed links. */ }
  }
  return [...new Set(links)].slice(0, 2);
}

export async function googleBusinessCandidate(lead, request = fetch) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  const response = await request('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.internationalPhoneNumber,places.nationalPhoneNumber,places.websiteUri,places.googleMapsUri' },
    body: JSON.stringify({ textQuery: `${lead.name} ${lead.address || ''} ${lead.location}`, pageSize: 5 }),
  });
  if (!response.ok) throw new Error(`Google Places lookup failed (${response.status})`);
  const data = await response.json();
  const city = normalize(lead.location.split(',')[0]);
  const matches = (data.places || []).filter(place => normalize(place.displayName?.text) === normalize(lead.name)
    && city && ` ${normalize(place.formattedAddress)} `.includes(` ${city} `));
  // Ambiguous branches must be reviewed instead of assigning another branch's contacts.
  return matches.length === 1 ? matches[0] : null;
}

export async function enrichBusinessContacts(lead, { page = publicPage, google = googleBusinessCandidate } = {}) {
  const result = { ...lead };
  const report = { checkedAt: new Date().toISOString(), sources: [...(lead.contactEnrichment?.sources || [])], warnings: [], status: 'not_found' };
  const record = (field, value, url, provider) => {
    if (!result[field] && value) {
      result[field] = value;
      report.sources.push({ field, url, provider });
    }
  };
  if (result.email && result.phone) return { ...result, contactEnrichment: { ...report, status: 'already_complete' } };
  if ((!result.phone || !result.website) && process.env.GOOGLE_PLACES_API_KEY) {
    try {
      const place = await google(lead);
      if (place) {
        record('phone', phoneValue(place.internationalPhoneNumber || place.nationalPhoneNumber), place.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name)}&query_place_id=${encodeURIComponent(place.id)}`, 'google_places');
        record('website', place.websiteUri, place.googleMapsUri, 'google_places');
      } else report.warnings.push('No unambiguous Google business match found.');
    } catch (error) { report.warnings.push(error.message); }
  }
  if (result.website && (!result.email || !result.phone)) {
    try {
      const homepage = await page(/^https?:\/\//i.test(result.website) ? result.website : `https://${result.website}`);
      if (homepage.status >= 400) throw new Error(`Business website returned HTTP ${homepage.status}`);
      const read = content => {
        const contacts = extractBusinessContacts(content.text);
        record('email', contacts.emails[0], content.url, 'business_website');
        record('phone', contacts.phones[0], content.url, 'business_website');
      };
      read(homepage);
      for (const link of contactPageLinks(homepage.text, homepage.url)) {
        if (result.email && result.phone) break;
        try {
          const content = await page(link);
          if (new URL(content.url).origin !== new URL(homepage.url).origin) continue;
          if (content.status < 400) read(content);
        } catch (error) { report.warnings.push(`Contact page unavailable: ${error.message}`); }
      }
    } catch (error) { report.warnings.push(`Website lookup failed: ${error.message}`); }
  } else if (!result.website) {
    report.warnings.push(process.env.GOOGLE_PLACES_API_KEY ? 'No business website found.' : 'No listed website. Configure GOOGLE_PLACES_API_KEY to look up the business on Google Maps.');
  }
  report.status = result.email && result.phone ? 'complete' : result.email || result.phone ? 'partial' : 'not_found';
  return { ...result, contactEnrichment: report };
}

export async function enrichLeadBatch(leads) {
  for (let index = 0; index < leads.length; index += 4) {
    await Promise.all(leads.slice(index, index + 4).map(async (lead, offset) => {
      leads[index + offset] = await enrichBusinessContacts(lead);
    }));
  }
  return leads;
}
