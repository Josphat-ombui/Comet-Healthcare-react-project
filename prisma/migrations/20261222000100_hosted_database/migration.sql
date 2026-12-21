-- Makes the schema work on managed Postgres and hardens public bookings.

-- 1. Tenant default without a superuser-only role setting. This returns what
--    ALTER ROLE comet_app SET app.company_id = 'cmp_comet' used to provide.
CREATE FUNCTION app_company_id() RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT COALESCE(NULLIF(current_setting('app.company_id', true), ''), 'cmp_comet') $$;

DO $$
DECLARE
  p record;
  old_expr constant text := 'current_setting(''app.company_id''::text, true)';
BEGIN
  FOR p IN
    SELECT tablename, policyname, qual, with_check
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (qual LIKE '%' || old_expr || '%' OR with_check LIKE '%' || old_expr || '%')
  LOOP
    EXECUTE format('ALTER POLICY %I ON %I', p.policyname, p.tablename)
      || COALESCE(' USING (' || replace(p.qual, old_expr, 'app_company_id()') || ')', '')
      || COALESCE(' WITH CHECK (' || replace(p.with_check, old_expr, 'app_company_id()') || ')', '');
  END LOOP;
END
$$;

-- 2. One live booking per expert and start time, even if two people submit at once.
CREATE UNIQUE INDEX "Appointment_live_slot_key"
  ON "Appointment" ("providerId", "date", "startTime")
  WHERE "status" IN ('SCHEDULED', 'CONFIRMED');

-- 3. Newest-first lists in the admin portal.
CREATE INDEX "Inquiry_companyId_createdAt_idx" ON "Inquiry" ("companyId", "createdAt");
CREATE INDEX "Appointment_companyId_date_idx" ON "Appointment" ("companyId", "date");

-- 4. Link messages to the account that sent them, so "my inquiries" no longer
--    relies on an unverified email address.
ALTER TABLE "Inquiry" ADD COLUMN "userId" TEXT;
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "Inquiry_userId_idx" ON "Inquiry" ("userId");

-- 5. The runtime role never needs Prisma's migration history.
DO $$
BEGIN
  IF to_regclass('public."_prisma_migrations"') IS NOT NULL THEN
    REVOKE ALL ON TABLE "_prisma_migrations" FROM comet_app;
  END IF;
END
$$;
