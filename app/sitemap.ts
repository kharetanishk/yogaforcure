import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { INSTRUCTOR, SITE_URL, STATIC_PAGES_UPDATED } from "@/lib/site";
import { countrySitemapEntries } from "@/lib/countryPages";
import { getLiveCountries } from "@/lib/countryStore";

// Rebuilt at most every 5 minutes, and straight away when a post is saved
// (see lib/blogRevalidation.ts).
export const revalidate = 300;
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only published posts. Redirected old slugs are not posts, so they never appear.
  const blogs = await prisma.blog.findMany({
    where: { published: true },
    select: {
      slug: true,
      updatedAt: true,
      images: { orderBy: { order: "asc" }, take: 1, select: { url: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const latestPost = blogs[0]?.updatedAt;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 1,
      images: [`${SITE_URL}/hero-section.webp`],
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [`${SITE_URL}${INSTRUCTOR.image}`],
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: latestPost ?? STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/gallery`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE_URL}/blog/${blog.slug}`,
    lastModified: blog.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
    ...(blog.images[0] && { images: [blog.images[0].url] }),
  }));

  // Only country pages that pass the publish gate (lib/countries.ts).
  return [...staticPages, ...countrySitemapEntries(await getLiveCountries()), ...blogPages];
}
