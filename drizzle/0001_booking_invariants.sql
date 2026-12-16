CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_no_confirmed_overlap"
EXCLUDE USING gist (
  "creator_id" WITH =,
  tstzrange("starts_at", "ends_at", '[)') WITH &&
) WHERE ("status" = 'accepted'::booking_status);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "auth_account_provider_identity_idx"
ON "auth_account" ("provider_id", "account_id");
