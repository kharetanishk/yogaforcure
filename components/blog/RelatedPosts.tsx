import Link from "next/link";
import { CLUSTER_LABELS, clusterOf, clusterSlugs, pillarOf } from "@/lib/clusters";
import { prisma } from "@/lib/prisma";
import { postDescription, postTitle } from "@/lib/seo";

const MAX_RELATED = 4;

type Card = { slug: string; title: string; description: string; pillar: boolean };

/**
 * Related reading at the end of a post.
 * - A pillar (main guide) lists every post in its cluster.
 * - Other posts show up to 4: same cluster first (newest first), always
 *   including the pillar, then the newest posts from elsewhere.
 */
export default async function RelatedPosts({ slug }: { slug: string }) {
  const posts = await prisma.blog.findMany({
    where: { published: true, slug: { not: slug } },
    select: { slug: true, title: true, metaTitle: true, metaDescription: true, excerpt: true },
    orderBy: { createdAt: "desc" },
  });
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const entry = clusterOf(slug);
  const pillar = entry ? pillarOf(entry.cluster) : undefined;

  let picked: string[];
  if (entry?.pillar) {
    const members = new Set(clusterSlugs(entry.cluster));
    picked = posts.filter((p) => members.has(p.slug)).map((p) => p.slug);
  } else {
    const sameCluster = entry
      ? posts.filter((p) => clusterOf(p.slug)?.cluster === entry.cluster).map((p) => p.slug)
      : [];
    const ordered = pillar && bySlug.has(pillar) ? [pillar, ...sameCluster.filter((s) => s !== pillar)] : sameCluster;
    const rest = posts.map((p) => p.slug).filter((s) => !ordered.includes(s));
    picked = [...ordered, ...rest].slice(0, MAX_RELATED);
  }

  const cards: Card[] = picked.flatMap((s) => {
    const post = bySlug.get(s);
    return post ? [{ slug: s, title: postTitle(post), description: postDescription(post), pillar: s === pillar }] : [];
  });
  if (cards.length === 0) return null;

  const heading = entry?.pillar
    ? `Every guide on ${CLUSTER_LABELS[entry.cluster]}`
    : "Keep reading";

  return (
    <section className="blog-related" aria-labelledby="related-heading">
      <h2 id="related-heading" className="blog-related-title">
        {heading}
      </h2>
      <ul className="blog-related-list">
        {cards.map((card) => (
          <li key={card.slug}>
            <Link href={`/blog/${card.slug}`} className="blog-related-card">
              {card.pillar && <span className="blog-related-badge">Main guide</span>}
              <span className="blog-related-card-title">{card.title}</span>
              <span className="blog-related-card-text">{card.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
