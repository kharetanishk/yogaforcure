// Converts the IST class schedule into any IANA time zone with
// Intl.DateTimeFormat. Pure functions with no imports from lib/site.ts,
// so lib/site.ts can use them too. Checked by scripts/test-country-times.ts.

import type { ClassTime, Weekday } from "@/lib/site";

const IST_OFFSET_MINUTES = 5 * 60 + 30;

/** Sunday first, matching Date.getUTCDay(). */
const WEEKDAYS: Weekday[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** A mid-winter date: standard time in the northern hemisphere. */
export const JANUARY_REFERENCE = new Date(Date.UTC(2026, 0, 15));
/** A mid-summer date: daylight saving (summer) time in the northern hemisphere. */
export const JULY_REFERENCE = new Date(Date.UTC(2026, 6, 15));

export type ScheduleSession = { day: Weekday; focus: string };

export type LocalClass = {
  /** The class as it runs in India. */
  istDay: Weekday;
  ist: ClassTime;
  focus: string;
  /** The same class in the chosen time zone. The day can differ from istDay. */
  weekday: Weekday;
  /** 24-hour local times, e.g. "09:30". */
  start: string;
  end: string;
};

/** The UTC instant of `hh:mm` IST on `weekday`, in the week that starts on the Sunday on or before `reference`. */
function istInstant(reference: Date, weekday: Weekday, hhmm: string): Date {
  const [hours, minutes] = hhmm.split(":").map(Number);
  const sunday = Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate() - reference.getUTCDay());
  const day = sunday + WEEKDAYS.indexOf(weekday) * 86_400_000;
  return new Date(day + (hours * 60 + minutes - IST_OFFSET_MINUTES) * 60_000);
}

function localParts(instant: Date, timeZone: string): { weekday: Weekday; time: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: get("weekday") as Weekday, time: `${get("hour")}:${get("minute")}` };
}

/**
 * Every class in the week (each session at each time), converted to `timeZone`
 * on the week of `reference`. Pass JANUARY_REFERENCE and JULY_REFERENCE to get
 * winter and summer times for zones that change their clocks.
 */
export function convertClassTimes(
  timeZone: string,
  reference: Date,
  sessions: readonly ScheduleSession[],
  times: readonly ClassTime[],
): LocalClass[] {
  return sessions.flatMap((session) =>
    times.map((time) => {
      const start = localParts(istInstant(reference, session.day, time.start), timeZone);
      const end = localParts(istInstant(reference, session.day, time.end), timeZone);
      return {
        istDay: session.day,
        ist: time,
        focus: session.focus,
        weekday: start.weekday,
        start: start.time,
        end: end.time,
      };
    }),
  );
}

/** True when `timeZone` is on a different UTC offset in January and July. */
export function observesDaylightSaving(timeZone: string): boolean {
  const offset = (date: Date) =>
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value;
  return offset(JANUARY_REFERENCE) !== offset(JULY_REFERENCE);
}

/** "09:30" → { text: "9:30", period: "am" } */
function twelveHour(hhmm: string): { text: string; period: "am" | "pm" } {
  const [h, m] = hhmm.split(":").map(Number);
  return { text: `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")}`, period: h < 12 ? "am" : "pm" };
}

/**
 * "9:30–10:30 am", or "11:30 pm–12:30 am" when the class crosses noon or midnight.
 * `upper` gives "AM"/"PM", the style of the homepage FAQ.
 */
export function formatTimeRange(start: string, end: string, { upper = false } = {}): string {
  const a = twelveHour(start);
  const b = twelveHour(end);
  const p = (period: string) => (upper ? period.toUpperCase() : period);
  return a.period === b.period
    ? `${a.text}–${b.text} ${p(b.period)}`
    : `${a.text} ${p(a.period)}–${b.text} ${p(b.period)}`;
}

/** -1 when the local class falls on the day before the IST class, +1 the day after, else 0. */
export function dayShift(c: LocalClass): -1 | 0 | 1 {
  const diff = (WEEKDAYS.indexOf(c.weekday) - WEEKDAYS.indexOf(c.istDay) + 7) % 7;
  return diff === 0 ? 0 : diff === 1 ? 1 : -1;
}

/** Every IANA time zone this runtime knows, for the admin dropdown. */
export function listTimeZones(): string[] {
  return (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
}
