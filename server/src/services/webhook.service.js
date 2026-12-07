import {env} from '../config/env.js';
import pool from '../config/database.js';
import {checkSignature,recordCapturedPayment} from './payment.service.js';
export const razorpayWebhook=async({body,headers})=>{
 if(!env.razorpayWebhookSecret)return {status:503,body:{message:'Webhook secret not configured'}};
 if(!Buffer.isBuffer(body)||!checkSignature(body,headers['x-razorpay-signature'],env.razorpayWebhookSecret))return {status:400,body:{message:'Invalid webhook signature'}};
 let event;try{event=JSON.parse(body.toString());}catch{return {status:400,body:{message:'Invalid JSON'}};}
 if(!event||typeof event!=='object'||Array.isArray(event))return {status:400,body:{message:'Invalid webhook event'}};
 if(event.event==='payment.captured'){
  const payment=event.payload?.payment?.entity;
  if(payment?.id&&payment?.order_id){const own=await pool.query('SELECT _id FROM payments WHERE "razorpayOrderId"=$1',[payment.order_id]);if(own.rowCount)await recordCapturedPayment(payment.id,payment.order_id);}
 }
 return {status:200,body:{received:true}};
};
