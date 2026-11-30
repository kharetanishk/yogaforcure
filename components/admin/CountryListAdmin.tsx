"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { COUNTRY_PATH, type Country, isPublishable, missingFields } from "@/lib/countries";

type Row = { id: string; updatedAt: string; country: Country };

export default function CountryListAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/countries")
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok) setRows(data as Row[]);
        else setError((data as { error?: string }).error || "Could not load the country pages.");
      })
      .catch(() => !cancelled && setError("Could not load the country pages."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDelete(row: Row) {
    const live = isPublishable(row.country);
    const warning = live ? " It is live: the page will disappear from the site and from Google." : "";
    if (!confirm(`Delete the ${row.country.name || row.country.slug} page?${warning} This cannot be undone.`)) return;
    const res = await fetch(`/api/countries/${row.id}`, { method: "DELETE" });
    if (res.ok) setRows((r) => r.filter((x) => x.id !== row.id));
    else setError("Could not delete the page.");
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[#5b6b5b]">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">{error}</p>}

      <Link
        href="/admin/dashboard/countries/new"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2d5a2d] text-white text-sm font-medium hover:bg-[#1a3a1a] transition-colors"
      >
        <Plus className="w-4 h-4" /> Add country
      </Link>

      <ul className="space-y-3">
        {rows.map((row) => {
          const { country } = row;
          const live = isPublishable(country);
          const toFill = missingFields({ ...country, published: true }).length;
          return (
            <li key={row.id} className="rounded-xl bg-white border border-[#ddd5c8] p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-[#1a3a1a]">{country.name || "(no name)"}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      live ? "bg-[#e3efdc] text-[#2d5a2d]" : "bg-[#f6e7d4] text-[#8a4d12]"
                    }`}
                  >
                    {live ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-[#6b776b] mt-0.5 truncate">
                  {COUNTRY_PATH}/{country.slug}
                  {!live && ` · ${toFill === 0 ? "ready to publish" : `${toFill} thing${toFill === 1 ? "" : "s"} to fill before publishing`}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {live && (
                  <a
                    href={`${COUNTRY_PATH}/${country.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#ddd5c8] text-sm hover:bg-[#f5f1eb]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </a>
                )}
                <Link
                  href={`/admin/dashboard/countries/${row.id}/edit`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2d5a2d] text-white text-sm hover:bg-[#1a3a1a]"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  aria-label={`Delete ${country.name}`}
                  className="p-2 rounded-lg text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
