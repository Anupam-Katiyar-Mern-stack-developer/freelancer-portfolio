import pool from '../config/database.js';

export async function pruneExpiredLeads() {
  // Replies and client relationships retain their conversation even after discovery expires.
  const result = await pool.query(`DELETE FROM business_leads l
    WHERE l."expiresAt"<=NOW() AND l."clientId" IS NULL AND l."dealReadyAt" IS NULL
    AND NOT EXISTS (SELECT 1 FROM lead_messages m WHERE m."leadId"=l._id AND m.direction='inbound')`);
  return result.rowCount;
}

export async function markLeadRead(id) {
  await pool.query(`UPDATE business_leads SET "lastReadMessageId"=GREATEST("lastReadMessageId",
    COALESCE((SELECT MAX(_id) FROM lead_messages WHERE "leadId"=$1 AND direction='inbound'),0)) WHERE _id=$1`, [id]);
}
