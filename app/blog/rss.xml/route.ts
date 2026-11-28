// /blog/rss.xml: the latest 30 published posts, for feed readers,
// news aggregators and AI tools.

import { prisma } from "@/lib/prisma";
import { postDescription, postTitle } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Rebuilt at most every 5 minutes, and straight away when a post is saved.
export const revalidate = 300;
export const dynamic = "force-dynamic";

const FEED_SIZE = 30;

function xml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await prisma.blog.findMany({
    where: { published: true },
    select: {
      slug: true,
      title: true,
      metaTitle: true,
      metaDescription: true,
      excerpt: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: FEED_SIZE,
  });

  const feedUrl = `${SITE_URL}/blog/rss.xml`;
  const lastBuild = posts.reduce<Date | null>(
    (latest, p) => (!latest || p.updatedAt > latest ? p.updatedAt : latest),
    null,
  );

  const items = posts.map((p) => {
    const link = `${SITE_URL}/blog/${p.slug}`;
    return [
      "    <item>",
      `      <title>${xml(postTitle(p))}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <description>${xml(postDescription(p))}</description>`,
      `      <pubDate>${p.createdAt.toUTCString()}</pubDate>`,
      "    </item>",
    ].join("\n");
  });

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${xml(`${SITE_NAME} blog`)}</title>`,
    `    <link>${SITE_URL}/blog</link>`,
    "    <description>Yoga guides from Neha: women's health, PCOS/PCOD, periods, pregnancy, stress, back pain and starting yoga at home.</description>",
    "    <language>en-in</language>",
    ...(lastBuild ? [`    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`] : []),
    `    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
