import pool from '../config/database.js';
import {env} from '../config/env.js';
import {createPlainToken,hashToken,createProjectRef} from '../utils/tokens.js';
import {sendMail,button} from '../utils/mailer.js';
import {fail,requiredText,textHtml} from '../utils/input.js';

export async function createInvite(clientId,type='requirement',sendEmail=false){
 const token=createPlainToken();
 const db=await pool.connect();let client;
 try{await db.query('BEGIN');const result=await db.query('SELECT * FROM clients WHERE _id=$1 FOR UPDATE',[clientId]);client=result.rows[0];if(!client)fail('Client not found',404);
 await db.query('UPDATE invites SET active=FALSE WHERE "clientId"=$1 AND type=$2',[clientId,type]);
 await db.query(`INSERT INTO invites("clientId",type,"tokenHash","expiresAt","createdAt","updatedAt") VALUES ($1,$2,$3,NOW()+INTERVAL '14 days',NOW(),NOW())`,[clientId,type,hashToken(token)]);
 if(type==='requirement')await db.query(`UPDATE clients SET status=CASE WHEN status IN ('lead','scope_review') THEN 'invite_sent' ELSE status END,"updatedAt"=NOW() WHERE _id=$1`,[clientId]);
 await db.query('COMMIT');}catch(error){await db.query('ROLLBACK');throw error;}finally{db.release();}
 const path=type==='requirement'?'requirements':'testimonial';const link=`${env.frontendUrl}/client/${path}/${token}`;
 let emailStatus='not_requested';if(sendEmail){try{const result=await sendMail({to:client.email,subject:`${type==='requirement'?'Project requirements':'Project feedback'} — ${client.projectRef}`,title:type==='requirement'?'Let’s plan your project':'Share your project experience',body:`<p>Hi ${textHtml(client.name)},</p><p>Please use your private link below.</p>${button('Open private form',link)}<p>This link expires in 14 days.</p>`});emailStatus=result.skipped?'not_configured':'accepted';}catch{emailStatus='failed';}}
 return {link,emailStatus};
}
export async function createOnboarding(body){
 const name=requiredText(body.name,'Name',200),email=requiredText(body.email,'Email',250).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail('Valid email required');
 const {rows:[client]}=await pool.query(`INSERT INTO clients("projectRef",name,email,"businessName","projectType","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,NOW(),NOW()) RETURNING *`,[createProjectRef(),name,email,String(body.businessName||'').slice(0,250),String(body.projectType||'Business Website').slice(0,250)]);
 return {client,...await createInvite(client._id,'requirement',body.sendEmail===true)};
}
async function getInvite(token,type,connection=pool,lock=false){
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))fail('Invalid private link',404);
 const result=await connection.query(`SELECT i._id AS "inviteId",c.* FROM invites i JOIN clients c ON c._id=i."clientId" WHERE i."tokenHash"=$1 AND i.type=$2 AND i.active=TRUE AND i."usedAt" IS NULL AND i."expiresAt">NOW() ${lock?'FOR UPDATE OF i,c':''}`,[hashToken(token),type]);if(!result.rowCount)fail('Private link expired or already submitted',410);return result.rows[0];
}
export const getRequirementInvite=async({params})=>{const client=await getInvite(params.token,'requirement');return {status:200,body:{client:{name:client.name,businessName:client.businessName,projectRef:client.projectRef,projectType:client.projectType}}};};
export const getTestimonialInvite=async({params})=>{const client=await getInvite(params.token,'testimonial');return {status:200,body:{client:{name:client.name,businessName:client.businessName,projectRef:client.projectRef,projectType:client.projectType}}};};
export const submitRequirements=async({params,body})=>{
 if(!body||body.consent!==true)fail('Consent is required');
 const allowed=['projectGoals','requiredPages','bookingSystem','menuManagement','onlineOrdering','businessName','phone','projectType','targetMarket','productTypes','openVendorRegistration','vendorApproval','productApproval','multiVendorCart','onlinePayment','cod','returns','commission','shippingMode','commissionModel','referenceWebsites','budgetRange','targetLaunch','brandAssets','additionalRequirements'];
 const requirements={consent:true};for(const key of allowed)if(body[key]!==undefined){if(typeof body[key]!=='string'||body[key].length>5000)fail(`Invalid ${key}`);requirements[key]=body[key].trim();}
 const db=await pool.connect();try{await db.query('BEGIN');const client=await getInvite(params.token,'requirement',db,true);await db.query(`UPDATE clients SET requirements=$2,"businessName"=COALESCE(NULLIF($3,''),"businessName"),phone=COALESCE(NULLIF($4,''),phone),status='requirements_received',"lastActivityAt"=NOW(),"updatedAt"=NOW() WHERE _id=$1`,[client._id,requirements,requirements.businessName||'',requirements.phone||'']);await db.query('UPDATE invites SET active=FALSE,"usedAt"=NOW(),"updatedAt"=NOW() WHERE _id=$1',[client.inviteId]);await db.query('COMMIT');return {status:200,body:{projectRef:client.projectRef,message:'Requirements received'}};}catch(error){await db.query('ROLLBACK');throw error;}finally{db.release();}
};
export const submitTestimonial=async({params,body})=>{
 const content=requiredText(body?.content,'Feedback',5000);const rating=Number(body?.rating);if(!Number.isInteger(rating)||rating<1||rating>5)fail('Rating must be 1–5');const db=await pool.connect();try{await db.query('BEGIN');const client=await getInvite(params.token,'testimonial',db,true);await db.query(`INSERT INTO testimonials("clientId",name,company,rating,content,approved,"createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,FALSE,NOW(),NOW())`,[client._id,client.name,client.businessName,rating,content]);await db.query('UPDATE invites SET active=FALSE,"usedAt"=NOW() WHERE _id=$1',[client.inviteId]);await db.query('COMMIT');return {status:201,body:{message:'Feedback received'}};}catch(error){await db.query('ROLLBACK');throw error;}finally{db.release();}
};
