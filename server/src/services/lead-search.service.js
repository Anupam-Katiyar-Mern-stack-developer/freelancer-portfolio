import pool from '../config/database.js';
import { discoverBusinesses } from './lead-provider.service.js';
import { refreshLeadSnapshot } from './leads.service.js';
import { pruneExpiredLeads } from './lead-retention.service.js';
import { syncRecentLeadReplies } from './gmail.service.js';

export async function createSearch(data) {
  if(data.useAI && (!process.env.OPENAI_API_KEY || !process.env.OPENAI_LEAD_MODEL))throw Object.assign(new Error('Configure OPENAI_API_KEY and OPENAI_LEAD_MODEL in server/.env first'),{statusCode:503});
  const {rows:[search]}=await pool.query('INSERT INTO lead_searches(category,location,daily,"useAI",screening,"nextRunAt") VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *',[data.category,data.location,data.daily,data.useAI,data.screening===true]);
  return search;
}

export async function runSearch(id) {
  const lock=await pool.connect();let locked=false;
  try {
    locked=(await lock.query('SELECT pg_try_advisory_lock(5062026) AS acquired')).rows[0].acquired;
    if(!locked)return false;
    const {rows:[search]}=await lock.query(`UPDATE lead_searches SET "leaseUntil"=NOW()+INTERVAL '10 minutes',"lastError"='' WHERE _id=$1 AND ("leaseUntil" IS NULL OR "leaseUntil"<NOW()) RETURNING *`,[id]);
    if(!search)return false;
    try {
      const leads=await discoverBusinesses(search);let added=0;
      for(const lead of leads){
        const result=await lock.query(`INSERT INTO business_leads ("searchId","sourceKey",name,category,location,address,email,phone,website,"sourceUrl",notes,"socialLinks","websiteAudit","contactEnrichment") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT("sourceKey") DO UPDATE SET email=COALESCE(NULLIF(business_leads.email,''),EXCLUDED.email),phone=COALESCE(NULLIF(business_leads.phone,''),EXCLUDED.phone),website=COALESCE(NULLIF(business_leads.website,''),EXCLUDED.website),"contactEnrichment"=CASE WHEN business_leads."contactEnrichment"='{}'::jsonb THEN EXCLUDED."contactEnrichment" ELSE business_leads."contactEnrichment" END,"updatedAt"=NOW(),"socialLinks"=EXCLUDED."socialLinks" || business_leads."socialLinks","websiteAudit"=CASE WHEN EXCLUDED."websiteAudit" ? 'checkedAt' THEN EXCLUDED."websiteAudit" ELSE business_leads."websiteAudit" END RETURNING (xmax=0) AS inserted`,[id,lead.sourceKey,lead.name,lead.category,lead.location,lead.address,lead.email,lead.phone,lead.website,lead.sourceUrl,lead.notes,lead.socialLinks||{},lead.websiteAudit||{},lead.contactEnrichment||{}]);
        added+=result.rows[0]?.inserted ? 1 : 0;
      }
      await refreshLeadSnapshot();
      await lock.query(`UPDATE lead_searches SET "lastRunAt"=NOW(),"lastCount"=$2,"lastResult"=$3,"leaseUntil"=NULL,"nextRunAt"=CASE WHEN daily THEN NOW()+INTERVAL '1 day' ELSE NULL END WHERE _id=$1`,[id,added,{...leads.diagnostics, imported: leads.length, added, existing: leads.length-added}]);
      return true;
    } catch(error){
      await lock.query(`UPDATE lead_searches SET "lastRunAt"=NOW(),"lastError"=$2,"lastCount"=0,"lastResult"='{}'::jsonb,"leaseUntil"=NULL,"nextRunAt"=CASE WHEN daily THEN NOW()+INTERVAL '1 day' ELSE NULL END WHERE _id=$1`,[id,error.message.slice(0,500)]);
      return false;
    }
  }finally{try{if(locked)await lock.query('SELECT pg_advisory_unlock(5062026)');}finally{lock.release();}}
}

export function startLeadScheduler() {
  let active = false, stopped = false;
  const tick = async () => {
    if (active || stopped) return;
    active = true;
    try {
      if (await pruneExpiredLeads()) await refreshLeadSnapshot();
      const { rows } = await pool.query(`SELECT _id FROM lead_searches WHERE "nextRunAt"<=NOW()
        AND ("leaseUntil" IS NULL OR "leaseUntil"<NOW()) ORDER BY "nextRunAt" LIMIT 1`);
      if (rows[0]) await runSearch(rows[0]._id);
      // Business discovery must not wait for a slow or unavailable mailbox.
      try { await syncRecentLeadReplies(); }
      catch (error) { console.error('[gmail scheduler]', error.message); }
    } catch (error) {
      console.error('[lead scheduler]', error.message);
    } finally {
      active = false;
    }
  };
  const timer = setInterval(tick, 60000);
  timer.unref();
  void tick();
  return () => { stopped = true; clearInterval(timer); };
}
