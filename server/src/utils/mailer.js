import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import nodemailer from 'nodemailer';
import {env} from '../config/env.js';
import {gmailSession} from '../services/gmail.service.js';
import {escapeHtml} from './input.js';
const logoPath=fileURLToPath(new URL('../../../client/public/anukode-logo.png',import.meta.url));
const smtp=env.gmailUser&&env.gmailAppPassword?nodemailer.createTransport({service:'gmail',auth:{user:env.gmailUser,pass:env.gmailAppPassword},connectionTimeout:15000,socketTimeout:20000}):null;
function shell({title,preheader='',body}){
 const logo=existsSync(logoPath)?'<img src="cid:studio-logo" alt="Logo" width="180" style="max-height:70px;object-fit:contain;margin-bottom:20px"/>':`<strong>${escapeHtml(env.brandName)}</strong>`;
 return `<!doctype html><html><body style="margin:0;background:#f3f6fa;font-family:Arial,sans-serif;color:#243146"><span style="display:none">${escapeHtml(preheader)}</span><div style="max-width:640px;margin:30px auto;border:1px solid #e1e8f0;border-radius:16px;overflow:hidden;background:white"><div style="padding:32px">${logo}<h1 style="font-size:24px;color:#142d4e">${escapeHtml(title)}</h1><div style="font-size:15px;line-height:1.85">${body}</div></div><div style="padding:22px 32px;background:#142d4e;color:#dbe7f7;font-size:12px">${escapeHtml(env.brandName)} · ${escapeHtml(env.brandTagline)}</div></div></body></html>`;
}
export async function sendMail({to,subject,title,preheader,body}){
 const session=await gmailSession();
 if(!session&&!smtp)return {skipped:true};
 const message={from:{name:env.mailFromName,address:session?.email||env.gmailUser},to,subject,html:shell({title,preheader,body}),attachments:existsSync(logoPath)?[{filename:'logo.png',path:logoPath,cid:'studio-logo'}]:[]};
 if(session){const mime=await nodemailer.createTransport({streamTransport:true,buffer:true,newline:'windows'}).sendMail(message);const response=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:`Bearer ${session.accessToken}`,'Content-Type':'application/json'},body:JSON.stringify({raw:mime.message.toString('base64url')}),signal:AbortSignal.timeout(20000)});if(!response.ok)throw new Error('Gmail did not accept the email');return response.json();}
 try{return await smtp.sendMail(message);}catch(error){
  if(error.code==='EAUTH'||error.responseCode===535||/535-5\.7\.8|BadCredentials/i.test(error.message||'')){
   throw new Error('Gmail rejected the SMTP login. Check that GMAIL_USER is the sending Gmail address and replace GMAIL_APP_PASSWORD in server/.env with a current Google App Password, then restart the server. Do not use your regular Gmail password.');
  }
  throw error;
 }
}
export const button=(label,href)=>`<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#0b6cff;color:white;text-decoration:none;padding:12px 20px;border-radius:10px">${escapeHtml(label)}</a></p>`;
export const kv=(label,value)=>`<div>${escapeHtml(label)}: <strong>${escapeHtml(value??'—')}</strong></div>`;
