import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeCountry } from "@/lib/countries";
import {
  MISSING_TABLE_MESSAGE,
  countryData,
  isMissingTable,
  listCountriesForAdmin,
  revalidateCountryPaths,
  saveError,
} from "@/lib/countryStore";

/** All country pages, for the admin list. */
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await listCountriesForAdmin());
  } catch (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLE_MESSAGE }, { status: 503 });
    console.error("Country pages: list failed", error);
    return NextResponse.json({ error: "Could not load the country pages." }, { status: 500 });
  }
}

/** Adds a country page. */
export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const country = normalizeCountry(await request.json());
    const problem = saveError(country);
    if (problem) return NextResponse.json(problem, { status: 400 });

    if (await prisma.countryPage.findUnique({ where: { slug: country.slug } })) {
      return NextResponse.json(
        { error: `A page already uses the web address /online-yoga-classes/${country.slug}. Choose another.`, problems: [] },
        { status: 409 },
      );
    }

    const row = await prisma.countryPage.create({
      data: { slug: country.slug, published: country.published, data: countryData(country) },
    });
    revalidateCountryPaths([country.slug], { public: country.published });
    return NextResponse.json({ id: row.id }, { status: 201 });
  } catch (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLE_MESSAGE }, { status: 503 });
    console.error("Country pages: create failed", error);
    return NextResponse.json({ error: "Could not save the page." }, { status: 500 });
  }
}
