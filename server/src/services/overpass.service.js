const defaultEndpoints = [
  // The Asia regional instance is currently more reliable than the overloaded global endpoint.
  'https://ovp.dresel.systems/api-as/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

export async function queryBusinesses(query, request = fetch) {
  const endpoints = [...new Set([
    defaultEndpoints[0],
    process.env.LEAD_OVERPASS_URL,
    ...(process.env.LEAD_OVERPASS_FALLBACK_URLS || '').split(',').map(value => value.trim()),
    ...defaultEndpoints.slice(1),
  ].filter(Boolean))];
  const failures = [];
  for (const endpoint of endpoints) {
    try {
      const response = await request(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          'User-Agent': process.env.LEAD_USER_AGENT || 'AnukodeStudioLeadManager/1.0 (business directory search)',
        },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      let result;
      try { result = await response.json(); }
      catch { throw new Error('non-JSON response'); }
      if (result.remark) throw new Error('provider query timed out');
      if (!Array.isArray(result.elements)) throw new Error('invalid business data');
      return result;
    } catch (error) {
      failures.push(`${new URL(endpoint).hostname}: ${error.name === 'TimeoutError' ? 'timed out' : error.message}`);
    }
  }
  throw Object.assign(new Error(`Business providers unavailable. Retry shortly. ${failures.join('; ')}`), { statusCode: 502 });
}

export function businessQuery(tag, bbox) {
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)
    || bbox[0] < -90 || bbox[1] > 90 || bbox[2] < -180 || bbox[3] > 180
    || bbox[0] >= bbox[1] || bbox[2] >= bbox[3] || bbox[1] - bbox[0] > 2 || bbox[3] - bbox[2] > 2) {
    throw Object.assign(new Error('Invalid location boundary. Choose a city or neighbourhood.'), { statusCode: 400 });
  }
  const bounds = `${bbox[0]},${bbox[2]},${bbox[1]},${bbox[3]}`;
  const selectors = [`["${tag[0]}"="${tag[1]}"]`];
  if (tag[0] === 'leisure' && tag[1] === 'fitness_centre') {
    selectors.push('["leisure"="sports_centre"]["sport"~"(^|;)fitness(;|$)"]', '["amenity"="gym"]');
  }
  return `[out:json][timeout:20];(${selectors.map(selector => `nwr${selector}["name"](${bounds});`).join('')});out tags 200;`;
}
