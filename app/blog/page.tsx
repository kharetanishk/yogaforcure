import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import FloatingNavbar from "@/components/FloatingNavbar";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import JsonLd from "@/components/JsonLd";
import { RSS_ALTERNATES, pageTitle } from "@/lib/seo";
import { blogCollection, breadcrumb, graph } from "@/lib/schema";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yogaforcure.in";

export const revalidate = 300;
export const dynamic = "force-dynamic";

const blogTitle = "Yoga Articles and Practice Guides";
const blogDescription =
  "Practical yoga guides on hormonal health, back pain, stress and beginner practice, written by Neha, an experienced Indian yoga teacher who teaches online.";

export const metadata: Metadata = {
  title: blogTitle,
  description: blogDescription,
  alternates: { canonical: baseUrl + "/blog", types: RSS_ALTERNATES },
  openGraph: {
    title: `${blogTitle} | Yoga by Neha`,
    description: blogDescription,
    url: baseUrl + "/blog",
    siteName: "Yoga by Neha",
    type: "website",
    images: [
      {
        url: baseUrl + "/hero-section.webp",
        width: 1200,
        height: 630,
        alt: "Yoga by Neha — Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${blogTitle} | Yoga by Neha`,
    description: blogDescription,
    images: [baseUrl + "/hero-section.webp"],
  },
};

export default async function BlogPage() {
  const blogs = await prisma.blog.findMany({
    where: { published: true },
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });

  const blogSchema = graph(
    blogCollection(
      { url: `${baseUrl}/blog`, name: blogTitle, description: blogDescription },
      blogs.map((blog) => ({ url: `${baseUrl}/blog/${blog.slug}`, name: pageTitle(blog.title) }))
    ),
    breadcrumb([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ])
  );

  return (
    <>
      <JsonLd data={blogSchema} />
      <FloatingNavbar />
      <main className="min-h-screen bg-linear-to-b from-[#f5f1eb] to-[#ede8e0] pt-20 sm:pt-24 pb-16 sm:pb-20 overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
          <header className="text-center mb-10 sm:mb-12 lg:mb-16">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1a3a1a] mb-3 sm:mb-4 mt-3">
              Blog
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-[#2d2d2d] max-w-2xl mx-auto px-2">
              Yoga practice, wellness, and insights from your online Indian yoga
              teacher.
            </p>
            <div className="w-20 sm:w-24 h-1 bg-linear-to-r from-[#9caf88] to-[#d4ddd4] mx-auto rounded-full mt-5 sm:mt-6" />
          </header>

          {blogs.length === 0 ? (
            <p className="text-center text-[#2d2d2d] py-12 sm:py-16">
              New articles coming soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="group bg-[#faf8f5] rounded-2xl overflow-hidden border border-[#ede8e0]/80 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col"
                >
                  <Link href={`/blog/${blog.slug}`} className="block">
                    <div className="relative aspect-[16/10] bg-[#ede8e0] overflow-hidden">
                      {blog.images[0] ? (
                        <Image
                          src={blog.images[0].url}
                          alt={blog.images[0].alt || blog.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-[#9caf88]/30 to-[#2d5a2d]/20 flex items-center justify-center">
                          <span className="text-[#2d5a2d] font-medium">
                            Yoga by Neha
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 sm:p-5 md:p-6 flex-1 flex flex-col">
                      <time
                        dateTime={blog.updatedAt.toISOString()}
                        className="text-[10px] sm:text-xs text-[#9caf88] font-medium uppercase tracking-wider"
                      >
                        {blog.updatedAt.toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </time>
                      <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-[#1a3a1a] mt-2 mb-2 sm:mb-3 group-hover:text-[#2d5a2d] transition-colors line-clamp-2">
                        {blog.title}
                      </h2>
                      <p className="text-[#2d2d2d] text-sm sm:text-base leading-relaxed line-clamp-3 flex-1">
                        {blog.excerpt}
                      </p>
                      <span className="inline-block mt-4 text-[#2d5a2d] font-medium text-sm group-hover:underline">
                        Read more →
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
