/** Checks the time zone helper, prices and the country page publish gate. Run: npx tsx scripts/test-country-times.ts */
import assert from "node:assert/strict";
import { CLASS_TIMES, HOME_FAQ, WEEKLY_SESSIONS, usClassTimesText } from "../lib/site";
import {
  type Country,
  STARTER_COUNTRIES,
  convertPrices,
  emptyCountry,
  faqFor,
  formatPrice,
  isPublishable,
  missingFields,
  normalizeCountry,
  saveProblems,
} from "../lib/countries";
import { countryHreflang, countryLlmsLines, countrySchedules, countrySitemapEntries, homeFaq } from "../lib/countryPages";
import {
  JANUARY_REFERENCE,
  JULY_REFERENCE,
  convertClassTimes,
  formatTimeRange,
  observesDaylightSaving,
} from "../lib/timezones";

const starter = (slug: string) => STARTER_COUNTRIES.find((c) => c.slug === slug)!;

/** A complete, fake Singapore page. Test data only: never save these values. */
function completeSingapore(): Country {
  const sg = starter("singapore");
  return {
    ...sg,
    faq: [...sg.faq],
    paymentMethod: "by card in Singapore dollars",
    platform: "TEST PLATFORM",
    missedClassPolicy: "TEST POLICY.",
    testimonials: [{ name: "Test", city: "Test City", country: "Singapore", text: "Test text." }],
    published: true,
  };
}

type Expected = { days: string; morning: string; evening: string; eveningDays?: string };

/** Local days and start–end for the 07:00 IST class and the 19:00 IST class. */
function summary(zone: string, reference: Date) {
  const local = convertClassTimes(zone, reference, WEEKLY_SESSIONS, CLASS_TIMES);
  const pick = (istStart: string) => {
    const rows = local.filter((c) => c.ist.start === istStart);
    return {
      days: rows.map((c) => c.weekday.slice(0, 3)).join("/"),
      range: [...new Set(rows.map((c) => `${c.start}–${c.end}`))].join(","),
    };
  };
  return { morning: pick("07:00"), evening: pick("19:00") };
}

function expect(zone: string, reference: Date, e: Expected) {
  const s = summary(zone, reference);
  assert.equal(s.morning.days, e.days, `${zone} 07:00 IST days`);
  assert.equal(s.morning.range, e.morning, `${zone} 07:00 IST times`);
  assert.equal(s.evening.days, e.eveningDays ?? "Mon/Wed/Fri", `${zone} 19:00 IST days`);
  assert.equal(s.evening.range, e.evening, `${zone} 19:00 IST times`);
}

const tests: Record<string, () => void> = {
  "Singapore, any date": () => {
    for (const ref of [JANUARY_REFERENCE, JULY_REFERENCE]) {
      expect("Asia/Singapore", ref, { days: "Mon/Wed/Fri", morning: "09:30–10:30", evening: "21:30–22:30" });
    }
  },
  "Jakarta, any date": () => {
    for (const ref of [JANUARY_REFERENCE, JULY_REFERENCE]) {
      expect("Asia/Jakarta", ref, { days: "Mon/Wed/Fri", morning: "08:30–09:30", evening: "20:30–21:30" });
    }
  },
  "Ho Chi Minh City, any date": () => {
    for (const ref of [JANUARY_REFERENCE, JULY_REFERENCE]) {
      expect("Asia/Ho_Chi_Minh", ref, { days: "Mon/Wed/Fri", morning: "08:30–09:30", evening: "20:30–21:30" });
    }
  },
  "New York, January": () =>
    expect("America/New_York", JANUARY_REFERENCE, { days: "Sun/Tue/Thu", morning: "20:30–21:30", evening: "08:30–09:30" }),
  "New York, July": () =>
    expect("America/New_York", JULY_REFERENCE, { days: "Sun/Tue/Thu", morning: "21:30–22:30", evening: "09:30–10:30" }),
  "Los Angeles, January": () =>
    expect("America/Los_Angeles", JANUARY_REFERENCE, { days: "Sun/Tue/Thu", morning: "17:30–18:30", evening: "05:30–06:30" }),
  "Los Angeles, July": () =>
    expect("America/Los_Angeles", JULY_REFERENCE, { days: "Sun/Tue/Thu", morning: "18:30–19:30", evening: "06:30–07:30" }),
  "London, January": () =>
    expect("Europe/London", JANUARY_REFERENCE, { days: "Mon/Wed/Fri", morning: "01:30–02:30", evening: "13:30–14:30" }),
  "London, July": () =>
    expect("Europe/London", JULY_REFERENCE, { days: "Mon/Wed/Fri", morning: "02:30–03:30", evening: "14:30–15:30" }),
  "daylight saving is detected and shown as a second column": () => {
    assert.equal(observesDaylightSaving("America/New_York"), true);
    assert.equal(observesDaylightSaving("Europe/London"), true);
    assert.equal(observesDaylightSaving("Asia/Singapore"), false);
    assert.ok(countrySchedules(starter("usa")).every((s) => s.summer));
    assert.ok(countrySchedules(starter("singapore")).every((s) => !s.summer));
  },
  "a half-typed time zone is skipped, not a crash": () => {
    assert.deepEqual(countrySchedules({ ...emptyCountry(), timeZones: [{ zone: "Asia/Sing", label: "" }] }), []);
  },
  "starter prices are converted from the INR prices": () => {
    assert.deepEqual(starter("singapore").price, { group: 105, personalised: 140 });
    assert.deepEqual(starter("usa").price, { group: 81, personalised: 108 });
    assert.deepEqual(starter("uk").price, { group: 62, personalised: 82 });
    assert.deepEqual(starter("indonesia").price, { group: 1_490_000, personalised: 1_990_000 });
    assert.deepEqual(starter("vietnam").price, { group: 2_080_000, personalised: 2_770_000 });
    assert.equal(convertPrices(0, 1), null);
    assert.equal(formatPrice(105, "S$"), "S$105");
  },
  "the Singapore starter page is held back, naming what's missing": () => {
    const sg = starter("singapore");
    assert.equal(sg.published, false);
    // Zoom, Razorpay and the missed-class video were confirmed on 2026-11-30; only a real testimonial is left.
    assert.deepEqual(missingFields(sg), ["At least one testimonial with name, city, country and text"]);
    assert.equal(isPublishable({ ...sg, published: true }), false);
    const answers = faqFor(sg);
    assert.equal(answers[4].answer, "Online through Razorpay, in Singapore dollars.");
    assert.ok(sg.priceNote.includes("₹10,000 and ₹7,500 a month per student"));
    assert.equal(answers[5].answer, "Neha sends you a video of basic exercises to practise at home.");
    assert.ok(STARTER_COUNTRIES.every((c) => c.platform === "Zoom" && c.paymentMethod && c.missedClassPolicy));
  },
  "no live page means nothing is listed anywhere": () => {
    assert.equal(countryHreflang([]), undefined);
    assert.deepEqual(countrySitemapEntries([]), []);
    assert.deepEqual(countryLlmsLines([]), []);
    assert.deepEqual(homeFaq([]), HOME_FAQ);
  },
  "placeholder brackets are caught anywhere in a page": () => {
    const fake = completeSingapore();
    fake.faq[0] = { ...fake.faq[0], answer: "[missed-class policy]" };
    assert.ok(missingFields(fake).includes("Placeholder text [missed-class policy] in faq 1 › answer"), missingFields(fake).join(" / "));
    for (const text of ["S$[price] a month", "You join through [platform]"]) {
      assert.ok(missingFields({ ...completeSingapore(), intro: text }).some((m) => m.startsWith("Placeholder text [")), text);
    }
  },
  "a complete page goes live everywhere (test data only)": () => {
    const fake = completeSingapore();
    assert.deepEqual(missingFields(fake), []);
    assert.equal(isPublishable(fake), true);
    const url = "https://yogaforcure.in/online-yoga-classes/singapore";
    assert.deepEqual(countryHreflang([fake]), { "en-SG": url, "x-default": "https://yogaforcure.in/" });
    assert.equal(countrySitemapEntries([fake])[0].url, url);
    assert.ok(countryLlmsLines([fake]).some((l) => l.includes(url) && l.includes("S$105")));
    assert.equal(faqFor(fake)[4].answer, "By card in Singapore dollars.");
    const faq = homeFaq([fake]);
    const at = faq.findIndex((f) => f.question.startsWith("I'm joining from abroad"));
    assert.equal(faq[at - 1].question, "Which time zones can join?");
    assert.equal(faq[at].links?.[0].href, "/online-yoga-classes/singapore");
  },
  "a testimonial only counts with name, city and country; the sentence name is used in text": () => {
    const noPlace = { ...completeSingapore(), testimonials: [{ name: "Mei", city: "", country: "", text: "Lovely classes." }] };
    assert.ok(missingFields(noPlace).includes("At least one testimonial with name, city, country and text"));
    const uk = { ...completeSingapore(), slug: "uk", name: "United Kingdom", nameInSentence: "the UK", hreflang: "en-GB" };
    assert.ok(countryLlmsLines([uk]).some((l) => l.includes("Online yoga classes in the UK")));
    assert.ok(homeFaq([uk]).some((f) => f.answer.includes("Pages are ready for the UK")));
    assert.equal(starter("usa").nameInSentence, "the USA");
    assert.equal(starter("usa").timeZones.length, 2);
  },
  "stored data is read safely and keeps its defaults": () => {
    const sg = completeSingapore();
    assert.deepEqual(normalizeCountry(JSON.parse(JSON.stringify(sg))), sg);
    const old = normalizeCountry({ slug: "Peru", name: "Peru", price: { group: "x" }, faq: "nope" });
    assert.equal(old.slug, "peru");
    assert.equal(old.price, null);
    assert.deepEqual(old.faq, []);
    assert.ok(old.teacherBio.length > 0, "default bio filled in");
  },
  "bad addresses, zones, currencies and video links can't be saved": () => {
    const base = { ...emptyCountry(), name: "Test" };
    assert.ok(saveProblems({ ...base, slug: "New Zealand" }).some((p) => p.startsWith("Web address")));
    assert.ok(saveProblems({ ...base, slug: "nz", timeZones: [{ zone: "Mars/Base", label: "" }] }).some((p) => p.startsWith("Time zone")));
    assert.ok(saveProblems({ ...base, slug: "nz", currency: "XX" }).some((p) => p.startsWith("Currency")));
    const badVideo = { name: "a", city: "b", country: "c", text: "d", video: "javascript:alert(1)" };
    assert.ok(saveProblems({ ...base, slug: "nz", testimonials: [badVideo] }).some((p) => p.startsWith("Testimonial")));
    const nz = { ...base, slug: "new-zealand", hreflang: "en-NZ", currency: "NZD", timeZones: [{ zone: "Pacific/Auckland", label: "Auckland" }] };
    assert.deepEqual(saveProblems(nz), []);
  },
  "the homepage US line matches the approved wording": () => {
    assert.equal(
      usClassTimesText(),
      "USA, New York: 8:30–9:30 PM the evening before, and 8:30–9:30 AM. Los Angeles: 5:30–6:30 PM the evening before, and 5:30–6:30 AM. Both are one hour later from mid-March to early November.",
    );
    const answer = HOME_FAQ.find((f) => f.question === "Which time zones can join?")!.answer;
    assert.ok(answer.endsWith(usClassTimesText()));
    // Classes are Mon/Wed/Fri with two batches each, never "daily".
    assert.ok(answer.includes("Classes run on Monday, Wednesday and Friday. Each of those days has two batches, 7–8 AM and 7–8 PM IST, so you can join whichever suits you."));
    for (const item of HOME_FAQ) assert.ok(!/\bdaily batch|every day\b/i.test(item.answer), item.question);
  },
  "times are formatted for people": () => {
    assert.equal(formatTimeRange("09:30", "10:30"), "9:30–10:30 am");
    assert.equal(formatTimeRange("21:30", "22:30"), "9:30–10:30 pm");
    assert.equal(formatTimeRange("11:30", "12:30"), "11:30 am–12:30 pm");
    assert.equal(formatTimeRange("23:30", "00:30"), "11:30 pm–12:30 am");
    assert.equal(formatTimeRange("20:30", "21:30", { upper: true }), "8:30–9:30 PM");
  },
};

let failed = 0;
for (const [name, run] of Object.entries(tests)) {
  try {
    run();
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}\n     ${(error as Error).message}`);
  }
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
