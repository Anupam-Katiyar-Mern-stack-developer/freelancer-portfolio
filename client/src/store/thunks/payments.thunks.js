import * as service from "../../services/payments.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchPayments = createApiThunk("payments/fetchPayments", service.fetchPayments);
export const fetchPayment = createApiThunk("payments/fetchPayment", service.fetchPayment);
export const createPaymentOrder = createApiThunk("payments/createPaymentOrder", service.createPaymentOrder);
export const verifyPayment = createApiThunk("payments/verifyPayment", service.verifyPayment);
