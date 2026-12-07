import * as service from "../services/webhook.service.js";
import { serviceHandler } from "../utils/serviceHandler.js";
export const razorpayWebhook = serviceHandler(service.razorpayWebhook);
