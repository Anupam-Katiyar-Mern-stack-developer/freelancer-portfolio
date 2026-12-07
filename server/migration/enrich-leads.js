import pool from '../src/config/database.js';
import { enrichSavedLead } from '../src/services/leads.service.js';

const limit = Number(process.argv.find(value => value.startsWith('--limit='))?.split('=')[1] || 50);
try {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500) throw new Error('Use --limit=1 through --limit=500');
  const { rows } = await pool.query(`SELECT _id FROM business_leads WHERE (email='' OR phone='')
    AND (website<>'' OR $2::boolean) ORDER BY _id LIMIT $1`, [limit, Boolean(process.env.GOOGLE_PLACES_API_KEY)]);
  let complete = 0, partial = 0, failed = 0;
  for (const lead of rows) {
    try {
      const result = await enrichSavedLead(lead._id);
      if (result.contactEnrichment.status === 'complete') complete++;
      else partial++;
      console.log(`[contacts] lead ${lead._id}: ${result.contactEnrichment.status}`);
    } catch (error) {
      failed++;
      console.error(`[contacts] lead ${lead._id}: ${error.message}`);
    }
  }
  console.log(`[contacts] checked=${rows.length} complete=${complete} partial_or_missing=${partial} failed=${failed}`);
  if (!process.env.GOOGLE_PLACES_API_KEY) console.log('[contacts] Google Maps disabled: set GOOGLE_PLACES_API_KEY to look up leads without a website.');
  if (failed) process.exitCode = 1;
} catch (error) {
  console.error('[contacts]', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
