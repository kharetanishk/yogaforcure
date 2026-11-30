"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SECTION_IDS } from "@/lib/site";
import { Heart } from "lucide-react";

type Testimonial = {
  name: string;
  role: string;
  /** Optional: shown as "Name, City, Country" when filled. Neha will supply them. */
  city?: string;
  country?: string;
  text: string;
  avatar: string;
  timeAgo: string;
  likes: number;
};

const testimonials: Testimonial[] = [
  {
    name: "Manasa Hemanth",
    role: "Product Lead",
    city: "",
    country: "",
    text: "The sessions feel thoughtfully structured and genuinely calming. It's become the most reliable part of my week.",
    avatar: "MH",
    timeAgo: "2 weeks ago",
    likes: 24,
  },
  {
    name: "Chaya Malakar",
    role: "Student",
    city: "",
    country: "",
    text: "Clear guidance, consistent progress, and a calmer mind. The experience feels premium without being intimidating.",
    avatar: "CM",
    timeAgo: "1 month ago",
    likes: 18,
  },
  {
    name: "Megha Goutham",
    role: "Operations Manager",
    city: "",
    country: "",
    text: "It's the right balance of gentle and effective. I'm stronger, more mobile, and far less stressed day to day.",
    avatar: "MG",
    timeAgo: "3 weeks ago",
    likes: 31,
  },
  {
    name: "Aarav Mehta",
    role: "Engineering Manager",
    city: "",
    country: "",
    text: "The pacing is excellent—calm, confident, and steady. It's helped me build a practice I can actually maintain.",
    avatar: "AM",
    timeAgo: "1 week ago",
    likes: 12,
  },
  {
    name: "Priya Sharma",
    role: "HR / People Ops",
    city: "",
    country: "",
    text: "Our team sessions feel grounded and energizing. People show up, stay consistent, and feel better afterward.",
    avatar: "PS",
    timeAgo: "2 months ago",
    likes: 27,
  },
  {
    name: "Daniel Kim",
    role: "Consultant",
    city: "",
    country: "",
    text: "Small improvements compounded quickly. The guidance is precise, and the overall vibe is incredibly reassuring.",
    avatar: "DK",
    timeAgo: "3 weeks ago",
    likes: 15,
  },
];

/** YouTube dark-theme comment card: avatar, name + time, body, like (red heart) + reply */
function TestimonialCard({
  t,
  copy = false,
}: {
  t: Testimonial;
  /** A looping copy: hidden from screen readers. */
  copy?: boolean;
}) {
  return (
    <motion.div
      aria-hidden={copy || undefined}
      whileHover={{ backgroundColor: "rgba(39, 39, 39, 0.95)" }}
      transition={{ type: "tween", duration: 0.2 }}
      className="w-[320px] sm:w-[380px] shrink-0 rounded-xl bg-[#272727] px-4 py-3 sm:px-5 sm:py-4"
    >
      <div className="flex gap-3 sm:gap-4">
        {/* Avatar — YouTube style */}
        <div
          className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full bg-[#3f3f3f] flex items-center justify-center text-[#e0e0e0] text-xs sm:text-sm font-medium"
          aria-hidden
        >
          {t.avatar}
        </div>
        <div className="min-w-0 flex-1">
          {/* Header: name + time ago (exactly like YouTube) */}
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-[13px] sm:text-sm font-medium text-white">
              {[t.name, t.city, t.country].filter(Boolean).join(", ")}
            </span>
            <span className="text-[12px] sm:text-xs text-[#909090]">
              {t.timeAgo}
            </span>
          </div>
          {/* Comment body */}
          <p className="mt-1 text-[13px] sm:text-sm leading-[1.5] text-[#aaaaaa]">
            {t.text}
          </p>
          {/* Action row: like (red heart) + reply — YouTube style */}
          <div className="mt-2 flex items-center gap-4">
            <button
              type="button"
              className="flex items-center gap-1.5 text-[#909090] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3ea6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] rounded"
              aria-label={`${t.likes} likes`}
            >
              <Heart
                className="h-4 w-4 sm:h-[18px] sm:w-[18px] fill-[#ff0000] text-[#ff0000]"
                strokeWidth={2}
                aria-hidden
              />
              <span className="text-[12px] sm:text-xs font-medium">
                {t.likes}
              </span>
            </button>
            <button
              type="button"
              className="text-[12px] sm:text-xs font-medium text-[#909090] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3ea6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] rounded"
              aria-label="Reply"
            >
              Reply
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const subscribeNever = () => () => {};

// Each review is in the page HTML exactly once: the first three in the top
// row, the rest in the bottom row. The copies that make the rows loop are
// added in the browser only and hidden from screen readers.
const ROWS = [testimonials.slice(0, 3), testimonials.slice(3)];

// Copies per row so one half of the moving track is wider than the screen.
const LOOP_COPIES = 4;

function MarqueeRow({
  items,
  direction,
  animate,
}: {
  items: (typeof testimonials)[number][];
  direction: "left" | "right";
  animate: boolean;
}) {
  return (
    <div className="relative overflow-hidden">
      <div
        className={`flex w-max gap-5 sm:gap-6 ${animate ? `testimonial-marquee-${direction}` : ""}`}
      >
        {items.map((t) => (
          <TestimonialCard key={`${t.name}-${t.role}`} t={t} />
        ))}
        {animate &&
          Array.from({ length: LOOP_COPIES - 1 }, (_, copy) =>
            items.map((t) => (
              <TestimonialCard key={`${t.name}-${t.role}-copy-${copy}`} t={t} copy />
            )),
          )}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const prefersReducedMotion = useReducedMotion();
  // false in the server HTML, true once the page runs in the browser.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const animate = mounted && !prefersReducedMotion;

  return (
    <section
      id={SECTION_IDS.reviews}
      className="relative py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f] overflow-hidden scroll-mt-24"
    >
      <div className="relative max-w-7xl mx-auto">
        {/* Section header — dark theme */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12 lg:mb-16"
        >
          <p className="text-xs tracking-[0.2em] uppercase text-[#909090]">
            Testimonials
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
            What our community says
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#aaaaaa] max-w-2xl mx-auto">
            Real experiences from people who found their practice here.
          </p>
        </motion.div>

        {/* Marquee rows — YouTube comment cards */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.7 }}
          className="space-y-6"
        >
          <MarqueeRow items={ROWS[0]} direction="left" animate={animate} />
          <MarqueeRow items={ROWS[1]} direction="right" animate={animate} />
        </motion.div>
      </div>
    </section>
  );
}
