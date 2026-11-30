// Facts about the business, used by the visible pages and by the
// structured data (JSON-LD), so the two always say the same thing.

import { countryPath, publishableCountries } from "@/lib/countries";
import { JANUARY_REFERENCE, convertClassTimes, dayShift, formatTimeRange } from "@/lib/timezones";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://yogaforcure.in";
export const SITE_NAME = "Yoga by Neha";
export const SITE_ALT_NAME = "Yoga For Cure";

export const LOGO = { path: "/logo.webp", width: 500, height: 500 };

export const SOCIAL_LINKS = [
  "https://www.instagram.com/yoga_for_cure/",
  "https://www.youtube.com/@yogaforcurevideos",
];

export const WHATSAPP_NUMBER = "+918310764597";

export const INSTRUCTOR = {
  name: "Neha",
  jobTitle: "Yoga Teacher",
  // A real photo of Neha (the old /instructor.webp portrait looked AI-generated).
  image: "/gallery_yoga/neha_2.jpeg",
  description:
    "Indian yoga teacher with over 10 years of experience, teaching live online yoga classes in English for strength, flexibility and wellbeing.",
  knowsAbout: [
    "Yoga",
    "PCOS and PCOD yoga",
    "Prenatal and postnatal yoga",
    "Pranayama",
    "Corporate wellness",
  ],
  // Confirmed by the site owner on 2026-11-28. Add only confirmed certifications.
  credentials: [
    {
      name: "Yoga Teachers Training Certification",
      issuedBy: "Swami Vivekananda Yoga Anusandhana Samsthana",
    },
  ] as { name: string; issuedBy?: string }[],
};

export type Weekday = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export type ClassTime = {
  /** 24-hour IST, e.g. "07:00". */
  start: string;
  end: string;
  /** How the time is shown on the page. */
  label: string;
};

export const CLASS_TIMES: ClassTime[] = [
  { start: "07:00", end: "08:00", label: "7:00 – 8:00 AM" },
  { start: "19:00", end: "20:00", label: "7:00 – 8:00 PM" },
];

export const WEEKLY_SESSIONS: { day: Weekday; focus: string }[] = [
  { day: "Monday", focus: "Strength & Power Yoga" },
  { day: "Wednesday", focus: "Flexibility & Balance Yoga" },
  { day: "Friday", focus: "Core Activation & Flow" },
];

export const CLASS_TIMEZONE = "Asia/Kolkata";

/** "7:00 – 8:00 AM and 7:00 – 8:00 PM IST" */
export const CLASS_TIMES_TEXT = `${CLASS_TIMES.map((t) => t.label).join(" and ")} IST`;

// Plan prices appear in the Course structured data and in /llms.txt, by the
// owner's choice (the pricing section was removed from the page on 2026-11-08).
export const PLANS = [
  { name: "Monthly Plan", price: 2000 },
  { name: "3 Months Plan", price: 3000 },
  { name: "6 Months Plan", price: 5500 },
  { name: "1 Year Plan", price: 10000 },
];

export const GROUP_COURSE = {
  name: "Online Group Yoga Classes with Neha",
  description: `Live online yoga group classes in English covering strength, flexibility, balance and core activation. Three days a week (Monday, Wednesday and Friday), ${CLASS_TIMES_TEXT}.`,
};

/**
 * When the homepage or gallery content last changed. The sitemap shows it to
 * crawlers, so update it when you change those pages.
 */
export const STATIC_PAGES_UPDATED = new Date("2026-11-28");

/**
 * The blog posts listed under "Key guides" in /llms.txt, in this order.
 * Use the post's slug (the part after /blog/). A slug that isn't published is skipped.
 */
export const AI_FEATURED_SLUGS: string[] = [
  "yoga-for-pcod-how-gentle-practice-restores-hormonal-balance",
  "how-yoga-helps-with-pcos-pcod-and-period-problems-a-real-honest-guide",
  "can-yoga-help-with-pcod-related-weight-gain",
  "yoga-for-irregular-periods-practices-to-regulate-your-cycle",
  "yoga-for-menstrual-cramps-and-period-pain-relief",
  "yoga-for-menopause-easing-symptoms-naturally",
  "yoga-during-pregnancy-what-is-safe-and-what-to-avoid",
  "postnatal-yoga-india-sutkeri-recovery",
  "yoga-for-new-mothers-gentle-postnatal-recovery",
  "yoga-for-stress-relief-how-it-calms-the-nervous-system",
  "yoga-for-lower-back-pain-from-sitting-all-day",
  "yoga-thyroid-patients-gentle-daily-guide",
  "yoga-for-beginners-a-gentle-30-day-starter-guide",
  "are-online-yoga-classes-as-effective-as-in-person-classes",
];

/**
 * IndexNow key. It is public by design: the same value is served at
 * /<key>.txt (public/) so Bing and Yandex can check our pings are genuine.
 */
export const INDEXNOW_KEY = "8e01528e6dc1e9118ba7d04e9efc95e5";

/**
 * One id per homepage section. The menu, footer, llms.txt and structured data
 * all link to these, so every link lands on a real section.
 */
export const SECTION_IDS = {
  programs: "programs",
  about: "about",
  schedule: "schedule",
  gallery: "gallery",
  reviews: "reviews",
  faq: "faq",
} as const;

/** "/#schedule" style link to a homepage section. */
export const sectionHref = (key: keyof typeof SECTION_IDS) => `/#${SECTION_IDS[key]}`;

/**
 * Old section ids that other sites, search results or bookmarks may still
 * link to. The homepage scrolls them to the new section.
 */
export const LEGACY_SECTION_IDS: Record<string, string> = {
  "why-learn-with-me": SECTION_IDS.about,
  "what-we-offer": SECTION_IDS.programs,
  "weekly-live-sessions": SECTION_IDS.schedule,
};

/** Confirmed by the site owner on 2026-11-28. */
export const SOCIAL_STATS = [
  { platform: "Instagram", count: 15200, url: "https://www.instagram.com/yoga_for_cure/" },
  { platform: "YouTube", count: 332000, url: "https://www.youtube.com/@yogaforcurevideos" },
  { platform: "Students", count: 3200 },
] as const;

export const STUDENT_COUNT = 3200;

/** Where students join from, confirmed by the site owner on 2026-11-28. */
export const STUDENT_REGIONS = ["India", "the UK", "Singapore", "Southeast Asia", "Korea"];

/** Organisations Neha has taught; the owner approved naming them on 2026-11-28. */
export const CORPORATE_CLIENTS = ["Logitech", "Delta Electronics", "Indian Army units"];

const MONTHLY_PRICE = PLANS[0].price.toLocaleString("en-IN");

export type HomeFaqItem = {
  question: string;
  /** Plain text: shown on the page and used as-is in the FAQPage data. */
  answer: string;
  /** Adds a "Contact me on WhatsApp" link under the answer on the page. */
  whatsapp?: boolean;
  /** Links shown under the answer on the page. */
  links?: { href: string; label: string }[];
};

/**
 * The US line of the time zone answer, worked out from the IST schedule:
 * "USA, New York: 8:30–9:30 PM the evening before, and 8:30–9:30 AM. ..."
 */
export function usClassTimesText(): string {
  const describe = (zone: string) => {
    const local = convertClassTimes(zone, JANUARY_REFERENCE, WEEKLY_SESSIONS, CLASS_TIMES);
    return CLASS_TIMES.map((time) => {
      const c = local.find((l) => l.ist.start === time.start)!;
      // US times only ever fall on the evening before, never the morning before.
      return `${formatTimeRange(c.start, c.end, { upper: true })}${dayShift(c) === -1 ? " the evening before" : ""}`;
    }).join(", and ");
  };
  return `USA, New York: ${describe("America/New_York")}. Los Angeles: ${describe("America/Los_Angeles")}. Both are one hour later from mid-March to early November.`;
}

/** Live country pages, for the "joining from abroad" question. Hidden while there are none. */
const liveCountries = publishableCountries();
const listNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const ABROAD_FAQ: HomeFaqItem[] =
  liveCountries.length === 0
    ? []
    : [
        {
          question: "I'm joining from abroad. Where can I see times and prices for my country?",
          answer: `Each country page shows the class times in your local time and the price in your currency. Pages are ready for ${listNames(liveCountries.map((c) => c.name))}.`,
          links: liveCountries.map((c) => ({ href: countryPath(c), label: `Online yoga classes in ${c.name}` })),
        },
      ];

/**
 * Shown on the homepage and used for its FAQPage data. Each answer starts
 * with a direct answer of 30 words or fewer. Approved by the owner 2026-11-28.
 */
export const HOME_FAQ: HomeFaqItem[] = [
  {
    question: "Are the classes live or recorded?",
    answer:
      "Live. Neha teaches every group class in real time online, three days a week: Monday, Wednesday and Friday. You get a link to join on WhatsApp after you sign up.",
  },
  {
    question: "What language are classes taught in?",
    answer:
      "English. Neha teaches in clear, simple English, so students from any country can follow every instruction and understand why each movement matters.",
  },
  {
    question: "Which time zones can join?",
    answer:
      "Students join from India, the UK, Singapore, Southeast Asia and Korea. There are two daily batches, 7–8 AM and 7–8 PM IST: UK 1:30–2:30 AM and 1:30–2:30 PM (one hour later in summer); Singapore, Malaysia and the Philippines 9:30–10:30 AM and 9:30–10:30 PM; Thailand, Vietnam and Jakarta 8:30–9:30 AM and 8:30–9:30 PM; Korea 10:30–11:30 AM and 10:30–11:30 PM. " +
      usClassTimesText(),
  },
  ...ABROAD_FAQ,
  {
    question: "I'm a complete beginner. Is this for me?",
    answer:
      "Yes. The classes welcome complete beginners as well as experienced students. Neha offers easier versions of each pose, so you can start where you are and build up safely.",
  },
  {
    question: "Can yoga help with PCOD/PCOS, back pain or stress?",
    answer:
      "Yoga can help many people manage PCOD/PCOS symptoms, back pain from sitting and everyday stress, alongside their doctor's advice. Neha has written detailed guides on each of these on the blog. Tell her your concerns on WhatsApp before you join.",
    whatsapp: true,
  },
  {
    question: "What do I need at home to start?",
    answer:
      "Just a yoga mat, comfortable clothes and a phone or laptop with a stable internet connection. No other equipment is needed.",
  },
  {
    question: "How much do classes cost and how do I pay?",
    answer: `Group classes cost ₹${MONTHLY_PRICE} per month. To join, you can contact me on WhatsApp and I'll share the payment details and your class link.`,
    whatsapp: true,
  },
  {
    question: "Do you offer 1-on-1 or corporate sessions?",
    answer:
      "Yes. I offer personal 1-on-1 sessions and corporate wellness sessions for teams. You can contact me on WhatsApp to discuss your goals, timings and pricing.",
    whatsapp: true,
  },
  {
    question: "How do I book a trial class?",
    answer:
      "You can contact me on WhatsApp to ask about a trial class. I'll answer your questions and help you choose the right batch.",
    whatsapp: true,
  },
];

/** How Neha teaches, in her words. Shown on the homepage and the About page. */
export const TEACHING_APPROACH = [
  "I carefully observe your posture and movement during live online yoga classes",
  "I understand different body types, limitations, and pain patterns",
  "I guide with experience — not random instructions or unsafe pushing",
  "I teach yoga in fluent English, so every instruction feels clear and confident",
  "I stay personally involved until you feel real strength, flexibility, and relief",
];
