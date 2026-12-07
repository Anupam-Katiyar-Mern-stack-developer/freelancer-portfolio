import { Router } from 'express';
import { listClients, getClient, exportClients } from '../controllers/client.controller.js';
import * as workflow from '../controllers/workflow.controller.js';

const router = Router();
router.get('/', listClients);
router.get('/export', exportClients);
router.post('/:id/requirement-links', workflow.requirementLink);
router.post('/:id/testimonial-links', workflow.testimonialLink);
router.post('/:id/payment-links', workflow.paymentLink);
router.get('/:id/requirements/export', workflow.requirementSheet);
router.get('/:id', getClient);
export default router;
