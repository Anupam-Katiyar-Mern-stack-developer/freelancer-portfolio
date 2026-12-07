import crypto from "crypto";
import Razorpay from "razorpay";
import { env } from "../config/env.js";

export function getRazorpay() {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) throw new Error("Razorpay is not configured");
  return new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret });
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const expected = crypto
    .createHmac("sha256", env.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
