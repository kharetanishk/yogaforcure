// Topic clusters for internal linking. Each post belongs to one cluster, and
// each cluster has one pillar post (the main guide for that topic).
// "Related posts" shows posts from the same cluster first and always links the
// pillar; a pillar page lists every post in its cluster.
//
// To add a new post to a cluster, add its slug (the part after /blog/) below.
// A post that isn't listed still shows related posts, just from the newest posts.

export type ClusterId =
  | "pcod-hormones"
  | "periods"
  | "pregnancy-postnatal"
  | "back-pain"
  | "stress-sleep"
  | "beginners"
  | "online-classes"
  | "weight-loss";

export const CLUSTER_LABELS: Record<ClusterId, string> = {
  "pcod-hormones": "PCOD/PCOS and hormones",
  periods: "Periods",
  "pregnancy-postnatal": "Pregnancy and postnatal",
  "back-pain": "Back pain",
  "stress-sleep": "Stress and sleep",
  beginners: "Yoga for beginners",
  "online-classes": "Online yoga classes",
  "weight-loss": "Weight loss",
};

type ClusterEntry = { cluster: ClusterId; pillar?: true };

export const POST_CLUSTERS: Record<string, ClusterEntry> = {
  // PCOD/PCOS and hormones
  "yoga-for-pcod-how-gentle-practice-restores-hormonal-balance": { cluster: "pcod-hormones", pillar: true },
  "how-yoga-helps-with-pcos-pcod-and-period-problems-a-real-honest-guide": { cluster: "pcod-hormones" },
  "can-yoga-help-with-pcod-related-weight-gain": { cluster: "pcod-hormones" },
  "yoga-for-hormonal-balance-poses-and-practices-that-actually-help": { cluster: "pcod-hormones" },
  "yoga-for-women-a-complete-guide-to-hormonal-and-emotional-health": { cluster: "pcod-hormones" },
  "yoga-thyroid-patients-gentle-daily-guide": { cluster: "pcod-hormones" },
  "yoga-for-menopause-easing-symptoms-naturally": { cluster: "pcod-hormones" },

  // Periods
  "yoga-for-irregular-periods-practices-to-regulate-your-cycle": { cluster: "periods", pillar: true },
  "yoga-for-menstrual-cramps-and-period-pain-relief": { cluster: "periods" },

  // Pregnancy and postnatal
  "yoga-during-pregnancy-what-is-safe-and-what-to-avoid": { cluster: "pregnancy-postnatal", pillar: true },
  "yoga-for-new-mothers-gentle-postnatal-recovery": { cluster: "pregnancy-postnatal" },
  "postnatal-yoga-india-sutkeri-recovery": { cluster: "pregnancy-postnatal" },

  // Back pain
  "yoga-for-lower-back-pain-from-sitting-all-day": { cluster: "back-pain", pillar: true },
  "5-minute-desk-yoga-stressed-professionals": { cluster: "back-pain" },

  // Stress and sleep
  "yoga-for-stress-relief-how-it-calms-the-nervous-system": { cluster: "stress-sleep", pillar: true },
  "yoga-burnout-gentle-way-back-yourself": { cluster: "stress-sleep" },
  "yoga-for-lung-health-breathing-exercises-to-strengthen-and-protect-your-lungs": { cluster: "stress-sleep" },

  // Beginners
  "yoga-for-beginners-a-gentle-30-day-starter-guide": { cluster: "beginners", pillar: true },
  "10-easy-yoga-poses-for-complete-beginners-at-home": { cluster: "beginners" },
  "common-beginner-yoga-mistakes-and-how-to-avoid-them": { cluster: "beginners" },
  "what-equipment-do-beginners-need-for-yoga-at-home": { cluster: "beginners" },
  "yoga-myths-beginners": { cluster: "beginners" },

  // Online classes
  "best-online-yoga-classes-honest-guide": { cluster: "online-classes", pillar: true },
  "are-online-yoga-classes-as-effective-as-in-person-classes": { cluster: "online-classes" },
  "what-to-expect-in-your-first-live-online-yoga-class": { cluster: "online-classes" },
  "online-yoga-classes-from-home-what-you-need-to-get-started": { cluster: "online-classes" },
  "how-to-choose-the-right-online-yoga-class-for-your-goals": { cluster: "online-classes" },
  "online-yoga-classes-india-international": { cluster: "online-classes" },
  "online-yoga-classes-they-work-choose": { cluster: "online-classes" },

  // Weight loss
  "yoga-for-weight-loss-does-it-really-work": { cluster: "weight-loss", pillar: true },
  "yoga-vs-gym-for-weight-loss-which-is-actually-better": { cluster: "weight-loss" },
};

export function clusterOf(slug: string): ClusterEntry | undefined {
  return POST_CLUSTERS[slug];
}

/** Every slug in a cluster, pillar first. */
export function clusterSlugs(cluster: ClusterId): string[] {
  const entries = Object.entries(POST_CLUSTERS).filter(([, e]) => e.cluster === cluster);
  return [...entries.filter(([, e]) => e.pillar), ...entries.filter(([, e]) => !e.pillar)].map(([slug]) => slug);
}

export function pillarOf(cluster: ClusterId): string | undefined {
  return Object.entries(POST_CLUSTERS).find(([, e]) => e.cluster === cluster && e.pillar)?.[0];
}
