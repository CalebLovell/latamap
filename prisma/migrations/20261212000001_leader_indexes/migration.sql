-- These indexes were added to schema.prisma without a migration (likely applied to production via `db push`).
-- IF NOT EXISTS keeps this safe for databases that already have them.
CREATE INDEX IF NOT EXISTS "Leader_countryId_idx" ON "Leader"("countryId");
CREATE INDEX IF NOT EXISTS "Leader_createdAt_idx" ON "Leader"("createdAt");
CREATE INDEX IF NOT EXISTS "Leader_tookOffice_idx" ON "Leader"("tookOffice");
