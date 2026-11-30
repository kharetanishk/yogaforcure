// Country landing pages (/online-yoga-classes/<slug>): the facts and copy for
// each country, and the publish gate that decides which pages go live.
//
// Never invent facts here. Leave a field empty until Neha confirms it: the
// gate keeps the page out of the site, the sitemap, hreflang and llms.txt.
// This file imports nothing from lib/site.ts, so lib/site.ts can import it.

export type Currency = "SGD" | "USD" | "GBP" | "IDR" | "VND";

/**
 * Monthly prices for students outside India, in rupees. Set by the site owner
 * on 2026-11-30. Each country shows them converted with INR_PER_UNIT.
 */
export const INTERNATIONAL_PRICES_INR = {
  /** Regular live group classes. */
  group: 7500,
  /** Personalised group classes. */
  personalised: 10000,
};

/**
 * Rupees per one unit of each currency: mid-market rates checked on
 * 2026-11-30 (Wise and BookMyFOREX). Update these, not the prices, when the
 * rate moves a lot.
 */
export const RATES_CHECKED = "2026-11-30";
export const INR_PER_UNIT: Record<Currency, number> = {
  SGD: 71.6,
  USD: 93.0,
  GBP: 121.4,
  IDR: 1 / 199,
  VND: 1 / 277,
};

/** Whole units for SGD, USD and GBP; the nearest 10,000 for rupiah and dong. */
const ROUND_TO: Record<Currency, number> = { SGD: 1, USD: 1, GBP: 1, IDR: 10_000, VND: 10_000 };

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  SGD: "S$",
  USD: "US$",
  GBP: "£",
  IDR: "Rp ",
  VND: "₫",
};

export type LocalPrices = { group: number; personalised: number };

/** The international INR prices converted and rounded into `currency`. */
export function localPrices(currency: Currency): LocalPrices {
  const convert = (inr: number) => {
    const step = ROUND_TO[currency];
    return Math.round(inr / INR_PER_UNIT[currency] / step) * step;
  };
  return {
    group: convert(INTERNATIONAL_PRICES_INR.group),
    personalised: convert(INTERNATIONAL_PRICES_INR.personalised),
  };
}

/** "S$105", "Rp 1,490,000" */
export function formatPrice(amount: number, currency: Currency): string {
  return `${CURRENCY_SYMBOL[currency]}${amount.toLocaleString("en-US")}`;
}

export type CountryTestimonial = {
  name: string;
  city: string;
  country: string;
  text: string;
  /** Optional 30–60 second video. */
  video?: string;
};

export type CountryFaq = {
  question: string;
  answer: string;
  /** Take the answer from this field of the country, so the fact lives in one place. */
  answerFrom?: "missedClassPolicy" | "paymentMethod";
};

export type Country = {
  slug: string;
  name: string;
  /** e.g. "en-SG" */
  hreflang: string;
  timeZones: { zone: string; label: string }[];
  hasDaylightSaving: boolean;
  currency: Currency | "";
  price: LocalPrices | null;
  /** How students pay, as it reads after "paid", e.g. "by card in Singapore dollars". */
  paymentMethod: string;
  /** "Zoom" or "Google Meet" */
  platform: string;
  freeTrial: boolean;
  titleTag: string;
  metaDescription: string;
  h1: string;
  intro: string;
  /** 40 to 60 words. */
  quickAnswer: string;
  /** Shown under the class times table. */
  timesNote: string;
  /** Shown under the testimonials. */
  alsoJoinFrom: string;
  testimonials: CountryTestimonial[];
  /** 5 to 8 questions. */
  faq: CountryFaq[];
  missedClassPolicy: string;
  /** The pre-filled WhatsApp text. */
  whatsappMessage: string;
  published: boolean;
};

export const COUNTRY_PATH = "/online-yoga-classes";
export const countryPath = (country: Pick<Country, "slug">) => `${COUNTRY_PATH}/${country.slug}`;

/** Copy that has not been written yet, for the countries after Singapore. */
const NO_COPY = {
  paymentMethod: "",
  platform: "",
  freeTrial: false,
  titleTag: "",
  metaDescription: "",
  h1: "",
  intro: "",
  quickAnswer: "",
  timesNote: "",
  alsoJoinFrom: "",
  testimonials: [],
  faq: [],
  missedClassPolicy: "",
  whatsappMessage: "",
  published: false,
} satisfies Partial<Country>;

export const COUNTRIES: Country[] = [
  {
    slug: "singapore",
    name: "Singapore",
    hreflang: "en-SG",
    timeZones: [{ zone: "Asia/Singapore", label: "Singapore" }],
    hasDaylightSaving: false,
    currency: "SGD",
    price: localPrices("SGD"),
    // The brief says "by card in Singapore dollars", but the site says payment
    // details are shared on WhatsApp. Fill in once Neha confirms.
    paymentMethod: "",
    platform: "",
    freeTrial: false,
    titleTag: "Live online yoga classes in Singapore | Yoga by Neha",
    metaDescription:
      "Live yoga classes in English at 9:30 am and 9:30 pm Singapore time, every Monday, Wednesday and Friday. Taught by Neha, 10+ years of teaching.",
    h1: "Live online yoga classes on Singapore time",
    intro:
      "Join Neha's live classes from home, three days a week. Classes are in English, and the times stay the same all year.",
    quickAnswer:
      "Yoga For Cure runs live online yoga classes in English that you can join from anywhere in Singapore. Classes run every Monday, Wednesday and Friday, at 9:30–10:30 am and 9:30–10:30 pm Singapore time. Neha, who has taught yoga for over ten years, teaches the classes live from Bengaluru, India.",
    timesNote:
      "Singapore and India don't change their clocks, so these times never move. Come to the morning or the evening class, whichever fits your day.",
    alsoJoinFrom: "People also join from India, the UK, Indonesia, Vietnam and South Korea.",
    // Wanted: a student in Singapore (first name, area, one or two lines, optional 30–60 second video).
    testimonials: [],
    faq: [
      {
        question: "Can I join from Singapore if the teacher is in India?",
        answer:
          "Yes. The classes are online and live, so you follow Neha in real time from home and can ask questions as you go.",
      },
      {
        question: "What time are the classes in Singapore?",
        answer: "Monday, Wednesday and Friday, 9:30–10:30 am and 9:30–10:30 pm.",
      },
      {
        question: "Do the times change during the year?",
        answer: "No. Neither Singapore nor India uses daylight saving time.",
      },
      {
        question: "I'm new to yoga. Can I join?",
        answer:
          "Yes. Neha shows an easier version of each pose, so beginners and regular students can practise in the same class.",
      },
      { question: "How do I pay from Singapore?", answer: "", answerFrom: "paymentMethod" },
      { question: "What if I miss a class?", answer: "", answerFrom: "missedClassPolicy" },
      {
        question: "Can my company book classes for our Singapore team?",
        answer:
          "Yes. Neha runs wellness programs for company teams, including at Logitech and Delta Electronics. Message her with your team size and preferred times.",
      },
    ],
    missedClassPolicy: "",
    whatsappMessage: "Hi Neha, I'm in Singapore and I'd like to join your live yoga classes.",
    published: false,
  },
  {
    ...NO_COPY,
    slug: "indonesia",
    name: "Indonesia",
    hreflang: "en-ID",
    timeZones: [{ zone: "Asia/Jakarta", label: "Jakarta" }],
    hasDaylightSaving: false,
    currency: "IDR",
    price: localPrices("IDR"),
  },
  {
    ...NO_COPY,
    slug: "vietnam",
    name: "Vietnam",
    hreflang: "en-VN",
    timeZones: [{ zone: "Asia/Ho_Chi_Minh", label: "Ho Chi Minh City and Hanoi" }],
    hasDaylightSaving: false,
    currency: "VND",
    price: localPrices("VND"),
  },
  {
    ...NO_COPY,
    slug: "usa",
    name: "USA",
    hreflang: "en-US",
    timeZones: [
      { zone: "America/New_York", label: "New York (Eastern)" },
      { zone: "America/Los_Angeles", label: "Los Angeles (Pacific)" },
    ],
    hasDaylightSaving: true,
    currency: "USD",
    price: localPrices("USD"),
  },
  {
    ...NO_COPY,
    slug: "uk",
    name: "UK",
    hreflang: "en-GB",
    timeZones: [{ zone: "Europe/London", label: "London" }],
    hasDaylightSaving: true,
    currency: "GBP",
    price: localPrices("GBP"),
  },
];

/** The FAQ as shown on the page and in the FAQPage data, with linked answers filled in. */
export function faqFor(country: Country): { question: string; answer: string }[] {
  return country.faq.map((item) => {
    if (!item.answerFrom) return { question: item.question, answer: item.answer };
    const value = country[item.answerFrom].trim();
    if (!value) return { question: item.question, answer: "" };
    // paymentMethod reads "by card in ..."; as an answer it starts with a capital.
    return { question: item.question, answer: `${value.charAt(0).toUpperCase()}${value.slice(1)}${/[.!?]$/.test(value) ? "" : "."}` };
  });
}

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Every string anywhere inside a value, with its path, e.g. "faq[2].answer". */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

/** What still has to be filled before the page can go live. Empty means ready. */
export function missingFields(country: Country): string[] {
  const missing: string[] = [];
  const required = [
    "currency",
    "paymentMethod",
    "platform",
    "missedClassPolicy",
    "titleTag",
    "metaDescription",
    "h1",
    "intro",
    "quickAnswer",
    "whatsappMessage",
  ] as const;
  for (const field of required) {
    if (!country[field].trim()) missing.push(field);
  }
  if (!country.price || country.price.group <= 0 || country.price.personalised <= 0) missing.push("price");
  if (country.timeZones.length === 0) missing.push("timeZones");
  if (country.quickAnswer.trim()) {
    const words = wordCount(country.quickAnswer);
    if (words < 40 || words > 60) missing.push(`quickAnswer (${words} words, needs 40 to 60)`);
  }
  if (country.testimonials.length === 0) missing.push("testimonials (at least one)");
  country.testimonials.forEach((t, i) => {
    for (const field of ["name", "city", "country", "text"] as const) {
      if (!t[field].trim()) missing.push(`testimonials[${i}].${field}`);
    }
  });
  if (country.faq.length < 5 || country.faq.length > 8) {
    missing.push(`faq (${country.faq.length} questions, needs 5 to 8)`);
  }
  faqFor(country).forEach((item, i) => {
    if (!item.answer.trim()) missing.push(`faq[${i}] answer ("${item.question}")`);
  });
  for (const [path, text] of strings(country)) {
    if (text.includes("[")) missing.push(`${path} (placeholder text "[")`);
  }
  return missing;
}

/** True only when the entry is marked published and nothing is missing. */
export function isPublishable(country: Country): boolean {
  return country.published && missingFields(country).length === 0;
}

/**
 * Stops the build when an entry is marked published but isn't complete, so a
 * half-filled page can never go live.
 */
export function assertPublishedComplete(countries: readonly Country[] = COUNTRIES): void {
  const problems = countries
    .filter((c) => c.published)
    .map((c) => ({ slug: c.slug, missing: missingFields(c) }))
    .filter((c) => c.missing.length > 0);
  if (problems.length > 0) {
    throw new Error(
      "Country pages marked published: true are missing fields (lib/countries.ts):\n" +
        problems.map((p) => `  ${p.slug}: ${p.missing.join(", ")}`).join("\n"),
    );
  }
}

/**
 * The country pages that are live. Use this everywhere pages are listed:
 * routes, the sitemap, hreflang, llms.txt and the homepage FAQ.
 */
export function publishableCountries(countries: readonly Country[] = COUNTRIES): Country[] {
  assertPublishedComplete(countries);
  return countries.filter(isPublishable);
}

/** True when the build should also make unpublished pages (noindex, with a Draft banner). */
export const previewDrafts = () => process.env.PREVIEW_DRAFTS === "true";

/** The pages to build: publishable ones, plus drafts when PREVIEW_DRAFTS=true. */
export function buildableCountries(countries: readonly Country[] = COUNTRIES): Country[] {
  const live = publishableCountries(countries);
  return previewDrafts() ? [...countries] : live;
}
