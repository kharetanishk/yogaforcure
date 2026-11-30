// Builders for everything that lists country pages (hreflang, the sitemap,
// llms.txt, the homepage FAQ) and for the class times table. They take the
// list of live pages as an argument: the server passes getLiveCountries()
// (lib/countryStore.ts), and scripts/test-country-times.ts passes test data.
// No database access here, so the editor's live preview can use it too.

import type { MetadataRoute } from "next";
import { CLASS_TIMES, HOME_FAQ, type HomeFaqItem, SITE_URL, STATIC_PAGES_UPDATED, WEEKLY_SESSIONS } from "@/lib/site";
import { type Country, countryPath, formatPrice, sentenceName } from "@/lib/countries";
import {
  JANUARY_REFERENCE,
  JULY_REFERENCE,
  type LocalClass,
  convertClassTimes,
  observesDaylightSaving,
} from "@/lib/timezones";

export const countryUrl = (country: Pick<Country, "slug">) => `${SITE_URL}${countryPath(country)}`;

/**
 * hreflang links: every live country page plus x-default (the homepage).
 * Undefined when no country page is live, so no hreflang is printed at all.
 */
export function countryHreflang(live: Country[]): Record<string, string> | undefined {
  if (live.length === 0) return undefined;
  return {
    ...Object.fromEntries(live.map((c) => [c.hreflang, countryUrl(c)])),
    "x-default": `${SITE_URL}/`,
  };
}

export function countrySitemapEntries(live: Country[]): MetadataRoute.Sitemap {
  return live.map((c) => ({
    url: countryUrl(c),
    lastModified: STATIC_PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
}

/** The "Classes by country" lines in /llms.txt; none when no page is live. */
export function countryLlmsLines(live: Country[]): string[] {
  if (live.length === 0) return [];
  return [
    "## Classes by country",
    "",
    ...live.map((c) => {
      const price = c.price ? `; from about ${formatPrice(c.price.group, c.currencySymbol)} a month per student` : "";
      return `- [Online yoga classes in ${sentenceName(c)}](${countryUrl(c)}): class times in local time${price}.`;
    }),
    "",
  ];
}

const listNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** The homepage "joining from abroad" question; none while no country page is live. */
export function abroadFaq(live: Country[]): HomeFaqItem[] {
  if (live.length === 0) return [];
  return [
    {
      question: "I'm joining from abroad. Where can I see times and prices for my country?",
      answer: `Each country page shows the class times in your local time and the price in your currency. Pages are ready for ${listNames(live.map(sentenceName))}.`,
      links: live.map((c) => ({ href: countryPath(c), label: `Online yoga classes in ${sentenceName(c)}` })),
    },
  ];
}

/** The homepage FAQ: HOME_FAQ with the "joining from abroad" question after the time zone one. */
export function homeFaq(live: Country[]): HomeFaqItem[] {
  const abroad = abroadFaq(live);
  const at = HOME_FAQ.findIndex((item) => item.question === "Which time zones can join?") + 1;
  return at > 0 ? [...HOME_FAQ.slice(0, at), ...abroad, ...HOME_FAQ.slice(at)] : [...HOME_FAQ, ...abroad];
}

export type ZoneSchedule = {
  zone: string;
  label: string;
  /** Standard (winter) time, or the only times for zones without daylight saving. */
  standard: LocalClass[];
  /** Summer time; only for zones that change their clocks. */
  summer?: LocalClass[];
};

/** The class times table for a page, one schedule per valid time zone. */
export function countrySchedules(country: Country): ZoneSchedule[] {
  return country.timeZones.flatMap(({ zone, label }) => {
    try {
      return [
        {
          zone,
          label: label || zone,
          standard: convertClassTimes(zone, JANUARY_REFERENCE, WEEKLY_SESSIONS, CLASS_TIMES),
          ...(observesDaylightSaving(zone) && {
            summer: convertClassTimes(zone, JULY_REFERENCE, WEEKLY_SESSIONS, CLASS_TIMES),
          }),
        },
      ];
    } catch {
      // A half-typed zone in the editor: leave it out of the preview.
      return [];
    }
  });
}
