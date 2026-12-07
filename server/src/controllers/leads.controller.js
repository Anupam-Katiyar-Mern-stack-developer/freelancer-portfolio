import * as leads from '../services/leads.service.js';
import { createSearch, runSearch } from '../services/lead-search.service.js';
import pool from '../config/database.js';
import { recordId } from '../utils/validateRecord.js';

const fail = message => { throw Object.assign(new Error(message), { statusCode: 400 }); };
const text = (value, label, max = 500) => { if (typeof value !== 'string' || !value.trim() || value.length > max) fail(`${label} is required (max ${max} characters)`); return value.trim(); };
export async function list(req, res) { res.json({ ...await leads.listLeads(), configuration: { aiReady: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_LEAD_MODEL) } }); }
export async function search(req, res) {
    const { category, location, daily = false, useAI = false, screening = false } = req.body || {};
    if (typeof daily !== 'boolean' || typeof useAI !== 'boolean') fail('Daily and AI options must be boolean');
    if (typeof screening !== 'boolean') fail('Screening must be boolean');
    const saved = await createSearch({ category: text(category, 'Business category', 80), location: text(location, 'Location', 150), daily, useAI, screening });
    res.status(202).json({ search: saved });
    void runSearch(saved._id).catch(error => console.error('[lead search]', error.message));
}
export async function schedule(req, res) {
    const id = recordId(req.params.id); if (typeof req.body?.daily !== 'boolean') fail('Daily must be boolean');
    const { rows: [search] } = await pool.query(`UPDATE lead_searches SET daily=$2,"nextRunAt"=CASE WHEN $2 THEN COALESCE("nextRunAt",NOW()+INTERVAL '1 day') ELSE NULL END WHERE _id=$1 RETURNING *`, [id, req.body.daily]);
    if (!search) return res.status(404).json({ message: 'Search not found' }); res.json({ search });
}
export async function rerun(req, res) {
    const id = recordId(req.params.id);
    const result = await pool.query(`UPDATE lead_searches SET "nextRunAt"=NOW() WHERE _id=$1 AND ("leaseUntil" IS NULL OR "leaseUntil"<NOW()) AND ("lastRunAt" IS NULL OR "lastRunAt"<NOW()-INTERVAL '1 minute') RETURNING *`, [id]);
    if (!result.rowCount) return res.status(409).json({ message: 'Search not found, running or recently completed. Wait a minute before retrying.' });
    res.status(202).json({ search: result.rows[0] }); void runSearch(id).catch(error => console.error('[lead search]', error.message));
}
export async function update(req, res) {
    const body = req.body || {}; const data = {};
    if (body.status !== undefined) { if (!['new', 'contacted', 'qualified', 'lost'].includes(body.status)) fail('Invalid lead status'); data.status = body.status; }
    for (const key of ['email', 'phone', 'notes']) if (body[key] !== undefined) { if (typeof body[key] !== 'string' || body[key].length > (key === 'notes' ? 5000 : 250)) fail(`Invalid ${key}`); data[key] = body[key].trim(); }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fail('Enter a valid email');
    res.json({ lead: await leads.updateLead(recordId(req.params.id), data) });
}
export async function convert(req, res) {
    const data = req.body || {}; for (const key of ['email', 'name', 'projectType', 'phone', 'notes']) if (data[key] !== undefined && (typeof data[key] !== 'string' || data[key].length > (key === 'notes' ? 5000 : 250))) fail(`Invalid ${key}`);
    res.json(await leads.convertLead(recordId(req.params.id), data));
}
export async function exportCsv(req, res) { res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="anukode-leads.csv"' }).send(await leads.exportLeads()); }

export async function enrichContacts(req, res) {
  res.json({ lead: await leads.enrichSavedLead(recordId(req.params.id)) });
}
