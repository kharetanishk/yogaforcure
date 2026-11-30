import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryPageView, { visibleFaq } from "@/components/CountryPageView";
import FloatingNavbar from "@/components/FloatingNavbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { breadcrumb, countryService, faqPage, graph } from "@/lib/schema";
import { RSS_ALTERNATES } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { type Country, countryPath, isPublishable, sentenceName } from "@/lib/countries";
import { countryHreflang, countryUrl } from "@/lib/countryPages";
import { getCountryBySlug, getLiveCountries } from "@/lib/countryStore";

// Country pages are edited in the admin panel (Dashboard → Country pages) and
// read from the database. Only pages that pass the publish gate exist here;
// drafts and unknown addresses are a 404. Each page is cached after its first
// visit and refreshed when it is saved; the hour is a safety net.

type Props = { params: Promise<{ country: string }> };

export const revalidate = 3600;

// Nothing is built ahead: the Docker build has no database. Pages are made on
// first visit, then served from the cache.
export function generateStaticParams() {
  return [];
}

async function findLiveCountry(slug: string): Promise<Country | undefined> {
  const country = await getCountryBySlug(slug);
  return country && isPublishable(country) ? country : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = await findLiveCountry((await params).country);
  if (!country) return {};
  const url = countryUrl(country);
  const title = country.titleTag || `Live online yoga classes in ${sentenceName(country)} | ${SITE_NAME}`;
  return {
    title: { absolute: title },
    description: country.metaDescription,
    alternates: { canonical: url, languages: countryHreflang(await getLiveCountries()), types: RSS_ALTERNATES },
    openGraph: { title, description: country.metaDescription, url, type: "website", locale: country.hreflang.replace("-", "_") },
    twitter: { card: "summary_large_image", title, description: country.metaDescription },
  };
}

export default async function CountryPage({ params }: Props) {
  const country = await findLiveCountry((await params).country);
  if (!country) notFound();

  const url = countryUrl(country);
  const faq = visibleFaq(country);
  const schema = graph(
    countryService({
      url,
      countryName: country.name,
      description: country.quickAnswer || country.metaDescription,
      currency: country.currency,
      prices: country.price
        ? [
            { name: "Regular group classes (monthly, per student)", price: country.price.group },
            { name: "Personalised group classes (monthly, per student)", price: country.price.personalised },
          ]
        : [],
    }),
    ...(faq.length > 0 ? [faqPage(faq, url)] : []),
    breadcrumb([
      { name: "Home", path: "/" },
      { name: `Online yoga classes in ${sentenceName(country)}`, path: countryPath(country) },
    ]),
  );

  return (
    <>
      <JsonLd data={schema} />
      <FloatingNavbar />
      <CountryPageView country={country} />
      <Footer />
    </>
  );
}
