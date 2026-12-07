BEGIN;
ALTER TABLE business_leads ADD COLUMN IF NOT EXISTS "contactEnrichment" JSONB NOT NULL DEFAULT '{}'::jsonb;
COMMIT;
