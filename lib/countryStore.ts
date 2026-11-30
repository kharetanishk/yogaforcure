// Reads and writes country pages in the database. Server only.
//
// Every public listing (the pages, the sitemap, hreflang, llms.txt and the
// homepage FAQ) goes through getLiveCountries(), which keeps only pages that
// pass the publish gate. If the CountryPage table doesn't exist yet (the SQL in
// prisma/sql/ hasn't been run on this database), there are simply no pages.

import { cache } from "react";
import { revalidatePath } from "next/cache";
import type { CountryPage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { pingIndexNow } from "@/lib/indexnow";
import {
  type Country,
  COUNTRY_PATH,
  STARTER_COUNTRIES,
  isPublishable,
  missingFields,
  normalizeCountry,
  saveProblems,
} from "@/lib/countries";

export type CountryRow = { id: string; updatedAt: Date; country: Country };

export function rowToCountry(row: Pick<CountryPage, "slug" | "published" | "data">): Country {
  const data = row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data : {};
  return normalizeCountry({ ...data, slug: row.slug, published: row.published });
}

/** What goes in the `data` column: everything except the slug and published flag. */
export function countryData(country: Country) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { slug, published, ...data } = country;
  return data;
}

/** True when the error means the table hasn't been created on this database yet. */
export function isMissingTable(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: unknown }).code === "P2021";
}

/** Live pages only, alphabetical. Never throws: on any database problem there are no pages. */
export const getLiveCountries = cache(async (): Promise<Country[]> => {
  try {
    const rows = await prisma.countryPage.findMany({ where: { published: true }, orderBy: { slug: "asc" } });
    return rows.map(rowToCountry).filter(isPublishable);
  } catch (error) {
    if (!isMissingTable(error)) console.error("Country pages: could not read the database", error);
    return [];
  }
});

/** One page by its web address, live or not. Undefined when it doesn't exist. */
export async function getCountryBySlug(slug: string): Promise<Country | undefined> {
  try {
    const row = await prisma.countryPage.findUnique({ where: { slug } });
    return row ? rowToCountry(row) : undefined;
  } catch (error) {
    if (!isMissingTable(error)) console.error("Country pages: could not read the database", error);
    return undefined;
  }
}

/**
 * Creates the CountryPage table if it isn't there yet. Deploys don't change
 * the database, so the admin panel does it the first time Country pages is
 * opened. Same statements as prisma/sql/2026-11-30-country-pages.sql: they only
 * add a new empty table, and do nothing when it already exists.
 */
async function ensureCountryTable(): Promise<void> {
  // Prisma's own queries use the schema named in DATABASE_URL (default "public");
  // raw SQL doesn't, so name it here.
  let schema = "public";
  try {
    schema = new URL(process.env.DATABASE_URL ?? "").searchParams.get("schema") || "public";
  } catch {
    // Not a URL we can read: keep the default.
  }
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) throw new Error(`Unexpected database schema name: ${schema}`);
  const table = `"${schema}"."CountryPage"`;
  await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ${table} (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CountryPage_pkey" PRIMARY KEY ("id")
  )`);
  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "CountryPage_slug_key" ON ${table}("slug")`);
}

/**
 * All pages for the admin list. The first time, it creates the table if it is
 * missing and copies in the starter pages. Admin only (the API checks).
 */
export async function listCountriesForAdmin(): Promise<CountryRow[]> {
  let count: number;
  try {
    count = await prisma.countryPage.count();
  } catch (error) {
    if (!isMissingTable(error)) throw error;
    await ensureCountryTable();
    count = 0;
  }
  if (count === 0) {
    await prisma.countryPage.createMany({
      data: STARTER_COUNTRIES.map((c) => ({ slug: c.slug, published: false, data: countryData(c) })),
      skipDuplicates: true,
    });
  }
  const rows = await prisma.countryPage.findMany({ orderBy: { slug: "asc" } });
  return rows.map((row) => ({ id: row.id, updatedAt: row.updatedAt, country: rowToCountry(row) }));
}

export const MISSING_TABLE_MESSAGE =
  "Country pages aren't set up on this database yet. Open Dashboard → Country pages once and they are created automatically.";

/**
 * Why a submitted page can't be saved, or null when it can. A page can only
 * be saved as published when nothing is missing (the publish gate).
 */
export function saveError(country: Country): { error: string; problems: string[] } | null {
  const problems = saveProblems(country);
  if (problems.length > 0) return { error: "Please fix these before saving.", problems };
  if (country.published) {
    const missing = missingFields(country);
    if (missing.length > 0) {
      return { error: "This page can't be published yet. Fill these in, or untick Publish to save it as a draft.", problems: missing };
    }
  }
  return null;
}

/**
 * Refreshes everything built from country pages after a save. `slugs` are the
 * page's addresses before and after the save (they differ when it was renamed).
 * Search engines are told through IndexNow when a live page changed.
 */
export function revalidateCountryPaths(slugs: string[], options: { public?: boolean } = {}) {
  const paths = [...new Set(slugs.filter(Boolean))].map((slug) => `${COUNTRY_PATH}/${slug}`);
  for (const path of paths) revalidatePath(path);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  if (options.public && paths.length > 0) pingIndexNow(paths);
}
