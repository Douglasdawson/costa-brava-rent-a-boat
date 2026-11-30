/**
 * Idempotent runtime schema + seed for the ADIOSPEDRO promo campaign (2026-11-30).
 *
 * - discount_codes.service_from / service_until: window on the rental date ("valid for
 *   rentals in 2027"). Nullable, so every existing code keeps working untouched.
 * - campaign_leads: registrations from the promo landing (name, email, optional phone and
 *   Instagram handle, marketing consent recorded separately).
 * - No code is seeded: every registration creates its own single-use code bound to the mobile
 *   (ADIOSPEDRO-611500372) in server/routes/campaigns.ts.
 *
 * Same pattern as applyDiscountCodesAlumniEnsure.ts: plain ADD COLUMN IF NOT EXISTS / CREATE
 * ... IF NOT EXISTS, safe on every boot, so the container never needs drizzle-kit.
 */

import type { Pool } from "@neondatabase/serverless";

// Distinct advisory-lock id (must not collide with the other applyXEnsure runners).
const ADVISORY_LOCK_ID = 7731904418256004n;

export const SQL = `
ALTER TABLE "discount_codes" ADD COLUMN IF NOT EXISTS "service_from" date;
ALTER TABLE "discount_codes" ADD COLUMN IF NOT EXISTS "service_until" date;

CREATE TABLE IF NOT EXISTS "campaign_leads" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "campaign" text NOT NULL,
  "first_name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text,
  "instagram_handle" text,
  "language" text NOT NULL DEFAULT 'es',
  "marketing_consent" boolean NOT NULL DEFAULT false,
  "consent_at" timestamptz,
  "consent_text_version" text,
  "utm_source" text,
  "utm_medium" text,
  "utm_campaign" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "campaign_leads_campaign_email_uq" ON "campaign_leads" ("campaign", "email");

-- Landing visits for the campaign monitor. No personal data: no IP, no user agent, no cookie id.
CREATE TABLE IF NOT EXISTS "campaign_visits" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  "campaign" text NOT NULL,
  "utm_source" text,
  "utm_medium" text,
  "utm_campaign" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "campaign_visits_campaign_created_idx" ON "campaign_visits" ("campaign", "created_at");
`;

export async function applyCampaignAdiosPedroEnsure(pool: Pool): Promise<{
  applied: boolean;
  durationMs: number;
  error?: string;
}> {
  const started = Date.now();
  const client = await pool.connect();
  try {
    const lockRes = await client.query<{ locked: boolean }>(
      "SELECT pg_try_advisory_lock($1::bigint) AS locked",
      [ADVISORY_LOCK_ID.toString()],
    );
    if (lockRes.rows[0]?.locked !== true) {
      return { applied: false, durationMs: Date.now() - started, error: "lock-held-by-other-instance" };
    }
    try {
      await client.query(SQL);
      return { applied: true, durationMs: Date.now() - started };
    } finally {
      await client.query("SELECT pg_advisory_unlock($1::bigint)", [ADVISORY_LOCK_ID.toString()]);
    }
  } catch (err) {
    return {
      applied: false,
      durationMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    client.release();
  }
}
