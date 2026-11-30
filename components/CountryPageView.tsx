import Link from "next/link";
import { Check } from "lucide-react";
import { INSTRUCTOR, sectionHref } from "@/lib/site";
import { INTERNATIONAL_PRICES_INR, type Country, faqFor, formatPrice, isCompleteTestimonial, sentenceName } from "@/lib/countries";
import { type ZoneSchedule, countrySchedules } from "@/lib/countryPages";
import { formatTimeRange } from "@/lib/timezones";
import { getWhatsAppUrl } from "@/lib/whatsapp";

// The body of a country page. The public page (app/online-yoga-classes/[country])
// and the admin editor's live preview both render this, so the preview is
// exactly what visitors see. No hooks and no server-only imports.

const buttonPrimary =
  "inline-flex items-center justify-center rounded-full bg-[#faf8f5] px-7 py-3 font-semibold text-[#1a3a1a] hover:bg-[#9caf88] transition-colors";
const buttonSecondary =
  "inline-flex items-center justify-center rounded-full border border-[#faf8f5]/40 px-7 py-3 font-semibold text-[#faf8f5] hover:bg-[#faf8f5]/10 transition-colors";
const h2Class = "text-2xl sm:text-3xl font-semibold text-[#1a3a1a]";

/** The FAQ exactly as shown, for the page's FAQPage data. Unanswered questions are left out. */
export const visibleFaq = (country: Country) => faqFor(country).filter((item) => item.question.trim() && item.answer.trim());

function Buttons({ country }: { country: Country }) {
  const whatsapp = country.whatsappMessage.trim() ? getWhatsAppUrl(country.whatsappMessage) : getWhatsAppUrl();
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
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={country.freeTrial ? buttonSecondary : buttonPrimary}>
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
          <caption className="sr-only">Live class times in {schedule.label} time, converted from India Standard Time</caption>
          <thead className="bg-[#2d5a2d] text-[#faf8f5]">
            <tr>
              <th scope="col" className="px-3 sm:px-6 py-4 font-semibold">Class</th>
              {columns.map((col) => (
                <th key={col.heading} scope="col" className="px-3 sm:px-6 py-4 font-semibold">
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

export default function CountryPageView({ country, banner }: { country: Country; banner?: React.ReactNode }) {
  const faq = visibleFaq(country);
  const schedules = countrySchedules(country);
  const price = country.price;
  const name = sentenceName(country) || "your country";
  // Only testimonials that say who and where ("Name, City, Country") are shown.
  const testimonials = country.testimonials.filter(isCompleteTestimonial);

  return (
    <main className="bg-[#faf8f5] text-[#2d2d2d]">
      {/* Hero */}
      <section className="bg-[#1a3a1a] pt-28 sm:pt-32 pb-16 sm:pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center lg:text-left">
          {banner}
          <p className="text-sm tracking-[0.2em] uppercase text-[#9caf88] font-medium">Live online yoga · {country.name.trim() || name}</p>
          <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#faf8f5] leading-tight">
            {country.h1.trim() || `Live online yoga classes in ${name}`}
          </h1>
          {country.intro.trim() && (
            <p className="mt-5 text-lg sm:text-xl text-[#f5f1eb] leading-relaxed max-w-2xl mx-auto lg:mx-0">{country.intro}</p>
          )}
          <Buttons country={country} />
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
        {/* Quick answer */}
        {country.quickAnswer.trim() && (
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
            Class times in {name}
          </h2>
          {schedules.map((schedule) => (
            <TimesTable key={schedule.zone} schedule={schedule} showZoneLabel={schedules.length > 1} />
          ))}
          {country.timesNote.trim() && <p className="mt-5 text-lg leading-relaxed">{country.timesNote}</p>}
        </section>

        {/* What students say */}
        {(testimonials.length > 0 || country.alsoJoinFrom.trim()) && (
          <section aria-labelledby="students-heading">
            <h2 id="students-heading" className={h2Class}>
              What students say
            </h2>
            {testimonials.length > 0 && (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {testimonials.map((t, i) => (
                  <li key={i} className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-[#ede8e0]">
                    <blockquote className="text-lg leading-relaxed">“{t.text}”</blockquote>
                    {t.video && <video src={t.video} controls preload="none" className="mt-4 w-full rounded-xl" />}
                    <p className="mt-4 font-semibold text-[#1a3a1a]">{[t.name, t.city, t.country].filter((s) => s.trim()).join(", ")}</p>
                  </li>
                ))}
              </ul>
            )}
            {country.alsoJoinFrom.trim() && <p className="mt-5 text-lg leading-relaxed">{country.alsoJoinFrom}</p>}
          </section>
        )}

        {/* Who teaches */}
        {country.teacherBio.trim() && (
          <section aria-labelledby="teacher-heading">
            <h2 id="teacher-heading" className={h2Class}>
              Who teaches the classes
            </h2>
            <p className="mt-4 text-lg leading-relaxed">{country.teacherBio}</p>
            <Link href="/about" className="mt-3 inline-block font-semibold text-[#2d5a2d] underline underline-offset-4 hover:text-[#1a3a1a]">
              More about {INSTRUCTOR.name}
            </Link>
          </section>
        )}

        {/* Price */}
        {price && country.currencySymbol.trim() && (
          <section aria-labelledby="price-heading">
            <h2 id="price-heading" className={h2Class}>
              Price
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                {
                  name: "Personalised group classes",
                  amount: price.personalised,
                  inr: INTERNATIONAL_PRICES_INR.personalised,
                  description: country.personalisedDescription,
                },
                {
                  name: "Regular group classes",
                  amount: price.group,
                  inr: INTERNATIONAL_PRICES_INR.group,
                  description: country.groupDescription,
                },
              ].map((plan) => (
                <div key={plan.name} className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-[#ede8e0]">
                  <h3 className="text-lg font-semibold text-[#1a3a1a]">{plan.name}</h3>
                  <p className="mt-2">
                    <span className="text-sm text-[#2d2d2d]/70">about </span>
                    <strong className="text-2xl font-bold text-[#1a3a1a]">{formatPrice(plan.amount, country.currencySymbol)}</strong>
                    <span className="text-sm text-[#2d2d2d]/70"> a month per student</span>
                  </p>
                  <p className="text-sm text-[#2d2d2d]/70">₹{plan.inr.toLocaleString("en-IN")} in Indian rupees</p>
                  {plan.description.trim() && <p className="mt-3 text-base leading-relaxed">{plan.description}</p>}
                </div>
              ))}
            </div>
            {country.paymentMethod.trim() && (
              <p className="mt-5 flex items-start gap-3 text-lg leading-relaxed">
                <Check className="mt-1 w-5 h-5 shrink-0 text-[#2d5a2d]" strokeWidth={2.5} aria-hidden />
                <span>Paid {country.paymentMethod.trim()}.</span>
              </p>
            )}
            {country.priceNote.trim() && <p className="mt-3 text-sm leading-relaxed text-[#2d2d2d]/80">{country.priceNote}</p>}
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
            {country.needsText.trim()}
            {country.platform.trim() ? ` You join through ${country.platform.trim()}, so` : " You join online, so"} a stable internet
            connection matters more than anything else.
          </p>
        </section>

        {/* FAQ: the same list as the FAQPage data */}
        {faq.length > 0 && (
          <section aria-labelledby="faq-heading">
            <h2 id="faq-heading" className={h2Class}>
              Questions from {name}
            </h2>
            <div className="mt-5 space-y-3">
              {faq.map((item, i) => (
                <details key={i} className="group rounded-xl border border-[#ddd5c8] bg-white shadow-sm open:shadow-md transition-shadow">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-base sm:text-lg font-semibold text-[#1a3a1a] [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span aria-hidden="true" className="shrink-0 text-2xl leading-none text-[#6b8e5a] transition-transform group-open:rotate-45">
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
            {country.closingHeading.trim() || "Try a class this week"}
          </h2>
          {country.closingText.trim() && <p className="mt-4 text-lg leading-relaxed text-[#f5f1eb]">{country.closingText}</p>}
          <Buttons country={country} />
          <Link href={sectionHref("schedule")} className="mt-6 inline-block text-[#f5f1eb] underline underline-offset-4">
            See the full weekly schedule
          </Link>
        </section>
      </div>
    </main>
  );
}
