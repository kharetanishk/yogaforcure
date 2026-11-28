import { CLASS_TIMES, SECTION_IDS, WEEKLY_SESSIONS } from "@/lib/site";

// Same list feeds the Course structured data (lib/schema.ts).
// One schedule for every screen size: stacked cards on phones, a table-style
// grid from the lg breakpoint. Column headings show only on large screens.
const times = CLASS_TIMES.map((t) => `${t.label} (IST)`);

export default function WeeklyLiveSessions() {
  return (
    <section
      id={SECTION_IDS.schedule}
      aria-labelledby="schedule-heading"
      className="relative w-full bg-[#1a3a1a] py-16 sm:py-20 md:py-24 lg:py-32 scroll-mt-24 sm:scroll-mt-28"
    >
      <div className="max-w-3xl lg:max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
        <header className="text-center mb-10 sm:mb-14 lg:mb-16">
          <h2
            id="schedule-heading"
            className="text-4xl sm:text-5xl md:text-6xl font-semibold text-[#faf8f5] mb-4"
          >
            Weekly Live Schedule
          </h2>
        </header>

        <div
          role="table"
          aria-label="Weekly live online yoga classes, times in IST"
          className="space-y-3 lg:space-y-0 lg:overflow-hidden lg:rounded-2xl xl:rounded-3xl lg:border lg:border-[#9caf88]/30 lg:shadow-xl"
        >
          <div role="rowgroup" className="hidden lg:block">
            <div
              role="row"
              className="grid grid-cols-[1fr_1.2fr_1.6fr] bg-[#2d5a2d]/90 text-[#faf8f5] text-base xl:text-lg font-semibold uppercase tracking-wider"
            >
              <span role="columnheader" className="px-6 xl:px-8 py-5 xl:py-6">Day</span>
              <span role="columnheader" className="px-6 xl:px-8 py-5 xl:py-6">Time</span>
              <span role="columnheader" className="px-6 xl:px-8 py-5 xl:py-6">What we do</span>
            </div>
          </div>
          <div role="rowgroup" className="space-y-3 lg:space-y-0">
            {WEEKLY_SESSIONS.map((session, index) => (
              <div
                key={session.day}
                role="row"
                className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-md border border-[#ede8e0]/80 bg-[#faf8f5]
                  lg:grid-cols-[1fr_1.2fr_1.6fr] lg:gap-0 lg:rounded-none lg:p-0 lg:shadow-none lg:border-0 lg:border-t lg:border-[#ede8e0] ${
                    index % 2 === 1 ? "lg:bg-[#f5f1eb]" : ""
                  }`}
              >
                <span
                  role="cell"
                  className="text-base sm:text-lg font-semibold text-[#1a3a1a] lg:px-6 xl:px-8 lg:py-5 xl:py-6 lg:text-lg xl:text-xl lg:font-medium"
                >
                  {session.day}
                </span>
                <span
                  role="cell"
                  className="flex flex-col text-right text-sm sm:text-base text-[#3f5f33] font-medium lg:text-left lg:gap-1 lg:px-6 xl:px-8 lg:py-5 xl:py-6 lg:text-lg xl:text-xl lg:font-normal lg:text-[#2d2d2d]"
                >
                  {times.map((time) => (
                    <span key={time}>{time}</span>
                  ))}
                </span>
                <span
                  role="cell"
                  className="col-span-2 text-sm sm:text-base text-[#2d2d2d] lg:col-span-1 lg:px-6 xl:px-8 lg:py-5 xl:py-6 lg:text-lg xl:text-xl"
                >
                  {session.focus}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
