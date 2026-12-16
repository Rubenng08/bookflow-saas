-- ============================================================
-- PostgreSQL hardening: database-level overlap prevention
-- ============================================================
-- Applied ON TOP of the Prisma schema when deploying to PostgreSQL
-- (see README "Deploy to the cloud"). SQLite cannot express these
-- constraints; on Postgres they make double-booking impossible even
-- if a bug ever bypassed the service-layer check.
--
-- Run once after `prisma migrate deploy` / `prisma db push`:
--   psql "$DATABASE_URL" -f prisma/postgresql/constraints.sql
-- It is idempotent (IF NOT EXISTS / conditional drops).
-- ============================================================

-- 1) No two ACTIVE bookings may overlap in time for the same staff
--    member. 'pending' and 'confirmed' block time; 'cancelled',
--    'completed' and 'no_show' do not.
--
--    Assumption: bookings are created by the app with endAt =
--    startAt + service duration + buffer, so ranges already include
--    the buffer. The GiST index also speeds up conflict lookups.
ALTER TABLE "Booking" DROP CONSTRAINT IF EXISTS booking_no_overlap;
ALTER TABLE "Booking"
  ADD CONSTRAINT booking_no_overlap
  EXCLUDE USING gist (
    "staffId" WITH =,
    tstzrange("startAt", "endAt") WITH &&
  )
  WHERE (status IN ('pending', 'confirmed'));

-- 2) One weekly schedule slot per staff/day/start (matches the
--    Prisma @@unique; declared here as an explicit DB guard for
--    environments created outside Prisma).
ALTER TABLE "ScheduleSlot" DROP CONSTRAINT IF EXISTS schedule_slot_unique;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'schedule_slot_unique'
  ) THEN
    ALTER TABLE "ScheduleSlot"
      ADD CONSTRAINT schedule_slot_unique
      UNIQUE ("staffId", "dayOfWeek", "startTime");
  END IF;
END $$;

-- 3) Webhook events are deduplicated per provider + event id
--    (idempotency guard for the payments webhook handler).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'webhook_event_unique'
  ) THEN
    ALTER TABLE "WebhookEvent"
      ADD CONSTRAINT webhook_event_unique
      UNIQUE ("provider", "eventId");
  END IF;
END $$;

-- Notes for Prisma: the EXCLUDE constraint is invisible to the Prisma
-- schema introspection diff and may be reported as drift. Keep this
-- file as the source of truth and apply it with psql after migrations
-- (e.g. from a deploy step, or as raw SQL in a prisma migration).
