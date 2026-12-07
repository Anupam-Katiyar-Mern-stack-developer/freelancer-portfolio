import { recordId } from '../utils/validateRecord.js';
import { listClientsService, getClientService, exportClientsService } from '../services/client.service.js';

export async function listClients(req, res) {
  res.json({ clients: await listClientsService() });
}

export async function getClient(req, res) {
  const result = await getClientService(recordId(req.params.id));
  if (!result) return res.status(404).json({ message: 'Client not found' });
  res.json(result);
}

export async function exportClients(req, res) {
  res.type('text/csv').attachment('clients.csv').send(await exportClientsService());
}
