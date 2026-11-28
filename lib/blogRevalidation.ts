import { revalidatePath } from "next/cache";
import { pingIndexNow } from "@/lib/indexnow";

/**
 * Centralized cache invalidation for blog content.
 *
 * We invalidate the list + detail pages and every crawler file built from posts:
 * - `/blog` is ISR-cached and must reflect new/updated posts.
 * - `/blog/[slug]` metadata + HTML must update after edits/publish toggles.
 * - `/sitemap.xml`, `/blog/rss.xml` and `/llms.txt` list published posts.
 *
 * Pass `public: true` when readers could see the post before or after the
 * change (published, unpublished, edited while live or deleted while live).
 * Search engines are then told about it through IndexNow. Drafts stay private.
 */
export function revalidateBlogPaths(slug?: string, options: { public?: boolean } = {}) {
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/blog/rss.xml");
  revalidatePath("/llms.txt");
  if (slug) revalidatePath(`/blog/${slug}`);

  if (options.public && slug) {
    pingIndexNow([`/blog/${slug}`, "/blog"]);
  }
}
