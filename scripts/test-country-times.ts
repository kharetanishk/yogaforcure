/** Checks the time zone helper against the IST schedule. Run: npx tsx scripts/test-country-times.ts */
import assert from "node:assert/strict";
import { CLASS_TIMES, WEEKLY_SESSIONS } from "../lib/site";
import {
  JANUARY_REFERENCE,
  JULY_REFERENCE,
  convertClassTimes,
  formatTimeRange,
  observesDaylightSaving,
} from "../lib/timezones";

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
  "daylight saving is detected": () => {
    assert.equal(observesDaylightSaving("America/New_York"), true);
    assert.equal(observesDaylightSaving("Europe/London"), true);
    assert.equal(observesDaylightSaving("Asia/Singapore"), false);
    assert.equal(observesDaylightSaving("Asia/Jakarta"), false);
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
