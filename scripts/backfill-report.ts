// Lists what each published post is missing for Phase 6 (quick answer, FAQ,
// sources, topic cluster, internal links) and every sentence that states a
// statistic or "research shows" without a source. Read-only: it fetches the
// live pages and changes nothing.
//
// Usage: npx tsx scripts/backfill-report.ts https://yogaforcure.in [--json out.json]
// Under Git Bash, prefix with MSYS_NO_PATHCONV=1.

import fs from "fs";
import { extractFaq } from "../lib/faq";
import { POST_CLUSTERS } from "../lib/clusters";
import { htmlToText, statClaims } from "../lib/contentChecks";

const base = (process.argv[2] || "https://yogaforcure.in").replace(/\/$/, "");
const jsonAt = process.argv.indexOf("--json");
const jsonOut = jsonAt > 0 ? process.argv[jsonAt + 1] : null;

/** The post body as rendered on the page. */
function bodyOf(html: string): string {
  const start = html.indexOf('class="prose-blog"');
  if (start < 0) return "";
  const end = html.indexOf('class="blog-post-footer"', start);
  return html.slice(html.indexOf(">", start) + 1, end > 0 ? end : undefined);
}

type Row = {
  slug: string;
  builder: boolean;
  quickAnswer: boolean;
  faq: number;
  sources: boolean;
  cluster: string;
  internalLinks: number;
  doubleEscaped: boolean;
  stats: string[];
};

async function main() {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const slugs = [...sitemap.matchAll(/<loc>[^<]*\/blog\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  const rows: Row[] = [];

  for (const slug of slugs) {
    const html = await (await fetch(`${base}/blog/${slug}`)).text();
    const body = bodyOf(html);
    const text = htmlToText(body);
    const links = [...body.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
    const internal = links.filter((h) => h.startsWith("/") || h.startsWith(base));
    const sourcesSection = /\n\s*(?:sources|references|further reading|studies cited)\b/i.test(text);

    rows.push({
      slug,
      builder: html.includes("yfc-builder"),
      quickAnswer: /quick answer|short answer/i.test(text),
      faq: extractFaq(body).length,
      sources: sourcesSection || links.some((h) => /pubmed|ncbi\.nlm|nih\.gov|who\.int|doi\.org|ayush/i.test(h)),
      cluster: POST_CLUSTERS[slug]?.cluster ?? "",
      internalLinks: internal.filter((h) => !h.startsWith("#")).length,
      doubleEscaped: /&amp;(?:amp;)*(?:quot|#39|#x27|amp);/.test(body),
      stats: statClaims(text),
    });
  }

  const yes = (b: boolean) => (b ? "yes" : "—");
  console.log(`\n${rows.length} published posts on ${base}\n`);
  console.log("| # | Post | Quick answer | FAQ Qs | Sources | Cluster | Links in text | Unsourced stats | Escaping bug |");
  console.log("|---|---|---|---|---|---|---|---|---|");
  rows.forEach((r, i) =>
    console.log(
      `| ${i + 1} | ${r.slug}${r.builder ? " (builder)" : ""} | ${yes(r.quickAnswer)} | ${r.faq || "—"} | ${yes(r.sources)} | ${r.cluster || "—"} | ${r.internalLinks} | ${r.sources ? 0 : r.stats.length} | ${r.doubleEscaped ? "yes" : ""} |`,
    ),
  );

  console.log("\nSentences with a statistic or research claim and no source on the page:\n");
  for (const r of rows) {
    if (r.sources || r.stats.length === 0) continue;
    console.log(`### ${r.slug}`);
    r.stats.forEach((s) => console.log(`- ${s.length > 260 ? `${s.slice(0, 257)}…` : s}`));
    console.log("");
  }

  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(rows, null, 2));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
