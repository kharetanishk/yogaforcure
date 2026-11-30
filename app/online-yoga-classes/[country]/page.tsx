import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import FloatingNavbar from "@/components/FloatingNavbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { breadcrumb, countryService, faqPage, graph } from "@/lib/schema";
import { RSS_ALTERNATES } from "@/lib/seo";
import { INSTRUCTOR, SITE_NAME, sectionHref } from "@/lib/site";
import {
  COUNTRY_PATH,
  type Country,
  buildableCountries,
  faqFor,
  formatPrice,
  isPublishable,
  missingFields,
} from "@/lib/countries";
import { type ZoneSchedule, countryHreflang, countrySchedules, countryUrl } from "@/lib/countryPages";
import { formatTimeRange } from "@/lib/timezones";
import { getWhatsAppUrl } from "@/lib/whatsapp";

// Every fact on this page comes from lib/countries.ts and lib/site.ts. Only
// publishable countries are built (plus drafts when PREVIEW_DRAFTS=true);
// any other slug is a 404.

type Props = { params: Promise<{ country: string }> };

export const dynamicParams = false;
// Built once per deploy from lib/countries.ts; nothing changes between deploys.
export const revalidate = false;

export function generateStaticParams() {
  return buildableCountries().map((c) => ({ country: c.slug }));
}

function findCountry(slug: string): Country | undefined {
  return buildableCountries().find((c) => c.slug === slug);
}

const fallbackTitle = (c: Country) => `Live online yoga classes in ${c.name} | ${SITE_NAME}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = findCountry((await params).country);
  if (!country) return {};
  const url = countryUrl(country);
  const title = country.titleTag || fallbackTitle(country);
  const description = country.metaDescription || undefined;
  const live = isPublishable(country);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: countryHreflang(), types: RSS_ALTERNATES },
    openGraph: { title, description, url, type: "website", locale: country.hreflang.replace("-", "_") },
    twitter: { card: "summary_large_image", title, description },
    // Drafts are only built for preview and must never be indexed.
    ...(!live && { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } }),
  };
}

/** Copy shared by every country page, from the brief approved for Singapore. */
const TEACHER_BIO =
  "Neha has taught yoga for more than ten years. She ran Rooftop Yoga, a studio in Koramangala, Bengaluru, before moving all her teaching online. Companies such as Logitech and Delta Electronics bring her in for their teams, and she has taught units of the Indian Army. More than 3,200 students have trained with her, and over 330,000 people follow her YouTube channel.";

const buttonPrimary =
  "inline-flex items-center justify-center rounded-full bg-[#faf8f5] px-7 py-3 font-semibold text-[#1a3a1a] hover:bg-[#9caf88] transition-colors";
const buttonSecondary =
  "inline-flex items-center justify-center rounded-full border border-[#faf8f5]/40 px-7 py-3 font-semibold text-[#faf8f5] hover:bg-[#faf8f5]/10 transition-colors";
const h2Class = "text-2xl sm:text-3xl font-semibold text-[#1a3a1a]";

function Buttons({ country }: { country: Country }) {
  const whatsapp = country.whatsappMessage ? getWhatsAppUrl(country.whatsappMessage) : getWhatsAppUrl();
  return (
    <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
      {country.freeTrial && (
        <a
          href={getWhatsAppUrl(`${country.whatsappMessage} I'd like to book a free trial class.`.trim())}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonPrimary}
        >
          Book a free trial class
        </a>
      )}
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className={country.freeTrial ? buttonSecondary : buttonPrimary}
      >
        Message {INSTRUCTOR.name} on WhatsApp
      </a>
    </div>
  );
}

function TimesTable({ schedule, showZoneLabel }: { schedule: ZoneSchedule; showZoneLabel: boolean }) {
  const columns = schedule.summer
    ? [
        { heading: "Winter (standard time)", rows: schedule.standard },
        { heading: "Summer (daylight saving time)", rows: schedule.summer },
      ]
    : [{ heading: `${schedule.label} time`, rows: schedule.standard }];
  return (
    <div className="mt-6">
      {showZoneLabel && <h3 className="text-xl font-semibold text-[#1a3a1a] mb-3">{schedule.label}</h3>}
      <div className="overflow-x-auto rounded-2xl border border-[#ede8e0] shadow-sm">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">
            Live class times in {schedule.label} time, converted from India Standard Time
          </caption>
          <thead className="bg-[#2d5a2d] text-[#faf8f5]">
            <tr>
              <th scope="col" className="px-4 sm:px-6 py-4 font-semibold">Class</th>
              {columns.map((col) => (
                <th key={col.heading} scope="col" className="px-4 sm:px-6 py-4 font-semibold">
                  {col.heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.standard.map((cls, i) => (
              <tr key={`${cls.istDay}-${cls.ist.start}`} className={i % 2 ? "bg-[#f5f1eb]" : "bg-white"}>
                <th scope="row" className="px-3 sm:px-6 py-4 font-medium text-[#1a3a1a]">
                  {cls.focus}
                  <span className="block text-sm font-normal text-[#2d2d2d]/70">
                    {cls.istDay}, {cls.ist.label} in India
                  </span>
                </th>
                {columns.map((col) => {
                  const local = col.rows[i];
                  return (
                    <td key={col.heading} className="px-3 sm:px-6 py-4 sm:whitespace-nowrap">
                      {local.weekday}, {formatTimeRange(local.start, local.end)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function CountryPage({ params }: Props) {
  const country = findCountry((await params).country);
  if (!country) notFound();

  const url = countryUrl(country);
  const live = isPublishable(country);
  const missing = live ? [] : missingFields(country);
  const faq = faqFor(country).filter((item) => item.answer.trim());
  const schedules = countrySchedules(country);
  const currency = country.currency;
  const price = country.price;

  const schema = graph(
    countryService({
      url,
      countryName: country.name,
      description: country.quickAnswer || country.metaDescription,
      currency,
      prices: price
        ? [
            { name: "Live group classes (monthly)", price: price.group },
            { name: "Personalised group classes (monthly)", price: price.personalised },
          ]
        : [],
    }),
    ...(faq.length > 0 ? [faqPage(faq, url)] : []),
    breadcrumb([
      { name: "Home", path: "/" },
      { name: `Online yoga classes in ${country.name}`, path: `${COUNTRY_PATH}/${country.slug}` },
    ]),
  );

  return (
    <>
      <JsonLd data={schema} />
      <FloatingNavbar />
      <main className="bg-[#faf8f5] text-[#2d2d2d]">
        {/* Hero */}
        <section className="bg-[#1a3a1a] pt-28 sm:pt-32 pb-16 sm:pb-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center lg:text-left">
            {!live && (
              <div role="status" className="mb-8 rounded-2xl bg-[#b45309] px-5 py-4 text-left text-sm sm:text-base text-white">
                <strong className="font-bold uppercase tracking-wider">Draft</strong> · Not published and hidden
                from search engines.
                {missing.length > 0 && <> Still needed: {missing.join(", ")}.</>}
                {missing.length === 0 && <> Every field is filled; set published: true to go live.</>}
              </div>
            )}
            <p className="text-sm tracking-[0.2em] uppercase text-[#9caf88] font-medium">
              Live online yoga · {country.name}
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#faf8f5] leading-tight">
              {country.h1 || `Live online yoga classes in ${country.name}`}
            </h1>
            {country.intro && (
              <p className="mt-5 text-lg sm:text-xl text-[#f5f1eb] leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {country.intro}
              </p>
            )}
            <Buttons country={country} />
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
          {/* Quick answer */}
          {country.quickAnswer && (
            <section aria-labelledby="quick-answer-heading" className="rounded-2xl bg-white p-6 sm:p-8 shadow-md ring-1 ring-[#ede8e0]">
              <h2 id="quick-answer-heading" className="text-sm tracking-[0.2em] uppercase text-[#2d5a2d] font-semibold">
                Quick answer
              </h2>
              <p className="mt-3 text-lg leading-relaxed">{country.quickAnswer}</p>
            </section>
          )}

          {/* Class times */}
          <section aria-labelledby="times-heading">
            <h2 id="times-heading" className={h2Class}>
              Class times in {country.name}
            </h2>
            {schedules.map((schedule) => (
              <TimesTable key={schedule.zone} schedule={schedule} showZoneLabel={schedules.length > 1} />
            ))}
            {country.timesNote && <p className="mt-5 text-lg leading-relaxed">{country.timesNote}</p>}
          </section>

          {/* What students say */}
          {(country.testimonials.length > 0 || country.alsoJoinFrom) && (
            <section aria-labelledby="students-heading">
              <h2 id="students-heading" className={h2Class}>
                What students say
              </h2>
              {country.testimonials.length > 0 && (
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {country.testimonials.map((t) => (
                    <li key={`${t.name}-${t.text}`} className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-[#ede8e0]">
                      <blockquote className="text-lg leading-relaxed">“{t.text}”</blockquote>
                      {t.video && (
                        <video src={t.video} controls preload="none" className="mt-4 w-full rounded-xl" />
                      )}
                      <p className="mt-4 font-semibold text-[#1a3a1a]">
                        {[t.name, t.city, t.country].filter(Boolean).join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {country.alsoJoinFrom && <p className="mt-5 text-lg leading-relaxed">{country.alsoJoinFrom}</p>}
            </section>
          )}

          {/* Who teaches */}
          <section aria-labelledby="teacher-heading">
            <h2 id="teacher-heading" className={h2Class}>
              Who teaches the classes
            </h2>
            <p className="mt-4 text-lg leading-relaxed">{TEACHER_BIO}</p>
            <Link href="/about" className="mt-3 inline-block font-semibold text-[#2d5a2d] underline underline-offset-4 hover:text-[#1a3a1a]">
              More about {INSTRUCTOR.name}
            </Link>
          </section>

          {/* Price */}
          {price && currency && (
            <section aria-labelledby="price-heading">
              <h2 id="price-heading" className={h2Class}>
                Price
              </h2>
              <ul className="mt-5 space-y-3">
                <li className="flex items-start gap-3 text-lg leading-relaxed">
                  <Check className="mt-1 w-5 h-5 shrink-0 text-[#2d5a2d]" strokeWidth={2.5} aria-hidden />
                  <span>
                    <strong className="font-semibold text-[#1a3a1a]">{formatPrice(price.group, currency)} a month</strong>{" "}
                    for the group classes{country.paymentMethod ? `, paid ${country.paymentMethod}` : ""}.
                  </span>
                </li>
                <li className="flex items-start gap-3 text-lg leading-relaxed">
                  <Check className="mt-1 w-5 h-5 shrink-0 text-[#2d5a2d]" strokeWidth={2.5} aria-hidden />
                  <span>
                    <strong className="font-semibold text-[#1a3a1a]">
                      {formatPrice(price.personalised, currency)} a month
                    </strong>{" "}
                    for personalised group classes.
                  </span>
                </li>
              </ul>
              <p className="mt-4 text-lg leading-relaxed">
                For one-to-one sessions at a time that suits you, message {INSTRUCTOR.name} for times and the price.
              </p>
            </section>
          )}

          {/* What you need */}
          <section aria-labelledby="needs-heading">
            <h2 id="needs-heading" className={h2Class}>
              What you need
            </h2>
            <p className="mt-4 text-lg leading-relaxed">
              A yoga mat, enough floor space to lie down with your arms out, and a laptop or phone with a camera.
              {country.platform ? ` You join through ${country.platform}, so` : " You join online, so"} a stable
              internet connection matters more than anything else.
            </p>
          </section>

          {/* FAQ: the same list as the FAQPage data */}
          {faq.length > 0 && (
            <section aria-labelledby="faq-heading">
              <h2 id="faq-heading" className={h2Class}>
                Questions from {country.name}
              </h2>
              <div className="mt-5 space-y-3">
                {faq.map((item) => (
                  <details
                    key={item.question}
                    className="group rounded-xl border border-[#ddd5c8] bg-white shadow-sm open:shadow-md transition-shadow"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-base sm:text-lg font-semibold text-[#1a3a1a] [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-2xl leading-none text-[#6b8e5a] transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="px-5 pb-5 sm:px-6 sm:pb-6 text-sm sm:text-base leading-relaxed">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Closing call to action */}
          <section aria-labelledby="closing-heading" className="rounded-3xl bg-[#1a3a1a] p-8 sm:p-10 text-[#faf8f5]">
            <h2 id="closing-heading" className="text-2xl sm:text-3xl font-semibold">
              Try a class this week
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#f5f1eb]">
              Pick the morning or evening batch and join from home.
            </p>
            <Buttons country={country} />
            <Link href={sectionHref("schedule")} className="mt-6 inline-block text-[#f5f1eb] underline underline-offset-4">
              See the full weekly schedule
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
