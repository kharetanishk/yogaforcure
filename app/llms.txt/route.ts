// /llms.txt: a short plain-text guide to the site for AI tools
// (format: https://llmstxt.org). Built from lib/site.ts and the published
// posts, so it stays current. Choose the "Key guides" in AI_FEATURED_SLUGS.

import { prisma } from "@/lib/prisma";
import { cleanText, postDescription, postTitle } from "@/lib/seo";
import {
  AI_FEATURED_SLUGS,
  CLASS_TIMES_TEXT,
  GROUP_COURSE,
  INSTRUCTOR,
  PLANS,
  SITE_ALT_NAME,
  SITE_NAME,
  SITE_URL,
  SOCIAL_LINKS,
  WEEKLY_SESSIONS,
  CORPORATE_CLIENTS,
  STUDENT_REGIONS,
  sectionHref,
} from "@/lib/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { countryLlmsLines } from "@/lib/countryPages";
import { getLiveCountries } from "@/lib/countryStore";

// Rebuilt at most every 5 minutes, and straight away when a post is saved.
export const revalidate = 300;
export const dynamic = "force-dynamic";

const inr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** Markdown link text can't contain square brackets. */
const linkText = (text: string) => cleanText(text).replace(/[[\]]/g, "");

export async function GET() {
  const posts = await prisma.blog.findMany({
    where: { published: true, slug: { in: AI_FEATURED_SLUGS } },
    select: { slug: true, title: true, metaTitle: true, metaDescription: true, excerpt: true },
  });
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const guides = AI_FEATURED_SLUGS.flatMap((slug) => {
    const post = bySlug.get(slug);
    return post ? [post] : [];
  });

  const credentials = INSTRUCTOR.credentials
    .map((c) => (c.issuedBy ? `${c.name} from ${c.issuedBy}` : c.name))
    .join("; ");
  const days = WEEKLY_SESSIONS.map((s) => s.day).join(", ");
  const timetable = WEEKLY_SESSIONS.map((s) => `${s.day}: ${s.focus}`).join("; ");
  const prices = PLANS.map((p) => `${p.name} ${inr(p.price)}`).join(", ");

  const lines = [
    `# ${SITE_NAME} (${SITE_ALT_NAME})`,
    "",
    `> ${SITE_NAME} is the online yoga school of ${INSTRUCTOR.name}, an Indian yoga teacher with over 10 years of experience` +
      (credentials ? ` (${credentials})` : "") +
      `. She teaches live online group yoga classes in English for students anywhere in the world, focused on strength, flexibility, balance and core, with special care for women's health: PCOS/PCOD, periods, pregnancy, postnatal recovery and menopause. Classes run ${days}, ${CLASS_TIMES_TEXT}. To book, message on WhatsApp or use the website.`,
    "",
    `- Classes: ${GROUP_COURSE.description}`,
    `- Weekly timetable: ${timetable}. Each day has two batches, ${CLASS_TIMES_TEXT}.`,
    `- Prices (INR): ${prices}.`,
    `- Book: WhatsApp ${getWhatsAppUrl()}`,
    "",
    "## Programs",
    "",
    `- [${GROUP_COURSE.name}](${SITE_URL}${sectionHref("programs")}): live group classes three days a week, open to all levels from complete beginners.`,
    `- [Weekly live sessions](${SITE_URL}${sectionHref("schedule")}): ${timetable}; ${CLASS_TIMES_TEXT}.`,
    `- [Common questions](${SITE_URL}${sectionHref("faq")}): live classes, language, time zones, beginners, health goals, equipment, price, 1-on-1 and corporate sessions, trial classes.`,
    `- [Class photos and videos](${SITE_URL}/gallery): moments from the live classes.`,
    "",
    ...countryLlmsLines(await getLiveCountries()),
    "## Key guides",
    "",
    ...guides.map((p) => `- [${linkText(postTitle(p))}](${SITE_URL}/blog/${p.slug}): ${postDescription(p)}`),
    `- [All articles](${SITE_URL}/blog): every guide on the blog.`,
    "",
    "## About",
    "",
    `- [About ${INSTRUCTOR.name}](${SITE_URL}/about): ${INSTRUCTOR.description} Students from ${STUDENT_REGIONS.join(", ")}; corporate sessions for ${CORPORATE_CLIENTS.join(", ")}.`,
    `- [Contact on WhatsApp](${getWhatsAppUrl()}): questions and bookings.`,
    ...SOCIAL_LINKS.map((url) => `- [${url.includes("youtube") ? "YouTube" : "Instagram"}](${url})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
