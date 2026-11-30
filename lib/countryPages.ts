// Everything that lists country pages (hreflang, the sitemap, llms.txt) goes
// through publishableCountries(), so an unfinished page never leaks out.
// Each helper takes the list as an argument so scripts/test-country-times.ts
// can check the publish path with a fake entry.

import type { MetadataRoute } from "next";
import { CLASS_TIMES, SITE_URL, STATIC_PAGES_UPDATED, WEEKLY_SESSIONS } from "@/lib/site";
import { type Country, countryPath, formatPrice, publishableCountries } from "@/lib/countries";
import { JANUARY_REFERENCE, JULY_REFERENCE, type LocalClass, convertClassTimes } from "@/lib/timezones";

export const countryUrl = (country: Pick<Country, "slug">) => `${SITE_URL}${countryPath(country)}`;

/**
 * hreflang links: every live country page plus x-default (the homepage).
 * Undefined when no country page is live, so no hreflang is printed at all.
 */
export function countryHreflang(countries: Country[] = publishableCountries()): Record<string, string> | undefined {
  if (countries.length === 0) return undefined;
  return {
    ...Object.fromEntries(countries.map((c) => [c.hreflang, countryUrl(c)])),
    "x-default": `${SITE_URL}/`,
  };
}

export function countrySitemapEntries(countries: Country[] = publishableCountries()): MetadataRoute.Sitemap {
  return countries.map((c) => ({
    url: countryUrl(c),
    lastModified: STATIC_PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
}

/** The "Classes by country" lines in /llms.txt; none when no page is live. */
export function countryLlmsLines(countries: Country[] = publishableCountries()): string[] {
  if (countries.length === 0) return [];
  return [
    "## Classes by country",
    "",
    ...countries.map((c) => {
      const price = c.price && c.currency ? `; ${formatPrice(c.price.group, c.currency)} a month` : "";
      return `- [Online yoga classes in ${c.name}](${countryUrl(c)}): class times in local time${price}.`;
    }),
    "",
  ];
}

export type ZoneSchedule = {
  zone: string;
  label: string;
  /** Standard (winter) time, or the only times for zones without daylight saving. */
  standard: LocalClass[];
  /** Summer time; only for zones with daylight saving. */
  summer?: LocalClass[];
};

/** The class times table for a country, one schedule per time zone. */
export function countrySchedules(country: Country): ZoneSchedule[] {
  return country.timeZones.map(({ zone, label }) => ({
    zone,
    label,
    standard: convertClassTimes(zone, JANUARY_REFERENCE, WEEKLY_SESSIONS, CLASS_TIMES),
    ...(country.hasDaylightSaving && {
      summer: convertClassTimes(zone, JULY_REFERENCE, WEEKLY_SESSIONS, CLASS_TIMES),
    }),
  }));
}
