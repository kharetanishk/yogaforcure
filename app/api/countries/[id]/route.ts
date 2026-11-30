import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeCountry } from "@/lib/countries";
import {
  MISSING_TABLE_MESSAGE,
  countryData,
  isMissingTable,
  revalidateCountryPaths,
  rowToCountry,
  saveError,
} from "@/lib/countryStore";

type RouteContext = { params: Promise<{ id: string }> };

function failure(error: unknown, action: string) {
  if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLE_MESSAGE }, { status: 503 });
  console.error(`Country pages: ${action} failed`, error);
  return NextResponse.json({ error: `Could not ${action} the page.` }, { status: 500 });
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const row = await prisma.countryPage.findUnique({ where: { id: (await context.params).id } });
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ id: row.id, updatedAt: row.updatedAt, country: rowToCountry(row) });
  } catch (error) {
    return failure(error, "load");
  }
}

/** Saves the whole page. Publishing is refused while anything is missing. */
export async function PUT(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await context.params;
    const existing = await prisma.countryPage.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const country = normalizeCountry(await request.json());
    const problem = saveError(country);
    if (problem) return NextResponse.json(problem, { status: 400 });

    if (country.slug !== existing.slug && (await prisma.countryPage.findUnique({ where: { slug: country.slug } }))) {
      return NextResponse.json(
        { error: `A page already uses the web address /online-yoga-classes/${country.slug}. Choose another.`, problems: [] },
        { status: 409 },
      );
    }

    await prisma.countryPage.update({
      where: { id },
      data: { slug: country.slug, published: country.published, data: countryData(country) },
    });
    // Refresh the old address too, so a renamed or unpublished page stops showing.
    revalidateCountryPaths([existing.slug, country.slug], { public: existing.published || country.published });
    return NextResponse.json({ id });
  } catch (error) {
    return failure(error, "save");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await context.params;
    const existing = await prisma.countryPage.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await prisma.countryPage.delete({ where: { id } });
    revalidateCountryPaths([existing.slug], { public: existing.published });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error, "delete");
  }
}
