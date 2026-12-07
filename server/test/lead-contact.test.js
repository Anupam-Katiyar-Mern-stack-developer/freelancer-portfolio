import test from 'node:test';
import assert from 'node:assert/strict';
import { extractBusinessContacts, contactPageLinks, enrichBusinessContacts, googleBusinessCandidate } from '../src/services/lead-contact.service.js';
import { publicPage, pinnedAddressLookup } from '../src/services/website-audit.service.js';

test('pinned DNS supports Node autoSelectFamily and single-address lookups', () => {
  const lookup = pinnedAddressLookup('93.184.215.14');
  lookup('business.test', { all: true }, (error, addresses) => {
    assert.equal(error, null);
    assert.deepEqual(addresses, [{ address: '93.184.215.14', family: 4 }]);
  });
  lookup('business.test', {}, (error, address, family) => {
    assert.equal(error, null);
    assert.equal(address, '93.184.215.14');
    assert.equal(family, 4);
  });
});

test('extracts published mailto, structured data and visible contacts without guessing', () => {
  const result = extractBusinessContacts(`<a href="mailto:hello%40bistro.test?subject=Hi">Email</a>
    <a href="tel:+91-9876543210">Call</a>
    <script type="application/ld+json">{"@type":"Restaurant","email":"bookings@bistro.test","telephone":"+91 98765 43210"}</script>
    <p>Owner: info&#64;bistro.test</p><script>const fake="tracking@analytics.test"</script>`);
  assert.deepEqual(result.emails, ['hello@bistro.test', 'bookings@bistro.test', 'info@bistro.test']);
  assert.ok(result.phones.includes('+91-9876543210'));
  assert.deepEqual(extractBusinessContacts('<p>No contact details listed</p>'), { emails: [], phones: [] });
});

test('contact crawler follows at most two same-origin relevant pages', () => {
  const links = contactPageLinks('<a href="/contact">Contact</a><a href="https://other.test/contact">External</a><a href="/about">About</a><a href="/locations">Branches</a>', 'https://bistro.test/');
  assert.deepEqual(links, ['https://bistro.test/contact', 'https://bistro.test/about']);
});

test('enriches missing contacts from the actual contact page and records provenance', async () => {
  const pages = [];
  const result = await enrichBusinessContacts({ name: 'Bistro', location: 'Kanpur', website: 'https://bistro.test', phone: '9999999999', email: '' }, {
    page: async url => {
      pages.push(url);
      return { url, status: 200, text: url.endsWith('/contact') ? '<a href="mailto:hello@bistro.test">Email</a><a href="tel:8888888888">Call</a>' : '<a href="/contact">Contact</a>' };
    },
  });
  assert.equal(result.email, 'hello@bistro.test');
  assert.equal(result.phone, '9999999999');
  assert.equal(result.contactEnrichment.status, 'complete');
  assert.equal(result.contactEnrichment.sources[0].url, 'https://bistro.test/contact');
  assert.equal(pages.length, 2);
});

test('failed website lookup keeps the lead and records why contacts are missing', async () => {
  const result = await enrichBusinessContacts({ name: 'Bistro', website: 'https://bistro.test', email: '', phone: '9999999999' }, {
    page: async () => { throw new Error('timed out'); },
  });
  assert.equal(result.phone, '9999999999');
  assert.equal(result.email, '');
  assert.match(result.contactEnrichment.warnings[0], /timed out/);
});

test('Google lookup requires one matching name and city, rejecting ambiguous branches', async () => {
  const previous = process.env.GOOGLE_PLACES_API_KEY;
  process.env.GOOGLE_PLACES_API_KEY = 'fixture';
  const place = { id: 'fixture', displayName: { text: 'Bistro' }, formattedAddress: 'Mall Road, Kanpur, India', internationalPhoneNumber: '+91 9876543210' };
  try {
    const lead = { name: 'Bistro', location: 'Kanpur, India' };
    const matched = await googleBusinessCandidate(lead, async (_url, options) => {
      assert.equal(options.headers['X-Goog-Api-Key'], 'fixture');
      assert.match(options.headers['X-Goog-FieldMask'], /internationalPhoneNumber/);
      return Response.json({ places: [place] });
    });
    assert.equal(matched.id, 'fixture');
    assert.equal(await googleBusinessCandidate(lead, async () => Response.json({ places: [place, place] })), null);
    assert.equal(await googleBusinessCandidate({ ...lead, location: 'Jaipur' }, async () => Response.json({ places: [place] })), null);
    const enriched = await enrichBusinessContacts({ ...lead, email: '', phone: '' }, {
      google: async () => ({ ...place, websiteUri: 'https://bistro.test', googleMapsUri: 'https://maps.google.com/?cid=fixture' }),
      page: async url => ({ url, status: 200, text: '<a href="mailto:hello@bistro.test">Email</a>' }),
    });
    assert.equal(enriched.phone, '+91 9876543210');
    assert.equal(enriched.email, 'hello@bistro.test');
    assert.equal(enriched.contactEnrichment.sources[0].provider, 'google_places');
  } finally {
    if (previous === undefined) delete process.env.GOOGLE_PLACES_API_KEY; else process.env.GOOGLE_PLACES_API_KEY = previous;
  }
});

test('public website fetching blocks private destinations and non-HTTP URLs', async () => {
  await assert.rejects(publicPage('http://127.0.0.1/contact'), /Private\/internal/);
  await assert.rejects(publicPage('file:///etc/passwd'), /Only public/);
});
