import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import FloatingNavbar from "@/components/FloatingNavbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { ABOUT_PATH, breadcrumb, graph, profilePage } from "@/lib/schema";
import { RSS_ALTERNATES } from "@/lib/seo";
import {
  CLASS_TIMES_TEXT,
  CORPORATE_CLIENTS,
  INSTRUCTOR,
  SITE_NAME,
  SITE_URL,
  SOCIAL_STATS,
  STUDENT_COUNT,
  STUDENT_REGIONS,
  TEACHING_APPROACH,
  WEEKLY_SESSIONS,
  sectionHref,
} from "@/lib/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

// Every fact on this page comes from lib/site.ts, the same source as the
// Person structured data, so the page and Google always agree.

const title = `About ${INSTRUCTOR.name}, Online Yoga Teacher`;
const description = `${INSTRUCTOR.name} is an Indian yoga teacher with over 10 years of experience and ${STUDENT_COUNT.toLocaleString("en-US")}+ students, teaching live online yoga classes in English to students worldwide.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}${ABOUT_PATH}`, types: RSS_ALTERNATES },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}${ABOUT_PATH}`,
    type: "profile",
    images: [{ url: INSTRUCTOR.image, alt: `${INSTRUCTOR.name}, yoga teacher` }],
  },
};

const listJoin = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const youtube = SOCIAL_STATS.find((s) => s.platform === "YouTube");

const highlights = [
  { value: "10+", label: "years teaching yoga" },
  { value: `${STUDENT_COUNT.toLocaleString("en-US")}+`, label: "students taught" },
  ...(youtube ? [{ value: youtube.count.toLocaleString("en-US"), label: "YouTube subscribers" }] : []),
];

const aboutSchema = graph(
  profilePage(),
  breadcrumb([
    { name: "Home", path: "/" },
    { name: `About ${INSTRUCTOR.name}`, path: ABOUT_PATH },
  ]),
);

export default function AboutPage() {
  const days = listJoin(WEEKLY_SESSIONS.map((s) => s.day));

  return (
    <>
      <JsonLd data={aboutSchema} />
      <FloatingNavbar />
      <main className="bg-[#faf8f5] text-[#2d2d2d]">
        {/* Intro */}
        <section className="bg-[#1a3a1a] pt-28 sm:pt-32 pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="shrink-0 w-56 sm:w-72 lg:w-80">
              <div className="relative aspect-square rounded-full overflow-hidden ring-4 ring-[#9caf88]/40">
                <Image
                  src={INSTRUCTOR.image}
                  alt={`${INSTRUCTOR.name}, Indian yoga teacher, greeting with folded hands`}
                  fill
                  priority
                  sizes="(max-width: 640px) 224px, (max-width: 1024px) 288px, 320px"
                  className="object-cover object-top"
                />
              </div>
            </div>
            <div className="text-center lg:text-left">
              <p className="text-sm tracking-[0.2em] uppercase text-[#9caf88] font-medium">
                {INSTRUCTOR.jobTitle}
              </p>
              <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#faf8f5] leading-tight">
                About {INSTRUCTOR.name}
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-[#f5f1eb] leading-relaxed max-w-2xl">
                I am an experienced Indian yoga instructor with over 10 years of teaching practice,
                offering live online yoga classes in clear, fluent English for students around the world.
              </p>
              <p className="mt-4 text-base sm:text-lg text-[#f5f1eb]/90 leading-relaxed max-w-2xl">
                My online yoga classes are rooted in authentic Indian yoga traditions and adapted for
                modern lifestyles, so you always understand why you are doing each movement.
              </p>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section aria-label="Highlights" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {highlights.map((h) => (
              <div key={h.label} className="rounded-2xl bg-white p-6 text-center shadow-md ring-1 ring-[#ede8e0]">
                <dt className="text-sm text-[#2d2d2d]/70 font-medium">{h.label}</dt>
                <dd className="mt-1 text-3xl font-bold text-[#1a3a1a]">{h.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
          {/* Credentials */}
          {INSTRUCTOR.credentials.length > 0 && (
            <section aria-labelledby="credentials-heading">
              <h2 id="credentials-heading" className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a]">
                Training and certification
              </h2>
              <ul className="mt-5 space-y-3">
                {INSTRUCTOR.credentials.map((c) => (
                  <li key={c.name} className="flex items-start gap-3 text-lg">
                    <Check className="mt-1 w-5 h-5 shrink-0 text-[#2d5a2d]" strokeWidth={2.5} aria-hidden />
                    <span>
                      <strong className="font-semibold text-[#1a3a1a]">{c.name}</strong>
                      {c.issuedBy && <>, {c.issuedBy}</>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Students */}
          <section aria-labelledby="students-heading">
            <h2 id="students-heading" className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a]">
              Students around the world
            </h2>
            <p className="mt-4 text-lg leading-relaxed">
              More than {STUDENT_COUNT.toLocaleString("en-US")} students have learned with {INSTRUCTOR.name}.
              They join live classes from {listJoin(STUDENT_REGIONS)}. Students often come with pain,
              stiffness, stress or low confidence, and with consistent practice they feel stronger,
              calmer and more connected to their bodies.
            </p>
          </section>

          {/* Corporate */}
          <section aria-labelledby="corporate-heading">
            <h2 id="corporate-heading" className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a]">
              Corporate wellness
            </h2>
            <p className="mt-4 text-lg leading-relaxed">
              {INSTRUCTOR.name} has led yoga and wellness sessions for teams at{" "}
              {listJoin(CORPORATE_CLIENTS)}, including International Yoga Day celebrations.
            </p>
          </section>

          {/* Focus areas */}
          <section aria-labelledby="focus-heading">
            <h2 id="focus-heading" className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a]">
              What {INSTRUCTOR.name} teaches
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {INSTRUCTOR.knowsAbout.map((topic) => (
                <li key={topic} className="rounded-full bg-[#ede8e0] px-4 py-2 text-[#1a3a1a] font-medium">
                  {topic}
                </li>
              ))}
            </ul>
          </section>

          {/* Approach */}
          <section aria-labelledby="approach-heading">
            <h2 id="approach-heading" className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a]">
              How {INSTRUCTOR.name} teaches
            </h2>
            <ul className="mt-5 space-y-3">
              {TEACHING_APPROACH.map((point) => (
                <li key={point} className="flex items-start gap-3 text-lg leading-relaxed">
                  <Check className="mt-1 w-5 h-5 shrink-0 text-[#2d5a2d]" strokeWidth={2.5} aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Classes + CTA */}
          <section aria-labelledby="classes-heading" className="rounded-3xl bg-[#1a3a1a] p-8 sm:p-10 text-[#faf8f5]">
            <h2 id="classes-heading" className="text-2xl sm:text-3xl font-semibold">
              Join a live class
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#f5f1eb]">
              Group classes run every {days}, {CLASS_TIMES_TEXT}. Message {INSTRUCTOR.name} on WhatsApp
              to ask about a trial class, 1-on-1 sessions or corporate wellness.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#faf8f5] px-7 py-3 font-semibold text-[#1a3a1a] hover:bg-[#9caf88] transition-colors"
              >
                Message {INSTRUCTOR.name} on WhatsApp
              </a>
              <Link
                href={sectionHref("schedule")}
                className="inline-flex items-center justify-center rounded-full border border-[#faf8f5]/40 px-7 py-3 font-semibold hover:bg-[#faf8f5]/10 transition-colors"
              >
                See the weekly schedule
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center justify-center rounded-full border border-[#faf8f5]/40 px-7 py-3 font-semibold hover:bg-[#faf8f5]/10 transition-colors"
              >
                Read {INSTRUCTOR.name}&apos;s guides
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
