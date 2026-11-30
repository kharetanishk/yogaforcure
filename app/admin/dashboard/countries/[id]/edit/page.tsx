import { notFound } from "next/navigation";
import type { CountryPage } from "@prisma/client";
import CountryEditor from "@/components/admin/CountryEditor";
import { listTimeZones } from "@/lib/timezones";
import { prisma } from "@/lib/prisma";
import { MISSING_TABLE_MESSAGE, isMissingTable, rowToCountry } from "@/lib/countryStore";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

/** The row, or "missing-table" when the CountryPage table hasn't been created yet. */
async function loadRow(id: string): Promise<CountryPage | null | "missing-table"> {
  try {
    return await prisma.countryPage.findUnique({ where: { id } });
  } catch (error) {
    if (isMissingTable(error)) return "missing-table";
    throw error;
  }
}

export default async function EditCountryPage({ params }: Props) {
  const row = await loadRow((await params).id);
  if (row === "missing-table") {
    return <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">{MISSING_TABLE_MESSAGE}</p>;
  }
  if (!row) notFound();
  return <CountryEditor id={row.id} initial={rowToCountry(row)} zones={listTimeZones()} />;
}
