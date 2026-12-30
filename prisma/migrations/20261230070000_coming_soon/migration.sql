-- Pre-launch: put the storefront behind the Coming soon page. An admin makes
-- it live from Settings (comingSoon = false). Other saved settings are kept.
INSERT INTO "StoreSetting" ("id", "data", "updatedAt")
VALUES ('singleton', '{"comingSoon": true}'::jsonb, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE
SET "data" = "StoreSetting"."data" || '{"comingSoon": true}'::jsonb,
    "updatedAt" = CURRENT_TIMESTAMP;
