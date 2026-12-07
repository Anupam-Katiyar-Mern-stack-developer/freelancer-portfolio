import { randomUUID } from "node:crypto";
import { mkdir, writeFile, rename, unlink } from "node:fs/promises";
import pool from "../config/database.js";
import { pruneExpiredLeads } from './lead-retention.service.js';
import { enrichBusinessContacts } from './lead-contact.service.js';
import { csvText } from "../utils/csv.js";

export async function refreshLeadSnapshot() {
  const folder = new URL('../../exports/', import.meta.url);
  await mkdir(folder, { recursive: true });
  const temporary = new URL(`leads-${randomUUID()}.tmp`, folder);
  try {
    await writeFile(temporary, await exportLeads(), { flag: 'wx' });
    await rename(temporary, new URL('leads.csv', folder));
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

export async function listLeads() {
  if (await pruneExpiredLeads()) await refreshLeadSnapshot();
  const [leads, searches] = await Promise.all([
    pool.query('SELECT * FROM business_leads ORDER BY "createdAt" DESC,_id DESC LIMIT 2000'),
    pool.query('SELECT * FROM lead_searches ORDER BY _id DESC LIMIT 100'),
  ]);
  return { items: leads.rows, searches: searches.rows };
}

export async function updateLead(id, data) {
  const result = await pool.query(`UPDATE business_leads SET status=COALESCE($2,status),notes=COALESCE($3,notes),email=COALESCE($4,email),phone=COALESCE($5,phone),"updatedAt"=NOW() WHERE _id=$1 AND status<>'converted' RETURNING *`, [id, data.status ?? null, data.notes ?? null, data.email ?? null, data.phone ?? null]);
  if (!result.rowCount) throw Object.assign(new Error("Lead not found or already converted"), { statusCode: 409 });
  return result.rows[0];
}

export async function convertLead(id, data) {
  const connection = await pool.connect();
  try {
    await connection.query('BEGIN');
    const { rows: [lead] } = await connection.query('SELECT * FROM business_leads WHERE _id=$1 FOR UPDATE', [id]);
    if (!lead) throw Object.assign(new Error("Lead not found"), { statusCode: 404 });
    if (lead.clientId) {
      const { rows: [client] } = await connection.query('SELECT * FROM clients WHERE _id=$1', [lead.clientId]);
      await connection.query('COMMIT');
      return { client, alreadyConverted: true };
    }
    const email = String(data.email || lead.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error("Add a valid client email before conversion"), { statusCode: 400 });
    const phone = data.phone ?? lead.phone;
    const notes = data.notes ?? lead.notes;
    const { rows: [client] } = await connection.query(`INSERT INTO clients ("projectRef",name,"businessName",email,phone,status,source,"projectType",notes,"createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,'scope_review','lead_search',$6,$7,NOW(),NOW()) RETURNING *`, [`PROJECT-${randomUUID().slice(0, 12).toUpperCase()}`, String(data.name || lead.name).trim(), lead.name, email, phone, String(data.projectType || 'Business Website'), notes]);
    await connection.query(`UPDATE business_leads SET "clientId"=$2,status='converted',email=$3,phone=$4,notes=$5,"updatedAt"=NOW() WHERE _id=$1`, [id, client._id, email, phone, notes]);
    await connection.query('COMMIT');
    return { client, alreadyConverted: false };
  } catch (error) { await connection.query('ROLLBACK'); throw error; }
  finally { connection.release(); }
}

export async function exportLeads() {
  const { rows } = await pool.query('SELECT * FROM business_leads ORDER BY _id DESC');
  return csvText(['_id', 'name', 'category', 'location', 'address', 'email', 'phone', 'website', 'sourceUrl', 'status', 'notes', 'clientId', 'createdAt', 'contactSources', 'sourceLicense'], rows.map(row => ({ ...row, contactSources: JSON.stringify(row.contactEnrichment?.sources || []), sourceLicense: '© OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright' })));
}


export async function enrichSavedLead(id) {
  const { rows: [lead] } = await pool.query('SELECT * FROM business_leads WHERE _id=$1', [id]);
  if (!lead) throw Object.assign(new Error('Lead not found'), { statusCode: 404 });
  const enriched = await enrichBusinessContacts(lead);
  const { rows: [updated] } = await pool.query(`UPDATE business_leads SET
    email=COALESCE(NULLIF(email,''),$2),phone=COALESCE(NULLIF(phone,''),$3),
    website=COALESCE(NULLIF(website,''),$4),"contactEnrichment"=$5,"updatedAt"=NOW()
    WHERE _id=$1 RETURNING *`, [id,enriched.email||'',enriched.phone||'',enriched.website||'',enriched.contactEnrichment]);
  if (!updated) throw Object.assign(new Error('Lead no longer available'), { statusCode: 404 });
  await refreshLeadSnapshot();
  return updated;
}
