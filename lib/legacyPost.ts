// Display-time clean-up for older posts, which were saved as plain text:
// only <p> and <br>, with section titles written as the first line of a
// paragraph. Nothing stored in the database changes; this only shapes the HTML
// readers and search engines see, so it can be switched off at any time.
//
// - Section titles become real headings with anchor ids:
//   * posts with a table of contents at the top: the titles listed there are <h2>,
//     other titles are <h3>;
//   * posts without one: longer titles are <h2>, short labels ("Your Space") <h3>.
//   A line is a title only when it is the first line of a paragraph that has body
//   text after it, reads like a title (Title Case, no closing punctuation) and is
//   not repeated elsewhere, so ordinary sentences are never turned into headings.
// - The table of contents becomes a list of links to those headings.
// - The "Quick Answer" paragraph gets its own box.
// - A copy of an old page header pasted into the top of some posts
//   ("N / Neha - Yoga For Cure / 16 min read / 3,32,000 YouTube Subscribers") is hidden.
// - Text that was HTML-escaped more than once ("&amp;quot;") is shown correctly.

import { slugifyHeading } from "@/lib/blogBuilder";

export type LegacyHeading = { id: string; text: string; level: 2 | 3 };

type Line = { para: number; first: boolean; last: boolean; html: string; text: string; key: string };

const ENTITY_TEXT: Record<string, string> = {
  "&amp;": "&", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " ",
};

/** "&amp;amp;quot;" → "&quot;": one level of escaping, as the browser expects. */
export function fixDoubleEscaping(html: string): string {
  return html.replace(/&amp;(?:amp;)*(quot|#39|#x27|amp|lt|gt|nbsp);/g, "&$1;");
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:amp|quot|#39|#x27|lt|gt|nbsp);/g, (e) => ENTITY_TEXT[e] ?? e)
    .replace(/\s+/g, " ")
    .trim();
}

/** How two lines are compared: case, spacing and a trailing colon don't matter. */
const keyOf = (text: string) => text.toLowerCase().replace(/[:\s]+$/, "");

const MIN_TOC_ENTRIES = 3;
const MAX_TITLE_LENGTH = 120;
const MAIN_TITLE_MIN_LENGTH = 30;
// Numbered steps and items are always sub-headings: "1. Hip Flexor Shortening", "Week 4 to 6".
const NUMBERED_ITEM =
  /^(?:\d+[.):]\s|(?:step|mechanism|week|day|minute|phase|part|tip|myth|rule)\s+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b)/i;
const QUICK_ANSWER = /^\W*(?:quick|short)\s+answer\b/i;
const SMALL_WORDS = /^(?:a|an|the|and|or|but|of|to|in|on|for|with|vs\.?|at|by|from|into|is|are|it|its|your|you|not|what|how|why|when|do|does|can|than|as|if)$/i;

// Lines of the old page header that some posts carry at the top.
const HEADER_JUNK = [
  /^[A-Z]$/,
  /^Neha\s*[-—–]?\s*Yoga For Cure\b/i,
  /^\d+\+? years teaching\b/i,
  /\bmin read\b/i,
  /^\W*(?:19|20)\d{2}\W*$/,
  /^\W*[\d,]+\+?\s*(?:words)?\W*$/i,
  /^\d+\+?\s*Yrs$/i,
  /(?:YouTube Subscribers|Instagram Followers|Students Worldwide|Students Taught|Teaching Experience)/i,
];
const HEADER_SCAN = 25;
const HEADER_LINE_MAX = 120;

/** Title Case with no closing punctuation: "Why Prenatal Yoga Is Different". */
function readsLikeTitle(text: string): boolean {
  if (text.length < 6 || text.length > MAX_TITLE_LENGTH) return false;
  if (/[.,;!]$/.test(text) || /[|/]/.test(text) || /^[\d,.+\s%]+$/.test(text)) return false;
  const words = text.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w));
  if (words.length < 2) return false;
  const titled = words.filter((w) => /^[A-Z]/.test(w) || SMALL_WORDS.test(w));
  return titled.length / words.length >= 0.8;
}

/** The first run of lines in one paragraph that each reappear later as a title. */
function findToc(lines: Line[], counts: Map<string, number>): { start: number; end: number } | null {
  const scanLimit = Math.min(lines.length, 60);
  for (let i = 0; i < scanLimit; i++) {
    let j = i;
    while (
      j < lines.length &&
      lines[j].para === lines[i].para &&
      (counts.get(lines[j].key) ?? 0) >= 2 &&
      lines[j].key.length > 2 &&
      lines[j].key.length <= MAX_TITLE_LENGTH
    ) {
      j++;
    }
    if (j - i >= MIN_TOC_ENTRIES) return { start: i, end: j };
  }
  return null;
}

/**
 * Returns the post HTML with real headings, a linked table of contents and a
 * quick-answer box. Posts that contain anything other than <p> and <br> were
 * not written this way and only get the escaping fix.
 */
export function enhanceLegacyHtml(raw: string): { html: string; headings: LegacyHeading[] } {
  const html = fixDoubleEscaping(raw);
  const tags = new Set([...html.matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()));
  if ([...tags].some((t) => t !== "p" && t !== "br")) return { html, headings: [] };

  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  if (paragraphs.length === 0) return { html, headings: [] };

  const lines: Line[] = paragraphs.flatMap((p, para) => {
    const parts = p.split(/<br\s*\/?>/i).map((part) => part.trim()).filter(Boolean);
    return parts.map((part, i) => {
      const text = plainText(part);
      return { para, first: i === 0, last: i === parts.length - 1, html: part, text, key: keyOf(text) };
    });
  });

  // Hide the pasted page header at the top.
  const hidden = new Set<number>();
  for (let i = 0; i < Math.min(lines.length, HEADER_SCAN); i++) {
    const text = lines[i].text;
    if (text.length <= HEADER_LINE_MAX && HEADER_JUNK.some((re) => re.test(text))) hidden.add(i);
  }

  const counts = new Map<string, number>();
  lines.forEach((line, i) => {
    if (!hidden.has(i)) counts.set(line.key, (counts.get(line.key) ?? 0) + 1);
  });

  const toc = findToc(lines, counts);
  const tocKeys = new Set(toc ? lines.slice(toc.start, toc.end).map((l) => l.key) : []);
  const titleIndex =
    toc && toc.start > 0 &&
    lines[toc.start - 1].para === lines[toc.start].para &&
    lines[toc.start - 1].text.length <= 80 &&
    !/[.!?]$/.test(lines[toc.start - 1].text)
      ? toc.start - 1
      : -1;

  // Decide which lines are headings, and at which level.
  const used = new Set<string>();
  const tocIds = new Map<string, string>();
  const headingAt = new Map<number, LegacyHeading>();
  lines.forEach((line, index) => {
    if (hidden.has(index) || (toc && index < toc.end) || index === titleIndex) return;
    if (QUICK_ANSWER.test(line.text)) return;

    let level: 2 | 3 | null = null;
    if (tocKeys.has(line.key) && !tocIds.has(line.key)) {
      level = 2;
    } else if (line.first && !line.last && readsLikeTitle(line.text) && counts.get(line.key) === 1) {
      level = toc || NUMBERED_ITEM.test(line.text) || line.text.length < MAIN_TITLE_MIN_LENGTH ? 3 : 2;
      if (/^frequently asked questions$/i.test(line.text)) level = 2;
    }
    if (!level) return;

    const base = slugifyHeading(line.text);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    if (tocKeys.has(line.key)) tocIds.set(line.key, id);
    headingAt.set(index, { id, text: line.text, level });
  });

  const out: string[] = [];
  let open: string[] = [];
  const flush = () => {
    if (open.length > 0) out.push(`<p>${open.join("<br />")}</p>`);
    open = [];
  };

  let inQuickAnswer = false;
  let quickAnswerHasBody = false;
  const closeQuickAnswer = () => {
    flush();
    if (inQuickAnswer) out.push("</div>");
    inQuickAnswer = false;
    quickAnswerHasBody = false;
  };

  let currentPara = -1;
  lines.forEach((line, index) => {
    if (line.para !== currentPara) {
      flush();
      // The box holds the title line and the paragraph that answers it.
      if (inQuickAnswer && quickAnswerHasBody) closeQuickAnswer();
      currentPara = line.para;
    }
    if (hidden.has(index) || index === titleIndex) return;

    if (toc && index >= toc.start && index < toc.end) {
      if (index === toc.start) {
        closeQuickAnswer();
        const title = titleIndex >= 0 ? lines[titleIndex].html : "In this guide";
        const items = lines
          .slice(toc.start, toc.end)
          .map((l) => {
            const id = tocIds.get(l.key);
            return id ? `<li><a href="#${id}">${l.html}</a></li>` : `<li>${l.html}</li>`;
          })
          .join("");
        out.push(`<nav class="bb-toc" aria-label="In this guide"><p class="bb-toc-title">${title}</p><ol>${items}</ol></nav>`);
      }
      return;
    }

    const heading = headingAt.get(index);
    if (heading) {
      closeQuickAnswer();
      out.push(`<h${heading.level} id="${heading.id}">${line.html}</h${heading.level}>`);
      return;
    }

    if (QUICK_ANSWER.test(line.text)) {
      closeQuickAnswer();
      // "⭐ Quick Answer — Featured Snippet" → "Quick Answer": the label is for writers, not readers.
      const title = line.html.replace(/^[^A-Za-z]*/, "").replace(/\s*[-—–]\s*Featured Snippet\s*$/i, "");
      out.push(`<div class="blog-quick-answer"><p class="blog-quick-answer-title">${title}</p>`);
      inQuickAnswer = true;
      return;
    }

    if (inQuickAnswer) quickAnswerHasBody = true;
    open.push(line.html);
  });
  closeQuickAnswer();

  return { html: out.join("\n"), headings: [...headingAt.values()] };
}
