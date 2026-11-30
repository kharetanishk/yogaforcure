// Country landing pages (/online-yoga-classes/<slug>): the shape of a page,
// the publish gate, and the five starter entries.
//
// Pages are stored in the database (CountryPage) and edited in the admin
// panel (Dashboard → Country pages). This file has no server-only imports, so
// the editor's live preview uses the same rules as the public site.
//
// Never invent facts. Leave a field empty until Neha confirms it: the gate
// keeps the page off the site, the sitemap, hreflang and llms.txt.

/**
 * Monthly prices for students outside India, in rupees. Set by the site owner
 * on 2026-11-30. The editor's "Convert" button turns them into local prices.
 */
export const INTERNATIONAL_PRICES_INR = {
  /** Regular live group classes. */
  group: 7500,
  /** Personalised group classes. */
  personalised: 10000,
};

export type LocalPrices = { group: number; personalised: number };

export type CountryTestimonial = {
  name: string;
  city: string;
  country: string;
  text: string;
  /** Optional 30–60 second video: a direct https link to a video file. */
  video?: string;
};

export type CountryFaq = {
  question: string;
  answer: string;
  /** Take the answer from this field of the page, so the fact lives in one place. */
  answerFrom?: "missedClassPolicy" | "paymentMethod";
};

export type Country = {
  slug: string;
  /** The country's usual name, e.g. "United Kingdom". Used for Google (areaServed) and in the admin list. */
  name: string;
  /** As it reads in a sentence: "the UK", "the USA", "Singapore". Used in headings and text; falls back to `name`. */
  nameInSentence: string;
  /** e.g. "en-SG" */
  hreflang: string;
  timeZones: { zone: string; label: string }[];
  /** ISO 4217 code, e.g. "SGD". */
  currency: string;
  /** Shown before prices, e.g. "S$". */
  currencySymbol: string;
  /** Rupees per one unit of the currency, used by the "Convert" button. */
  inrPerUnit: number;
  /** Converted prices are rounded to a multiple of this (1, or 10,000 for rupiah). */
  roundTo: number;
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
  testimonials: CountryTestimonial[];
  /** Shown under the testimonials. */
  alsoJoinFrom: string;
  teacherBio: string;
  /** The "What you need" paragraph; the platform sentence is added after it. */
  needsText: string;
  /** 5 to 8 questions. */
  faq: CountryFaq[];
  missedClassPolicy: string;
  /** The pre-filled WhatsApp text. */
  whatsappMessage: string;
  closingHeading: string;
  closingText: string;
  /** Shown under the personalised group class price. */
  personalisedDescription: string;
  /** Shown under the regular group class price. */
  groupDescription: string;
  /** Shown under both prices: how the conversion works. */
  priceNote: string;
  published: boolean;
};

export const COUNTRY_PATH = "/online-yoga-classes";
export const countryPath = (country: Pick<Country, "slug">) => `${COUNTRY_PATH}/${country.slug}`;

/** Copy shared by every page unless it is edited, from the brief approved for Singapore. */
export const DEFAULT_COPY = {
  teacherBio:
    "Neha has taught yoga for more than ten years. She ran Rooftop Yoga, a studio in Koramangala, Bengaluru, before moving all her teaching online. Companies such as Logitech and Delta Electronics bring her in for their teams, and she has taught units of the Indian Army. More than 3,200 students have trained with her, and over 330,000 people follow her YouTube channel.",
  needsText:
    "A yoga mat, enough floor space to lie down with your arms out, and a laptop or phone with a camera.",
  closingHeading: "Try a class this week",
  closingText: "Pick the morning or evening batch and join from home.",
  // The two class types and the conversion note: the owner's pricing text, 2026-11-30.
  personalisedDescription:
    "Designed for small groups who want customised guidance, individual attention and a structured program tailored to their goals. Each session is adapted to the participants' fitness levels, health conditions and wellness objectives.",
  groupDescription:
    "A standard curriculum for anyone who wants a complete and engaging group class, with high-quality instruction and support.",
  priceNote:
    `Prices are set in Indian rupees (₹${INTERNATIONAL_PRICES_INR.personalised.toLocaleString("en-IN")} and ₹${INTERNATIONAL_PRICES_INR.group.toLocaleString("en-IN")} a month per student) and charged in your local currency at the exchange rate on the day you pay, so the final amount may vary slightly with currency rates, international transaction fees and payment platform charges.`,
};

/** The international INR prices converted into the page's currency and rounded. */
export function convertPrices(inrPerUnit: number, roundTo: number): LocalPrices | null {
  if (!(inrPerUnit > 0)) return null;
  const step = roundTo > 0 ? roundTo : 1;
  const convert = (inr: number) => Math.round(inr / inrPerUnit / step) * step;
  return {
    group: convert(INTERNATIONAL_PRICES_INR.group),
    personalised: convert(INTERNATIONAL_PRICES_INR.personalised),
  };
}

/** "S$105", "Rp 1,490,000" */
export function formatPrice(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

/** A blank page, for "Add country". */
export function emptyCountry(): Country {
  return {
    slug: "",
    name: "",
    nameInSentence: "",
    hreflang: "",
    timeZones: [],
    currency: "",
    currencySymbol: "",
    inrPerUnit: 0,
    roundTo: 1,
    price: null,
    paymentMethod: "",
    platform: "",
    freeTrial: false,
    titleTag: "",
    metaDescription: "",
    h1: "",
    intro: "",
    quickAnswer: "",
    timesNote: "",
    testimonials: [],
    alsoJoinFrom: "",
    ...DEFAULT_COPY,
    faq: [],
    missedClassPolicy: "",
    whatsappMessage: "",
    published: false,
  };
}

/** How classes run for every country, confirmed by the site owner on 2026-11-30. */
export const CLASS_FACTS = {
  platform: "Zoom",
  paymentMethod: "online through Razorpay",
  missedClassPolicy: "Neha sends you a video of basic exercises to practise at home.",
};

// Exchange rates checked 2026-11-30 (mid-market, Wise and BookMyFOREX).
const starter = (fields: Partial<Country> & Pick<Country, "slug" | "name" | "hreflang" | "timeZones" | "currency" | "currencySymbol" | "inrPerUnit" | "roundTo">): Country => ({
  ...emptyCountry(),
  ...CLASS_FACTS,
  price: convertPrices(fields.inrPerUnit, fields.roundTo),
  ...fields,
});

/**
 * The first five pages. The admin panel copies them into the database the
 * first time Dashboard → Country pages is opened; after that the database is
 * the only source.
 */
export const STARTER_COUNTRIES: Country[] = [
  starter({
    slug: "singapore",
    name: "Singapore",
    nameInSentence: "Singapore",
    hreflang: "en-SG",
    timeZones: [{ zone: "Asia/Singapore", label: "Singapore" }],
    currency: "SGD",
    paymentMethod: "online through Razorpay, in Singapore dollars",
    currencySymbol: "S$",
    inrPerUnit: 71.6,
    roundTo: 1,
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
    whatsappMessage: "Hi Neha, I'm in Singapore and I'd like to join your live yoga classes.",
  }),
  starter({
    slug: "indonesia",
    name: "Indonesia",
    nameInSentence: "Indonesia",
    hreflang: "en-ID",
    timeZones: [{ zone: "Asia/Jakarta", label: "Jakarta" }],
    currency: "IDR",
    paymentMethod: "online through Razorpay, in Indonesian rupiah",
    currencySymbol: "Rp ",
    inrPerUnit: 1 / 199,
    roundTo: 10_000,
  }),
  starter({
    slug: "vietnam",
    name: "Vietnam",
    nameInSentence: "Vietnam",
    hreflang: "en-VN",
    timeZones: [{ zone: "Asia/Ho_Chi_Minh", label: "Ho Chi Minh City and Hanoi" }],
    currency: "VND",
    paymentMethod: "online through Razorpay, in Vietnamese dong",
    currencySymbol: "₫",
    inrPerUnit: 1 / 277,
    roundTo: 10_000,
  }),
  starter({
    slug: "usa",
    name: "United States",
    nameInSentence: "the USA",
    hreflang: "en-US",
    timeZones: [
      { zone: "America/New_York", label: "New York (Eastern)" },
      { zone: "America/Los_Angeles", label: "Los Angeles (Pacific)" },
    ],
    currency: "USD",
    paymentMethod: "online through Razorpay, in US dollars",
    currencySymbol: "US$",
    inrPerUnit: 93.0,
    roundTo: 1,
  }),
  starter({
    slug: "uk",
    name: "United Kingdom",
    nameInSentence: "the UK",
    hreflang: "en-GB",
    timeZones: [{ zone: "Europe/London", label: "London" }],
    currency: "GBP",
    paymentMethod: "online through Razorpay, in British pounds",
    currencySymbol: "£",
    inrPerUnit: 121.4,
    roundTo: 1,
  }),
];

// ── Reading stored or submitted data ─────────────────────────────────────

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Turns anything (a database row's JSON, an admin form) into a complete
 * Country. Missing fields get their defaults, so pages saved before a field
 * existed still work.
 */
export function normalizeCountry(input: unknown): Country {
  const d = obj(input);
  const blank = emptyCountry();
  const price = obj(d.price);
  const hasPrice = num(price.group) > 0 || num(price.personalised) > 0;
  return {
    slug: str(d.slug).trim().toLowerCase(),
    name: str(d.name),
    nameInSentence: str(d.nameInSentence),
    hreflang: str(d.hreflang).trim(),
    timeZones: list(d.timeZones).map((z) => ({ zone: str(obj(z).zone).trim(), label: str(obj(z).label) })),
    currency: str(d.currency).trim().toUpperCase(),
    currencySymbol: str(d.currencySymbol),
    inrPerUnit: num(d.inrPerUnit),
    roundTo: num(d.roundTo, 1) || 1,
    price: hasPrice ? { group: num(price.group), personalised: num(price.personalised) } : null,
    paymentMethod: str(d.paymentMethod),
    platform: str(d.platform),
    freeTrial: d.freeTrial === true,
    titleTag: str(d.titleTag),
    metaDescription: str(d.metaDescription),
    h1: str(d.h1),
    intro: str(d.intro),
    quickAnswer: str(d.quickAnswer),
    timesNote: str(d.timesNote),
    testimonials: list(d.testimonials).map((t) => {
      const o = obj(t);
      const video = str(o.video).trim();
      return { name: str(o.name), city: str(o.city), country: str(o.country), text: str(o.text), ...(video && { video }) };
    }),
    alsoJoinFrom: str(d.alsoJoinFrom),
    teacherBio: str(d.teacherBio, blank.teacherBio),
    needsText: str(d.needsText, blank.needsText),
    faq: list(d.faq).map((f) => {
      const o = obj(f);
      const from = o.answerFrom === "missedClassPolicy" || o.answerFrom === "paymentMethod" ? o.answerFrom : undefined;
      return { question: str(o.question), answer: str(o.answer), ...(from && { answerFrom: from }) };
    }),
    missedClassPolicy: str(d.missedClassPolicy),
    whatsappMessage: str(d.whatsappMessage),
    personalisedDescription: str(d.personalisedDescription, blank.personalisedDescription),
    groupDescription: str(d.groupDescription, blank.groupDescription),
    priceNote: str(d.priceNote, blank.priceNote),
    closingHeading: str(d.closingHeading, blank.closingHeading),
    closingText: str(d.closingText, blank.closingText),
    published: d.published === true,
  };
}

/** The FAQ as shown on the page and in the FAQPage data, with linked answers filled in. */
export function faqFor(country: Country): { question: string; answer: string }[] {
  return country.faq.map((item) => {
    if (!item.answerFrom) return { question: item.question, answer: item.answer };
    const value = country[item.answerFrom].trim();
    if (!value) return { question: item.question, answer: "" };
    // paymentMethod reads "by card in ..."; as an answer it starts with a capital.
    return {
      question: item.question,
      answer: `${value.charAt(0).toUpperCase()}${value.slice(1)}${/[.!?]$/.test(value) ? "" : "."}`,
    };
  });
}

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export function isValidTimeZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return zone.length > 0;
  } catch {
    return false;
  }
}

function isValidCurrency(code: string): boolean {
  if (!/^[A-Z]{3}$/.test(code)) return false;
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: code });
    return true;
  } catch {
    return false;
  }
}

/**
 * Problems that stop ANY save, draft or not: things that would break the URL
 * or the page. Labels are written for the admin panel.
 */
export function saveProblems(country: Country): string[] {
  const problems: string[] = [];
  if (!country.name.trim()) problems.push("Add the country name.");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(country.slug)) {
    problems.push("Web address: use lowercase letters, numbers and hyphens only, e.g. new-zealand.");
  }
  if (country.hreflang && !/^[a-z]{2}(-[A-Z]{2})?$/.test(country.hreflang)) {
    problems.push('Language code: use a code like "en-SG" (language-COUNTRY).');
  }
  country.timeZones.forEach((z, i) => {
    if (!isValidTimeZone(z.zone)) problems.push(`Time zone ${i + 1}: "${z.zone}" isn't a time zone from the list.`);
  });
  if (country.currency && !isValidCurrency(country.currency)) {
    problems.push(`Currency: "${country.currency}" isn't a 3-letter currency code like SGD.`);
  }
  country.testimonials.forEach((t, i) => {
    if (t.video && !/^https:\/\/\S+$/.test(t.video)) problems.push(`Testimonial ${i + 1}: the video must be an https:// link.`);
  });
  return problems;
}

/** Every string anywhere inside a value, with its path. */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path} ${i + 1}`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path} › ${k}` : k));
  }
  return [];
}

/**
 * What still has to be filled before the page can go live, in plain words.
 * Empty means ready.
 */
export function missingFields(country: Country): string[] {
  const missing: string[] = [];
  const required: [keyof Country, string][] = [
    ["hreflang", "Language code (hreflang)"],
    ["currency", "Currency (3-letter code, e.g. SGD)"],
    ["currencySymbol", "Currency symbol (e.g. S$)"],
    ["paymentMethod", "Payment method"],
    ["platform", "Platform (Zoom or Google Meet)"],
    ["missedClassPolicy", "Missed-class policy"],
    ["titleTag", "Title tag"],
    ["metaDescription", "Meta description"],
    ["h1", "Page heading (H1)"],
    ["intro", "Intro line"],
    ["quickAnswer", "Quick answer"],
    ["whatsappMessage", "WhatsApp message"],
    ["teacherBio", "Who teaches the classes"],
  ];
  for (const [field, label] of required) {
    if (!String(country[field]).trim()) missing.push(label);
  }
  if (!country.price || country.price.group <= 0 || country.price.personalised <= 0) missing.push("Price (both monthly prices)");
  if (country.timeZones.length === 0) missing.push("Time zone");
  if (country.quickAnswer.trim()) {
    const words = wordCount(country.quickAnswer);
    if (words < 40 || words > 60) missing.push(`Quick answer of 40–60 words (now ${words})`);
  }
  if (!country.testimonials.some(isCompleteTestimonial)) {
    missing.push("At least one testimonial with name, city, country and text");
  }
  if (country.faq.length < 5 || country.faq.length > 8) {
    missing.push(`FAQ with 5–8 questions (now ${country.faq.length})`);
  }
  faqFor(country).forEach((item, i) => {
    if (!item.question.trim()) missing.push(`FAQ ${i + 1}: question`);
    else if (!item.answer.trim()) missing.push(`FAQ ${i + 1}: answer to "${item.question}"`);
  });
  for (const [path, text] of strings(country)) {
    // "[price]", "[platform]"… or a stray "[" left from one.
    const placeholder = text.match(/\[[^\]]{0,40}\]?/);
    if (placeholder) missing.push(`Placeholder text ${placeholder[0]} in ${path}`);
  }
  return missing;
}

/**
 * A testimonial counts, and is shown on the page, only when it says who and
 * where: "Name, City, Country" plus what they said.
 */
export function isCompleteTestimonial(t: CountryTestimonial): boolean {
  return Boolean(t.name.trim() && t.city.trim() && t.country.trim() && t.text.trim());
}

/** The name as it reads in a sentence ("the UK"), falling back to the country name. */
export function sentenceName(country: Pick<Country, "name" | "nameInSentence">): string {
  return country.nameInSentence.trim() || country.name.trim();
}

/** True only when the page is marked published and nothing is missing. */
export function isPublishable(country: Country): boolean {
  return country.published && missingFields(country).length === 0;
}
