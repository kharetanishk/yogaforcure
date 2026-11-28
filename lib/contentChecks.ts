// Writing checks shared by the Blog Builder ("Before you publish") and
// scripts/backfill-report.ts. They warn; they never block publishing.

import { extractFaq } from "@/lib/faq";
import { parseSources, renderBody, type BuilderDoc } from "@/lib/blogBuilder";

/**
 * A number people read as a measured result ("70 percent", "15–25%"), or
 * wording that claims research backs the point ("studies show").
 */
export const STAT_CLAIM =
  /\b\d+(?:\.\d+)?\s?(?:%|percent\b|per cent\b)|\b\d+\s?(?:–|-|to)\s?\d+\s?%|\b(?:studies|study|research|researchers|scientists|trials?|meta-analys[ie]s|evidence)\s+(?:show|shows|showed|found|finds|suggest|suggests|suggested|indicate|indicates|confirm|confirms|prove|proves|has shown|have shown)\b|\baccording to (?:a |one |recent )?(?:study|research|studies)\b|\b\d+ (?:in|out of) \d+ (?:women|people|adults|patients)\b/i;

// Effort cues like "go to 70% of your range" are instructions, not statistics.
const EFFORT_CUE = /\b(?:\d+\s?%|\d+\s?percent)\s+(?:of\s+)?(?:your\s+)?(?:normal\s+|full\s+|maximum\s+)?(?:depth|range|effort|maximum|max)\b|\bat\s+\d+\s?(?:%|percent)\b|\b\d+% of the work\b|\b\d+% rule\b/i;

const ENTITIES: Record<string, string> = {
  "&amp;": "&", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " ",
};

/** Plain text of some HTML, one line per paragraph, heading or list item. */
export function htmlToText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<br\s*\/?>|<\/p>|<\/h\d>|<\/li>|<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|quot|#39|#x27|lt|gt|nbsp);/g, (e) => ENTITIES[e] ?? e)
    .replace(/[ \t]+/g, " ");
}

/** Sentences that state a statistic or a research claim. */
export function statClaims(text: string): string[] {
  const sentences = text
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/))
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  return [...new Set(sentences.filter((s) => STAT_CLAIM.test(s) && !EFFORT_CUE.test(s)))];
}

export type Check = { ok: boolean; label: string; detail?: string };

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** The "Before you publish" list in the Blog Builder. */
export function publishChecklist(doc: BuilderDoc, title: string, standfirst: string): Check[] {
  const body = renderBody(doc);
  const text = htmlToText(body);
  const checks: Check[] = [];

  const qa = words(doc.meta.quickAnswer ?? "");
  checks.push({
    ok: qa >= 40 && qa <= 60,
    label: "Quick answer of 40–60 words",
    detail: qa === 0 ? "Add a quick answer that answers the title question directly." : `It has ${qa} words.`,
  });

  const faq = extractFaq(body).length;
  checks.push({
    ok: faq >= 5 && faq <= 8,
    label: "FAQ with 5–8 questions",
    detail:
      faq === 0
        ? 'Add a "Frequently Asked Questions" heading, then each question with its answer. Start each answer with a one-sentence direct answer.'
        : `Found ${faq} question${faq === 1 ? "" : "s"}.`,
  });

  const h2 = doc.blocks.filter((b) => b.type === "heading" && b.level === 2 && b.text.trim()).length;
  checks.push({
    ok: h2 >= 2,
    label: "At least 2 main headings, phrased the way people ask",
    detail: `Found ${h2}. For example: "How long does it take for yoga to help PCOD?" with the answer in its first sentence.`,
  });

  const sources = parseSources(doc.meta.sources ?? "");
  const badSourceLines = (doc.meta.sources ?? "").split("\n").filter((l) => l.trim()).length - sources.length;
  const claims = statClaims(text);
  checks.push({
    ok: claims.length === 0 || sources.length > 0,
    label: "Every statistic or \"research shows\" has a real source",
    detail:
      claims.length === 0
        ? "No statistics found."
        : sources.length > 0
          ? `${claims.length} claim${claims.length === 1 ? "" : "s"}, ${sources.length} source${sources.length === 1 ? "" : "s"} listed. Make sure each claim is covered.`
          : `${claims.length} claim${claims.length === 1 ? "" : "s"} with no sources, e.g. "${claims[0].slice(0, 90)}${claims[0].length > 90 ? "…" : ""}". Add a source, or say it without the number.`,
  });
  if (badSourceLines > 0) {
    checks.push({
      ok: false,
      label: "Sources are written correctly",
      detail: `${badSourceLines} line${badSourceLines === 1 ? " is" : "s are"} missing a web link. Use: Title | https://link | Publisher | Year`,
    });
  }

  const opening = `${title} ${standfirst}`;
  const mentions = /\bpco[ds]\b/i.test(`${opening} ${text}`);
  checks.push({
    ok: !mentions || (/\bpcod\b/i.test(opening) && /\bpcos\b/i.test(opening)),
    label: 'Uses both "PCOD" and "PCOS" in the title or intro',
    detail: mentions ? 'People search for both. Write "PCOD/PCOS" in the title or intro.' : "Not a PCOD/PCOS post.",
  });

  return checks;
}
