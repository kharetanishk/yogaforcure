import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FloatingNavbar from "@/components/FloatingNavbar";
import Footer from "@/components/Footer";
import BlogImageCollage from "@/components/blog/BlogImageCollage";
import { prisma } from "@/lib/prisma";
import { parseDoc, renderBody } from "@/lib/blogBuilder";
import { enhanceLegacyHtml } from "@/lib/legacyPost";
import { htmlToText } from "@/lib/contentChecks";
import PostByline from "@/components/blog/PostByline";
import AuthorBox from "@/components/blog/AuthorBox";
import HealthDisclaimer from "@/components/blog/HealthDisclaimer";
import RelatedPosts from "@/components/blog/RelatedPosts";
import { RSS_ALTERNATES, SITE_NAME, pageTitle, postDescription, postTitle } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { extractFaq } from "@/lib/faq";
import { blogPosting, breadcrumb, countWords, faqPage, graph } from "@/lib/schema";
import { INSTRUCTOR, SOCIAL_STATS } from "@/lib/site";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yogaforcure.in";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await prisma.blog.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
  });
  if (!blog) return { title: "Not found", robots: { index: false, follow: false } };

  const title = postTitle(blog);
  const description = postDescription(blog);
  const cover = blog.images[0];
  const url = `${baseUrl}/blog/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url, types: RSS_ALTERNATES },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "article",
      publishedTime: blog.createdAt.toISOString(),
      modifiedTime: blog.updatedAt.toISOString(),
      authors: [parseDoc(blog.content)?.meta.authorName.trim() || "Neha"],
      ...(cover && { images: [{ url: cover.url, alt: cover.alt || pageTitle(blog.title) }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      ...(cover && { images: [cover.url] }),
    },
  };
}

/** Words in the post at 200 a minute, as "12 min read". */
function readTimeOf(html: string): string {
  const words = htmlToText(html).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const blog = await prisma.blog.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" } } },
  });

  if (!blog) notFound();

  const doc = parseDoc(blog.content);
  const builder = doc?.meta;
  const authorName = builder?.authorName.trim() || INSTRUCTOR.name;
  const authorIsNeha = authorName.toLowerCase() === INSTRUCTOR.name.toLowerCase();
  const headline = pageTitle(blog.title);

  // Builder posts are rendered from their saved blocks, so template changes
  // (quick answer, sources) apply without re-saving. Older plain-text posts get
  // real headings and a quick-answer box at display time (lib/legacyPost.ts).
  const bodyHtml = doc ? renderBody(doc) : enhanceLegacyHtml(blog.content).html;

  const url = `${baseUrl}/blog/${slug}`;
  // The FAQ is read from the post's own text, so it always matches what readers see.
  const faq = extractFaq(blog.content);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: headline, path: `/blog/${slug}` },
  ];
  const postSchema = graph(
    blogPosting({
      url,
      headline,
      description: postDescription(blog),
      images: blog.images.map((img) => img.url),
      datePublished: blog.createdAt,
      dateModified: blog.updatedAt,
      wordCount: countWords(blog.content),
      section: builder?.category.trim() || undefined,
      author: {
        name: authorName,
        description: builder?.authorTagline.trim() || undefined,
      },
    }),
    breadcrumb(crumbs),
    ...(faq.length > 0 ? [faqPage(faq, url)] : [])
  );

  const readTime = builder?.readTime.trim() || readTimeOf(bodyHtml);
  const stats = [
    ...SOCIAL_STATS.map((s) => ({
      value: `${s.count.toLocaleString("en-US")}${s.platform === "Students" ? "+" : ""}`,
      label: s.platform === "Students" ? "Students Worldwide" : s.platform === "YouTube" ? "YouTube Subscribers" : "Instagram Followers",
    })),
    { value: "10+ Yrs", label: "Teaching Experience" },
  ];

  return (
    <>
      <JsonLd data={postSchema} />
      <FloatingNavbar />

      <main className="min-h-screen overflow-x-hidden">
        {/* ── Hero ── */}
        <div className="blog-post-hero">
          <div className="blog-post-hero-inner">
            <nav aria-label="Breadcrumb" className="blog-hero-breadcrumb">
              <ol>
                {crumbs.map((crumb, i) => (
                  <li key={crumb.path}>
                    {i < crumbs.length - 1 ? <Link href={crumb.path}>{crumb.name}</Link> : <span aria-current="page">{crumb.name}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            {builder?.category.trim() && <div className="blog-hero-chip">{builder.category.trim()}</div>}
            <h1 className="blog-post-h1">{headline}</h1>
            <p className="blog-post-sub">{blog.excerpt}</p>
            <div className="blog-post-hero-bottom">
              <PostByline
                authorName={authorName}
                authorTagline={builder?.authorTagline.trim()}
                isNeha={authorIsNeha}
                published={blog.createdAt}
                updated={blog.updatedAt}
                readTime={readTime}
                reviewedBy={builder?.reviewedBy}
              />
            </div>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="blog-stats-bar">
          {stats.map((stat) => (
            <div key={stat.label} className="blog-stat">
              <span className="bst-n">{stat.value}</span>
              <span className="bst-l">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* ── Article body ── */}
        <div className="blog-post-body">
          <div className="blog-post-container">
            {blog.images.length > 0 && (
              <div className="mb-10">
                <BlogImageCollage
                  images={blog.images.map((img) => ({
                    id: img.id,
                    url: img.url,
                    alt: img.alt || headline,
                  }))}
                />
              </div>
            )}

            <div className="prose-blog" dangerouslySetInnerHTML={{ __html: bodyHtml }} />

            <HealthDisclaimer />
            {authorIsNeha && <AuthorBox />}
            <RelatedPosts slug={slug} />

            <footer className="blog-post-footer">
              <Link href="/blog" className="blog-back-link">
                ← Back to all articles
              </Link>
            </footer>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
