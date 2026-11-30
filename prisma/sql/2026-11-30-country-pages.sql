-- Adds the CountryPage table for the admin "Country pages" editor.
-- You normally don't need to run this: the admin panel creates the table the first
-- time someone opens Dashboard → Country pages (lib/countryStore.ts, same SQL).
-- Run it by hand only if that fails, e.g. the database user can't create tables.
-- It only creates a new, empty table; it does not change or read posts,
-- images or admins. Safe to run twice (IF NOT EXISTS).
--
-- On the VPS (the database runs in the yogabyneha_postgres container):
--
--   cd /var/www/yogaforcure
--   docker compose exec -T postgres psql -U postgres -d yogabyneha < prisma/sql/2026-11-30-country-pages.sql
--
-- (That needs this file on the server, i.e. after `git pull` of the branch.
--  Or paste the statements below into `docker compose exec postgres psql -U postgres -d yogabyneha`.)
--
-- Check it worked:  \d "CountryPage"   (inside psql) lists 6 columns.
-- The five starter countries are added by the admin panel the first time
-- someone opens Dashboard → Country pages.

CREATE TABLE IF NOT EXISTS "CountryPage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CountryPage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "CountryPage_slug_key" ON "CountryPage"("slug");
