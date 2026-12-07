BEGIN;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS "experienceItems" TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS "qualificationItems" TEXT DEFAULT '';
COMMIT;
