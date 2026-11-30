"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import CountryPageView from "@/components/CountryPageView";
import {
  COUNTRY_PATH,
  INTERNATIONAL_PRICES_INR,
  type Country,
  type CountryFaq,
  type CountryTestimonial,
  convertPrices,
  emptyCountry,
  formatPrice,
  isCompleteTestimonial,
  sentenceName,
  missingFields,
  saveProblems,
  wordCount,
} from "@/lib/countries";

// Country page editor: the form on the left, the real page on the right.
// The same rules run on the server when saving (app/api/countries), so a page
// can only be published once the checklist is complete.

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#ddd5c8] bg-white text-sm text-[#1a3a1a] focus:outline-none focus:ring-2 focus:ring-[#2d5a2d]/30";
const labelCls = "block text-xs font-medium text-[#3d4a3d] mb-1";
const hintCls = "mt-1 text-[11px] leading-snug text-[#6b776b]";
const cardCls = "bg-[#faf8f5] border border-[#ddd5c8] rounded-xl p-3.5 space-y-3";
const smallBtn = "inline-flex items-center gap-1 text-xs font-semibold text-[#2d5a2d] hover:text-[#1a3a1a]";

/** IANA zones grouped by region ("America", "Asia"…) for the dropdown. */
function groupZones(zones: string[]): [string, string[]][] {
  return Object.entries(
    zones.reduce<Record<string, string[]>>((groups, zone) => {
      const region = zone.includes("/") ? zone.split("/")[0] : "Other";
      (groups[region] ??= []).push(zone);
      return groups;
    }, {}),
  );
}

/** "America/New_York" → "New York": a starting label for a newly chosen zone. */
const zoneCity = (zone: string) => (zone.split("/").pop() ?? "").replace(/_/g, " ");

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className={`block ${hintCls}`}>{hint}</span>}
    </label>
  );
}

function Section({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5b6b5b] mb-2"
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && <div className={cardCls}>{children}</div>}
    </section>
  );
}

function RowControls({ index, count, onMove, onRemove, label }: { index: number; count: number; onMove: (dir: -1 | 1) => void; onRemove: () => void; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold text-[#1a3a1a]">
        {label} {index + 1}
      </span>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Move up" onClick={() => onMove(-1)} disabled={index === 0} className="p-1 rounded hover:bg-[#ede8e0] disabled:opacity-30">
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button type="button" aria-label="Move down" onClick={() => onMove(1)} disabled={index === count - 1} className="p-1 rounded hover:bg-[#ede8e0] disabled:opacity-30">
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button type="button" aria-label={`Remove ${label.toLowerCase()}`} onClick={onRemove} className="p-1 rounded text-red-700 hover:bg-red-50">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function move<T>(items: T[], index: number, dir: -1 | 1): T[] {
  const next = [...items];
  const target = index + dir;
  if (target < 0 || target >= next.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

const SECTIONS = ["basics", "hero", "quick", "times", "students", "teacher", "price", "needs", "faq", "closing"] as const;
type SectionKey = (typeof SECTIONS)[number];

/**
 * `zones` is the IANA time zone list, passed from the server (listTimeZones() in lib/timezones.ts) so
 * the server and browser render the same dropdown.
 */
export default function CountryEditor({ id, initial, zones }: { id?: string; initial?: Country; zones: string[] }) {
  const zoneGroups = useMemo(() => groupZones(zones), [zones]);
  const router = useRouter();
  const isEdit = Boolean(id);
  const [country, setCountry] = useState<Country>(initial ?? emptyCountry());
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [open, setOpen] = useState<Record<SectionKey, boolean>>(
    Object.fromEntries(SECTIONS.map((s) => [s, s === "basics" || s === "hero"])) as Record<SectionKey, boolean>,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [problems, setProblems] = useState<string[]>([]);

  const wasLive = Boolean(initial?.published);
  const missing = useMemo(() => missingFields({ ...country, published: true }), [country]);
  const blockers = useMemo(() => saveProblems(country), [country]);
  const canPublish = missing.length === 0;

  const set = <K extends keyof Country>(key: K, value: Country[K]) => setCountry((c) => ({ ...c, [key]: value }));
  const toggle = (key: SectionKey) => setOpen((o) => ({ ...o, [key]: !o[key] }));

  function setName(name: string) {
    setCountry((c) => ({ ...c, name, ...(!slugTouched && { slug: slugify(name) }) }));
  }

  function updateZone(index: number, patch: Partial<Country["timeZones"][number]>) {
    set("timeZones", country.timeZones.map((z, i) => (i === index ? { ...z, ...patch } : z)));
  }
  function updateTestimonial(index: number, patch: Partial<CountryTestimonial>) {
    set("testimonials", country.testimonials.map((t, i) => (i === index ? { ...t, ...patch } : t)));
  }
  function updateFaq(index: number, patch: Partial<CountryFaq>) {
    set("faq", country.faq.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function setPrice(key: "group" | "personalised", value: string) {
    const amount = Number(value.replace(/[^0-9.]/g, "")) || 0;
    const current = country.price ?? { group: 0, personalised: 0 };
    const next = { ...current, [key]: amount };
    set("price", next.group > 0 || next.personalised > 0 ? next : null);
  }

  async function handleSave() {
    setError("");
    setProblems([]);
    if (blockers.length > 0) {
      setError("Please fix these before saving.");
      setProblems(blockers);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/countries/${id}` : "/api/countries", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(country),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; problems?: string[] };
      if (!res.ok) {
        setError(data.error || "Save failed");
        setProblems(data.problems ?? []);
        return;
      }
      router.push("/admin/dashboard/countries");
      router.refresh();
    } catch {
      setError("Save failed. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  const quickWords = wordCount(country.quickAnswer);
  const converted = convertPrices(country.inrPerUnit, country.roundTo);
  const draftBanner = !country.published ? (
    <div className="mb-8 rounded-2xl bg-[#b45309] px-5 py-4 text-left text-sm text-white">
      <strong className="font-bold uppercase tracking-wider">Draft</strong> · Preview only. Visitors and search engines can&apos;t see
      this page until it is published.
    </div>
  ) : undefined;

  return (
    <div className="rounded-2xl border border-[#ddd5c8] overflow-hidden bg-[#f3ede3] shadow-sm">
      {/* Top bar */}
      <div className="bg-[#1b2e22] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-sm sm:text-base">Country Page Builder</h2>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-white/60">Preview updates as you type</span>
          <button
            type="button"
            onClick={() => router.push("/admin/dashboard/countries")}
            className="px-3 py-1.5 rounded-lg border border-white/25 text-xs sm:text-sm hover:bg-white/10"
          >
            ← Cancel
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[400px_1fr]">
        {/* ── Editor pane ── */}
        <div className="lg:h-[calc(100vh-210px)] lg:min-h-[560px] overflow-y-auto border-b lg:border-b-0 lg:border-r border-[#ddd5c8] p-4 space-y-6">
          <Section title="Country" open={open.basics} onToggle={() => toggle("basics")}>
            <Field label="Country name" hint="The usual name: United Kingdom, United States, Singapore. Tells Google which country the page serves.">
              <input className={inputCls} value={country.name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Name in a sentence" hint='How it reads in “Class times in …”: the UK, the USA, Singapore. Leave empty to use the country name.'>
              <input className={inputCls} value={country.nameInSentence} onChange={(e) => set("nameInSentence", e.target.value)} placeholder={country.name} />
            </Field>
            <Field
              label="Web address"
              hint={
                wasLive
                  ? "This page is live. Changing the address breaks links people and Google already have."
                  : "Lowercase letters, numbers and hyphens."
              }
            >
              <div className="flex items-center rounded-lg border border-[#ddd5c8] bg-white text-sm focus-within:ring-2 focus-within:ring-[#2d5a2d]/30">
                <span className="pl-3 text-[#6b776b] whitespace-nowrap">{COUNTRY_PATH}/</span>
                <input
                  className="w-full min-w-0 px-1 py-2 rounded-lg bg-transparent text-[#1a3a1a] focus:outline-none"
                  value={country.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", slugify(e.target.value) + (e.target.value.endsWith("-") ? "-" : ""));
                  }}
                />
              </div>
            </Field>
            <Field label="Language code (hreflang)" hint='"en-" plus the 2-letter country code: en-SG, en-AU, en-GB. Tells Google which country this page is for.'>
              <input className={inputCls} value={country.hreflang} onChange={(e) => set("hreflang", e.target.value.trim())} placeholder="en-AU" />
            </Field>

            <div className="space-y-2">
              <span className={labelCls}>Time zone (required)</span>
              {country.timeZones.map((z, i) => (
                <div key={i} className="rounded-lg border border-[#ede8e0] bg-white p-2.5 space-y-2">
                  {country.timeZones.length > 1 && (
                    <RowControls
                      label="Time zone"
                      index={i}
                      count={country.timeZones.length}
                      onMove={(dir) => set("timeZones", move(country.timeZones, i, dir))}
                      onRemove={() => set("timeZones", country.timeZones.filter((_, j) => j !== i))}
                    />
                  )}
                  <select
                    className={inputCls}
                    aria-label={`Time zone ${i + 1}`}
                    value={z.zone}
                    onChange={(e) => updateZone(i, { zone: e.target.value, ...(!z.label && { label: zoneCity(e.target.value) }) })}
                  >
                    <option value="">Choose a time zone…</option>
                    {z.zone && !zones.includes(z.zone) && <option value={z.zone}>{z.zone}</option>}
                    {zoneGroups.map(([region, regionZones]) => (
                      <optgroup key={region} label={region}>
                        {regionZones.map((zone) => (
                          <option key={zone} value={zone}>
                            {zone}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <Field label="Name shown on the page">
                    <input className={inputCls} value={z.label} onChange={(e) => updateZone(i, { label: e.target.value })} placeholder="New York (Eastern)" />
                  </Field>
                  {country.timeZones.length === 1 && (
                    <button type="button" className="text-xs text-red-700 hover:underline" onClick={() => set("timeZones", [])}>
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className={smallBtn} onClick={() => set("timeZones", [...country.timeZones, { zone: "", label: "" }])}>
                <Plus className="w-3.5 h-3.5" /> {country.timeZones.length === 0 ? "Add time zone" : "Add another time zone (e.g. Los Angeles for the USA)"}
              </button>
            </div>
          </Section>

          <Section title="Top of the page" open={open.hero} onToggle={() => toggle("hero")}>
            <Field label="Page heading (H1)">
              <textarea rows={2} className={`${inputCls} resize-y`} value={country.h1} onChange={(e) => set("h1", e.target.value)} placeholder={`Live online yoga classes in ${sentenceName(country) || "…"}`} />
            </Field>
            <Field label="Intro line">
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.intro} onChange={(e) => set("intro", e.target.value)} />
            </Field>
            <Field label="WhatsApp message" hint="Pre-filled when someone taps Message Neha on WhatsApp.">
              <textarea rows={2} className={`${inputCls} resize-y`} value={country.whatsappMessage} onChange={(e) => set("whatsappMessage", e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-xs text-[#3d4a3d] cursor-pointer">
              <input type="checkbox" checked={country.freeTrial} onChange={(e) => set("freeTrial", e.target.checked)} className="accent-[#2d5a2d]" />
              Show a “Book a free trial class” button
            </label>
          </Section>

          <Section title="Quick answer" open={open.quick} onToggle={() => toggle("quick")}>
            <Field label={`Quick answer (40–60 words, now ${quickWords})`} hint="Answer “Can I join from this country, and when?” in plain words. AI tools quote this box.">
              <textarea rows={6} className={`${inputCls} resize-y`} value={country.quickAnswer} onChange={(e) => set("quickAnswer", e.target.value)} />
            </Field>
          </Section>

          <Section title="Class times" open={open.times} onToggle={() => toggle("times")}>
            <p className={hintCls}>
              The table is worked out from the IST schedule using the time zones in the Country section, including the weekday when it
              changes and winter and summer times where the clocks change.
            </p>
            <Field label="Note under the table">
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.timesNote} onChange={(e) => set("timesNote", e.target.value)} />
            </Field>
          </Section>

          <Section title="What students say" open={open.students} onToggle={() => toggle("students")}>
            {country.testimonials.map((t, i) => (
              <div key={i} className="rounded-lg border border-[#ede8e0] bg-white p-2.5 space-y-2">
                <RowControls
                  label="Testimonial"
                  index={i}
                  count={country.testimonials.length}
                  onMove={(dir) => set("testimonials", move(country.testimonials, i, dir))}
                  onRemove={() => set("testimonials", country.testimonials.filter((_, j) => j !== i))}
                />
                <div className="grid grid-cols-3 gap-2">
                  <Field label="First name">
                    <input className={inputCls} value={t.name} onChange={(e) => updateTestimonial(i, { name: e.target.value })} />
                  </Field>
                  <Field label="City / area">
                    <input className={inputCls} value={t.city} onChange={(e) => updateTestimonial(i, { city: e.target.value })} />
                  </Field>
                  <Field label="Country">
                    <input className={inputCls} value={t.country} onChange={(e) => updateTestimonial(i, { country: e.target.value })} />
                  </Field>
                </div>
                <Field label="What they said (one or two lines)">
                  <textarea rows={3} className={`${inputCls} resize-y`} value={t.text} onChange={(e) => updateTestimonial(i, { text: e.target.value })} />
                </Field>
                <Field label="Video link (optional)" hint="A direct https:// link to a video file (.mp4), 30–60 seconds.">
                  <input className={inputCls} value={t.video ?? ""} onChange={(e) => updateTestimonial(i, { video: e.target.value })} />
                </Field>
                {!isCompleteTestimonial(t) && (
                  <p className="text-[11px] text-[#8a4d12]">Not shown on the page yet: fill in name, city, country and text.</p>
                )}
              </div>
            ))}
            <button
              type="button"
              className={smallBtn}
              onClick={() => set("testimonials", [...country.testimonials, { name: "", city: "", country: country.name, text: "" }])}
            >
              <Plus className="w-3.5 h-3.5" /> Add testimonial
            </button>
            <p className={hintCls}>
              Only real students, with their permission. Never invent a testimonial. A testimonial is shown (as “Name, City, Country”) and
              counts for publishing only when name, city, country and text are all filled.
            </p>
            <Field label="Line under the testimonials">
              <input className={inputCls} value={country.alsoJoinFrom} onChange={(e) => set("alsoJoinFrom", e.target.value)} />
            </Field>
          </Section>

          <Section title="Who teaches the classes" open={open.teacher} onToggle={() => toggle("teacher")}>
            <Field label="About Neha">
              <textarea rows={7} className={`${inputCls} resize-y`} value={country.teacherBio} onChange={(e) => set("teacherBio", e.target.value)} />
            </Field>
          </Section>

          <Section title="Price" open={open.price} onToggle={() => toggle("price")}>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Currency code">
                <input className={inputCls} value={country.currency} onChange={(e) => set("currency", e.target.value.toUpperCase().slice(0, 3))} placeholder="AUD" />
              </Field>
              <Field label="Symbol">
                <input className={inputCls} value={country.currencySymbol} onChange={(e) => set("currencySymbol", e.target.value)} placeholder="A$" />
              </Field>
              <Field label="₹ per 1 unit (rate)">
                <input
                  className={inputCls}
                  type="number"
                  step="any"
                  min="0"
                  value={country.inrPerUnit || ""}
                  onChange={(e) => set("inrPerUnit", Number(e.target.value) || 0)}
                  placeholder="55.2"
                />
              </Field>
              <Field label="Round to">
                <select className={inputCls} value={country.roundTo} onChange={(e) => set("roundTo", Number(e.target.value))}>
                  {[1, 5, 10, 100, 1000, 10000].map((n) => (
                    <option key={n} value={n}>
                      {n.toLocaleString("en-US")}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <button
              type="button"
              className={`${smallBtn} underline underline-offset-2 disabled:opacity-40`}
              disabled={!converted}
              onClick={() => converted && set("price", converted)}
            >
              Convert from ₹{INTERNATIONAL_PRICES_INR.group.toLocaleString("en-IN")} / ₹{INTERNATIONAL_PRICES_INR.personalised.toLocaleString("en-IN")}
              {converted && country.currencySymbol && (
                <span className="font-normal no-underline">
                  {" "}
                  → {formatPrice(converted.group, country.currencySymbol)} / {formatPrice(converted.personalised, country.currencySymbol)}
                </span>
              )}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Group classes / month">
                <input className={inputCls} inputMode="numeric" value={country.price?.group || ""} onChange={(e) => setPrice("group", e.target.value)} />
              </Field>
              <Field label="Personalised group / month">
                <input className={inputCls} inputMode="numeric" value={country.price?.personalised || ""} onChange={(e) => setPrice("personalised", e.target.value)} />
              </Field>
            </div>
            <Field label="How they pay" hint='Reads after "Paid", e.g. "online through Razorpay, in Australian dollars". Also answers a linked FAQ.'>
              <input className={inputCls} value={country.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)} />
            </Field>
            <Field label="About personalised group classes">
              <textarea rows={4} className={`${inputCls} resize-y`} value={country.personalisedDescription} onChange={(e) => set("personalisedDescription", e.target.value)} />
            </Field>
            <Field label="About regular group classes">
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.groupDescription} onChange={(e) => set("groupDescription", e.target.value)} />
            </Field>
            <Field label="Note under the prices" hint="How the exchange rate works.">
              <textarea rows={4} className={`${inputCls} resize-y`} value={country.priceNote} onChange={(e) => set("priceNote", e.target.value)} />
            </Field>
          </Section>

          <Section title="What you need" open={open.needs} onToggle={() => toggle("needs")}>
            <Field label="What students need">
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.needsText} onChange={(e) => set("needsText", e.target.value)} />
            </Field>
            <Field label="Platform">
              <select className={inputCls} value={country.platform} onChange={(e) => set("platform", e.target.value)}>
                <option value="">Not chosen yet</option>
                <option value="Zoom">Zoom</option>
                <option value="Google Meet">Google Meet</option>
              </select>
            </Field>
          </Section>

          <Section title={`FAQ (${country.faq.length})`} open={open.faq} onToggle={() => toggle("faq")}>
            <p className={hintCls}>5 to 8 questions people in this country actually ask. Start each answer with a direct answer.</p>
            {country.faq.map((f, i) => (
              <div key={i} className="rounded-lg border border-[#ede8e0] bg-white p-2.5 space-y-2">
                <RowControls label="Question" index={i} count={country.faq.length} onMove={(dir) => set("faq", move(country.faq, i, dir))} onRemove={() => set("faq", country.faq.filter((_, j) => j !== i))} />
                <Field label="Question">
                  <input className={inputCls} value={f.question} onChange={(e) => updateFaq(i, { question: e.target.value })} />
                </Field>
                <Field label="Answer comes from">
                  <select
                    className={inputCls}
                    value={f.answerFrom ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateFaq(i, { answerFrom: value === "paymentMethod" || value === "missedClassPolicy" ? value : undefined });
                    }}
                  >
                    <option value="">Typed below</option>
                    <option value="paymentMethod">“How they pay” (Price section)</option>
                    <option value="missedClassPolicy">Missed-class policy (below)</option>
                  </select>
                </Field>
                {!f.answerFrom && (
                  <Field label="Answer">
                    <textarea rows={3} className={`${inputCls} resize-y`} value={f.answer} onChange={(e) => updateFaq(i, { answer: e.target.value })} />
                  </Field>
                )}
              </div>
            ))}
            <button type="button" className={smallBtn} onClick={() => set("faq", [...country.faq, { question: "", answer: "" }])}>
              <Plus className="w-3.5 h-3.5" /> Add question
            </button>
            <Field label="Missed-class policy" hint="Needed before publishing. Also answers a linked FAQ.">
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.missedClassPolicy} onChange={(e) => set("missedClassPolicy", e.target.value)} />
            </Field>
          </Section>

          <Section title="Closing section" open={open.closing} onToggle={() => toggle("closing")}>
            <Field label="Heading">
              <input className={inputCls} value={country.closingHeading} onChange={(e) => set("closingHeading", e.target.value)} />
            </Field>
            <Field label="Text">
              <textarea rows={2} className={`${inputCls} resize-y`} value={country.closingText} onChange={(e) => set("closingText", e.target.value)} />
            </Field>
          </Section>

          {/* Checklist: the publish gate */}
          <section className="bg-[#faf8f5] border border-[#ddd5c8] rounded-xl p-3.5" aria-labelledby="checklist-heading">
            <h3 id="checklist-heading" className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5b6b5b] mb-2">
              Before you publish {canPublish ? "✓" : `(${missing.length} to fill)`}
            </h3>
            {canPublish ? (
              <p className="text-xs text-[#1a3a1a] font-semibold">✓ Everything is filled in. You can publish.</p>
            ) : (
              <ul className="space-y-1">
                {missing.map((item) => (
                  <li key={item} className="flex gap-2 text-xs leading-relaxed text-[#8a4d12]">
                    <span aria-hidden>!</span>
                    <span className="font-semibold">{item}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[11px] text-[#6b776b]">Drafts can be saved any time. Publishing needs every item.</p>
          </section>

          <section className={cardCls} aria-label="SEO and publish">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5b6b5b]">SEO &amp; publish</h3>
            <Field label={`Title tag (max 60, now ${country.titleTag.length})`}>
              <input className={inputCls} value={country.titleTag} onChange={(e) => set("titleTag", e.target.value)} placeholder="Live online yoga classes in Australia | Yoga by Neha" />
            </Field>
            <Field label={`Meta description (140–160, now ${country.metaDescription.length})`}>
              <textarea rows={3} className={`${inputCls} resize-y`} value={country.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
            </Field>
            <label className={`flex items-center gap-2 text-sm text-[#1a3a1a] ${canPublish || country.published ? "cursor-pointer" : "opacity-50"}`}>
              <input
                type="checkbox"
                checked={country.published}
                disabled={!canPublish && !country.published}
                onChange={(e) => set("published", e.target.checked)}
                className="accent-[#2d5a2d]"
              />
              Publish (visible on the site and to Google)
            </label>
            {!canPublish && country.published && (
              <p className="text-xs text-[#8a4d12]">This page is marked published but the checklist isn&apos;t complete. Fill it in, or untick Publish to save as a draft.</p>
            )}
          </section>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
              <p>{error}</p>
              {problems.length > 0 && (
                <ul className="mt-1.5 list-disc pl-5 space-y-0.5 text-xs">
                  {problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full px-6 py-3 rounded-lg bg-[#2d5a2d] text-white font-semibold hover:bg-[#1a3a1a] disabled:opacity-60"
          >
            {saving ? "Saving…" : country.published ? (wasLive ? "Update live page" : "Publish page") : "Save draft"}
          </button>
          {isEdit && wasLive && (
            <Link href={`${COUNTRY_PATH}/${initial?.slug}`} target="_blank" className="block text-center text-xs text-[#2d5a2d] underline underline-offset-2">
              View the live page
            </Link>
          )}
        </div>

        {/* ── Preview pane: the real page ── */}
        <div className="lg:h-[calc(100vh-210px)] lg:min-h-[560px] overflow-y-auto bg-[#faf8f5]">
          {/* The public page leaves room for the floating menu; the preview doesn't need it. */}
          {/* Scaled down so the narrower pane reads like the real page at desktop size. */}
          <div className="[zoom:0.8] [&>main>section:first-child]:pt-10">
            <CountryPageView country={country} banner={draftBanner} />
          </div>
        </div>
      </div>
    </div>
  );
}
