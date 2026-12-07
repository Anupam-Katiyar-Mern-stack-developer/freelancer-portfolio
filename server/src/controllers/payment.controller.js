import * as service from "../services/payment.service.js";
import { serviceHandler } from "../utils/serviceHandler.js";
export const paymentInfo = serviceHandler(service.paymentInfo);
export const createOrder = serviceHandler(service.createOrder);
export const verifyPayment = serviceHandler(service.verifyPayment);
