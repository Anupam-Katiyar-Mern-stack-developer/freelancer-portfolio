import pool from '../config/database.js';
import { csvText } from '../utils/csv.js';

export async function listClientsService() {
  const result = await pool.query('SELECT * FROM clients ORDER BY "updatedAt" DESC');
  return result.rows;
}

export async function getClientService(id) {
  const { rows: [client] } = await pool.query('SELECT * FROM clients WHERE _id=$1', [id]);
  if (!client) return null;
  const { rows: payments } = await pool.query('SELECT _id,label,amount,currency,status,"createdAt","razorpayPaymentId" FROM payments WHERE "clientId"=$1 ORDER BY _id DESC', [id]);
  const { rows: [lead] } = await pool.query('SELECT _id FROM business_leads WHERE "clientId"=$1', [id]);
  return { client, payments, leadId: lead?._id || null };
}

export async function exportClientsService() {
  const { rows } = await pool.query('SELECT * FROM clients ORDER BY _id DESC');
  return csvText(['projectRef','name','businessName','email','phone','status','projectType'], rows);
}
