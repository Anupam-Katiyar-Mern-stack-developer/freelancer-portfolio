import pool from '../config/database.js';
import { env } from '../config/env.js';
import { recordId } from '../utils/validateRecord.js';
import { csvText } from '../utils/csv.js';
import * as outreach from '../services/outreach.service.js';
import * as gmail from '../services/gmail.service.js';
import { createInvite, createOnboarding } from '../services/onboarding.service.js';
import { createClientPaymentLink } from '../services/payment.service.js';

const endpoint = action => async (req, res) => res.json(await action(req));
export const thread = endpoint(async req => {
  const id = recordId(req.params.id);
  const result = await outreach.leadThread(id);
  const lastInbound = Math.max(0, ...result.messages.filter(message => message.direction === 'inbound').map(message => message._id));
  // Only acknowledge the messages included in this response.
  await pool.query('UPDATE business_leads SET "lastReadMessageId"=GREATEST("lastReadMessageId",$2) WHERE _id=$1', [id, lastInbound]);
  return result;
});
export const manualPitch = endpoint(req => outreach.markManualPitch(recordId(req.params.id)));
export const notifications = endpoint(async () => {
  const { rows } = await pool.query(`SELECT l._id,l.name,COUNT(*)::int AS unread,MAX(m."createdAt") AS latest
    FROM business_leads l JOIN lead_messages m ON m."leadId"=l._id
    WHERE m.direction='inbound' AND m._id>l."lastReadMessageId"
    GROUP BY l._id ORDER BY latest DESC`);
  return { unreadCount: rows.reduce((total, row) => total + row.unread, 0), items: rows.slice(0, 5) };
});
export const review = endpoint(req => outreach.reviewLead(recordId(req.params.id), req.body || {}));
export const draft = endpoint(req => outreach.draftPitch(recordId(req.params.id)));
export const pitch = endpoint(req => outreach.pitchLead(recordId(req.params.id), req.body || {}));
export const ready = endpoint(req => outreach.dealReady(recordId(req.params.id)));
export const inbox = endpoint(async req => gmail.syncLeadInbox((await outreach.leadThread(recordId(req.params.id))).lead));
export const gmailStatus = endpoint(() => gmail.gmailStatus());
export const gmailAuth = endpoint(() => gmail.gmailAuthUrl());
export const disconnectGmail = endpoint(async () => { await pool.query('DELETE FROM gmail_connection'); return { connected: false }; });
export async function gmailCallback(req, res) { await gmail.connectGmail(req.query.code, req.query.state); res.redirect(`${env.frontendUrl}/admin/leads?gmail=connected`); }
export const conversation = endpoint(req => outreach.publicConversation(req.params.token));
export const reply = endpoint(req => outreach.replyConversation(req.params.token, req.body || {}));
export const onboarding = endpoint(req => createOnboarding(req.body || {}));
export const requirementLink = endpoint(req => createInvite(recordId(req.params.id), 'requirement', req.body?.sendEmail === true));
export const testimonialLink = endpoint(req => createInvite(recordId(req.params.id), 'testimonial', req.body?.sendEmail === true));
export const paymentLink = endpoint(req => createClientPaymentLink(recordId(req.params.id), req.body || {}));
export const payments = endpoint(async () => {
  const { rows } = await pool.query(`SELECT p._id,p.label,p.amount,p.currency,p.status,p."projectRef",p."createdAt",p."razorpayPaymentId",json_build_object('name',c.name,'email',c.email) AS "clientId" FROM payments p JOIN clients c ON c._id=p."clientId" ORDER BY p._id DESC`);
  return { payments: rows };
});
export async function requirementSheet(req, res) {
  const { rows: [client] } = await pool.query('SELECT requirements FROM clients WHERE _id=$1', [recordId(req.params.id)]);
  if (!client) return res.status(404).json({ message: 'Client not found' });
  res.type('text/csv').attachment('requirements.csv').send(csvText(['field', 'value'], Object.entries(client.requirements || {}).map(([field, value]) => ({ field, value: typeof value === 'object' ? JSON.stringify(value) : value }))));
}
