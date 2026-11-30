import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import JsonLd from "@/components/JsonLd";
import { RSS_ALTERNATES } from "@/lib/seo";
import { faqPage, graph, groupCourse } from "@/lib/schema";
import { countryHreflang, homeFaq } from "@/lib/countryPages";
import { getLiveCountries } from "@/lib/countryStore";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yogaforcure.in";

// Live country pages (from the database) feed the hreflang links and the
// "joining from abroad" question. Saving a country page refreshes this page
// straight away; the 5 minutes is a safety net.
export const revalidate = 300;

const title = "Yoga by Neha — Online Indian Yoga Teacher | Strength & Flexibility";
const description =
  "Learn with an experienced Indian yoga teacher online. Live classes in English for strength, flexibility, and lasting wellbeing. Join from anywhere.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: baseUrl + "/",
      // Links to the live country pages, and back from them. None until one is live.
      languages: countryHreflang(await getLiveCountries()),
      types: RSS_ALTERNATES,
    },
    openGraph: {
      title,
      description,
      url: baseUrl + "/",
      siteName: "Yoga by Neha",
      type: "website",
      images: [
        {
          url: baseUrl + "/hero-section.webp",
          width: 1200,
          height: 630,
          alt: "Yoga by Neha — Online Indian Yoga Teacher",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [baseUrl + "/hero-section.webp"],
    },
  };
}

export default async function Home() {
  const faq = homeFaq(await getLiveCountries());
  // Organization, WebSite and Person come from the root layout. The FAQ data and the
  // visible FAQ section (components/HomeFaq.tsx) use the same list.
  const homeSchema = graph(groupCourse(), faqPage(faq, baseUrl + "/"));
  return (
    <>
      <JsonLd data={homeSchema} />
      <HomeClient faq={faq} />
    </>
  );
}
