// Checks every internal link inside published post bodies. A link that points
// at a redirected old slug, or at a page that no longer exists, is listed with
// the address it should use instead. Read-only: it fetches the live pages and
// prints a summary; fix the links by editing the post in the admin panel.
//
// Usage: npx tsx scripts/link-audit.ts https://yogaforcure.in
// Under Git Bash, prefix with MSYS_NO_PATHCONV=1.

import { blogRedirects } from "../lib/redirects";
import { LEGACY_SECTION_IDS } from "../lib/site";

const base = (process.argv[2] || "https://yogaforcure.in").replace(/\/$/, "");
const redirectTo = new Map(blogRedirects.map((r) => [`/blog/${r.from}`, `/blog/${r.to}`]));

/** The post text only: links in the page template are not the writer's. */
function bodyOf(html: string): string {
  const start = html.indexOf('class="prose-blog"');
  if (start < 0) return "";
  // The text ends where the template's disclaimer (or, on older pages, the footer) begins.
  const ends = ['class="blog-disclaimer"', 'class="blog-post-footer"']
    .map((marker) => html.indexOf(marker, start))
    .filter((i) => i > 0);
  return html.slice(html.indexOf(">", start) + 1, ends.length > 0 ? Math.min(...ends) : undefined);
}

type Finding = { post: string; href: string; problem: string; fix: string };

const statusCache = new Map<string, number>();
async function statusOf(path: string): Promise<number> {
  if (!statusCache.has(path)) {
    const res = await fetch(`${base}${path}`, { redirect: "manual" });
    statusCache.set(path, res.status);
  }
  return statusCache.get(path)!;
}

async function main() {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const slugs = [...sitemap.matchAll(/<loc>[^<]*\/blog\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  const findings: Finding[] = [];
  let checked = 0;

  for (const slug of slugs) {
    const body = bodyOf(await (await fetch(`${base}/blog/${slug}`)).text());
    const hrefs = [...body.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1].replace(/&amp;/g, "&"));
    for (const raw of hrefs) {
      if (raw.startsWith("#")) continue;
      let href = raw;
      if (href.startsWith(base)) href = href.slice(base.length) || "/";
      else if (/^https?:\/\/(www\.)?yogaforcure\.in/i.test(href)) href = href.replace(/^https?:\/\/(www\.)?yogaforcure\.in/i, "") || "/";
      if (!href.startsWith("/")) continue;
      checked++;

      const [path, hash] = href.split("#");
      const cleanPath = path.replace(/\/$/, "") || "/";
      if (redirectTo.has(cleanPath)) {
        findings.push({ post: slug, href: raw, problem: "redirected old address", fix: redirectTo.get(cleanPath)! + (hash ? `#${hash}` : "") });
        continue;
      }
      if (cleanPath === "/" && hash && LEGACY_SECTION_IDS[hash]) {
        findings.push({ post: slug, href: raw, problem: "old section name", fix: `/#${LEGACY_SECTION_IDS[hash]}` });
        continue;
      }
      const status = await statusOf(cleanPath);
      if (status >= 400) findings.push({ post: slug, href: raw, problem: `page returns ${status}`, fix: "remove the link or point it at a live post" });
      else if (status >= 300) findings.push({ post: slug, href: raw, problem: `redirects (${status})`, fix: "use the final address" });
    }
  }

  console.log(`\nChecked ${checked} internal links in ${slugs.length} posts on ${base}.\n`);
  if (findings.length === 0) {
    console.log("No broken or outdated internal links found.");
    return;
  }
  console.log("| Post | Link | Problem | Change to |");
  console.log("|---|---|---|---|");
  for (const f of findings) console.log(`| ${f.post} | ${f.href} | ${f.problem} | ${f.fix} |`);
  console.log(`\n${findings.length} link(s) to fix. Edit each post in the admin panel and replace the link.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
