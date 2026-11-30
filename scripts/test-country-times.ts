/** Checks the time zone helper against the IST schedule. Run: npx tsx scripts/test-country-times.ts */
import assert from "node:assert/strict";
import { CLASS_TIMES, HOME_FAQ, WEEKLY_SESSIONS, usClassTimesText } from "../lib/site";
import {
  COUNTRIES,
  type Country,
  faqFor,
  formatPrice,
  isPublishable,
  localPrices,
  missingFields,
  publishableCountries,
} from "../lib/countries";
import { countryHreflang, countryLlmsLines, countrySitemapEntries } from "../lib/countryPages";
import {
  JANUARY_REFERENCE,
  JULY_REFERENCE,
  convertClassTimes,
  formatTimeRange,
  observesDaylightSaving,
} from "../lib/timezones";

/** A complete, fake Singapore entry. Test data only: never copy these values into lib/countries.ts. */
function completeSingapore(): Country {
  const sg = COUNTRIES.find((c) => c.slug === "singapore")!;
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

type Expected ={ days: string; morning: string; evening: string; eveningDays?: string };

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
  "daylight saving is detected": () => {
    assert.equal(observesDaylightSaving("America/New_York"), true);
    assert.equal(observesDaylightSaving("Europe/London"), true);
    assert.equal(observesDaylightSaving("Asia/Singapore"), false);
    assert.equal(observesDaylightSaving("Asia/Jakarta"), false);
  },
  "prices are converted from the INR prices": () => {
    assert.deepEqual(localPrices("SGD"), { group: 105, personalised: 140 });
    assert.deepEqual(localPrices("USD"), { group: 81, personalised: 108 });
    assert.deepEqual(localPrices("GBP"), { group: 62, personalised: 82 });
    assert.deepEqual(localPrices("IDR"), { group: 1_490_000, personalised: 1_990_000 });
    assert.deepEqual(localPrices("VND"), { group: 2_080_000, personalised: 2_770_000 });
    assert.equal(formatPrice(105, "SGD"), "S$105");
  },
  "the committed Singapore entry is held back, naming what's missing": () => {
    const sg = COUNTRIES.find((c) => c.slug === "singapore")!;
    assert.equal(isPublishable(sg), false);
    const missing = missingFields(sg);
    for (const field of ["paymentMethod", "platform", "missedClassPolicy", "testimonials (at least one)"]) {
      assert.ok(missing.includes(field), `expected ${field} in ${missing.join(", ")}`);
    }
    assert.ok(missing.some((m) => m.includes("What if I miss a class?")));
    assert.ok(!missing.some((m) => m.startsWith("quickAnswer")), "quick answer is 40 to 60 words");
  },
  "no committed entry is live, so no country page leaks out": () => {
    assert.deepEqual(publishableCountries(), []);
    assert.equal(countryHreflang(), undefined);
    assert.deepEqual(countrySitemapEntries(), []);
    assert.deepEqual(countryLlmsLines(), []);
  },
  "published: true with gaps stops the build and names the fields": () => {
    const sg = COUNTRIES.find((c) => c.slug === "singapore")!;
    assert.throws(() => publishableCountries([{ ...sg, published: true }]), /singapore: .*platform/);
  },
  "placeholder brackets are caught anywhere in an entry": () => {
    const fake = completeSingapore();
    fake.faq[0] = { ...fake.faq[0], answer: "[missed-class policy]" };
    assert.ok(missingFields(fake).some((m) => m.startsWith("faq[0].answer")));
  },
  "a complete entry goes live everywhere (test data only)": () => {
    const fake = completeSingapore();
    assert.deepEqual(missingFields(fake), []);
    const live = publishableCountries([fake]);
    assert.equal(live.length, 1);
    const url = "https://yogaforcure.in/online-yoga-classes/singapore";
    assert.deepEqual(countryHreflang(live), { "en-SG": url, "x-default": "https://yogaforcure.in/" });
    assert.equal(countrySitemapEntries(live)[0].url, url);
    assert.ok(countryLlmsLines(live).some((l) => l.includes(url) && l.includes("S$105")));
    assert.equal(faqFor(fake)[4].answer, "By card in Singapore dollars.");
  },
  "the homepage US line matches the approved wording": () => {
    assert.equal(
      usClassTimesText(),
      "USA, New York: 8:30–9:30 PM the evening before, and 8:30–9:30 AM. Los Angeles: 5:30–6:30 PM the evening before, and 5:30–6:30 AM. Both are one hour later from mid-March to early November.",
    );
    const answer = HOME_FAQ.find((f) => f.question === "Which time zones can join?")!.answer;
    assert.ok(answer.endsWith(usClassTimesText()));
    assert.ok(!HOME_FAQ.some((f) => f.question.startsWith("I'm joining from abroad")), "hidden while no page is live");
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
