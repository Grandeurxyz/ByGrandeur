"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import type { Project } from "../lib/work";

const EASE = [0.22, 1, 0.36, 1] as const;

/** How much scrolling each project gets. Lower = changes faster. */
const SCROLL_PER_PROJECT = 80; // in svh (screen heights)

const CARD_RATIO = "aspect-[4/3] md:aspect-[16/9]";
const CARD_RADIUS = "rounded-[10px]";

/** Pill shown in the middle of the desktop cover on hover */
const PILL =
  "pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/80 px-6 py-3 text-sm text-neutral-100 transition-opacity duration-300";

function Lock({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export default function Work({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 0 when the pinned view starts, 1 when it ends
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.floor(v * projects.length);
    setActive(Math.max(0, Math.min(projects.length - 1, next)));
  });

  const flash = (slug: string) => {
    setNotice(slug);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 2200);
  };

  const p = projects[active] ?? projects[0];
  const total = String(projects.length).padStart(2, "0");

  // One picture per project, stacked on top of each other. Only the active one is visible.
  const covers = projects.map((item, i) => {
    const desktopSrc = item.coverDesktop ?? item.cover;

    return (
      <div
        key={item.slug}
        aria-hidden={i !== active}
        style={{ zIndex: i }}
        className={`absolute inset-0 bg-neutral-900 transition-all duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          i > active
            ? "-translate-y-full" // waiting above
            : i === active
              ? "translate-y-0 scale-100 brightness-100" // on show
              : "translate-y-[6%] scale-90 brightness-[0.35]" // sinks back
        }`}
      >
        {desktopSrc ? (
          <img
            src={desktopSrc}
            alt={item.title}
            loading="lazy"
            draggable={false}
            className={`h-full w-full object-cover ${item.ready ? "" : "brightness-50"}`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-neutral-800 to-neutral-950" />
        )}
      </div>
    );
  });

  const frame = `group absolute inset-0 z-40 block w-full ${CARD_RADIUS}`;

  return (
    <section className="relative min-h-screen bg-black px-4 pt-24 md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1400px]">
        <motion.h1
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.07 }}
          aria-label="WORK"
          className="flex overflow-hidden text-6xl font-semibold leading-none tracking-tighter text-neutral-100 md:text-8xl"
        >
          {"WORK".split("").map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              variants={{
                hidden: reduce ? {} : { y: "110%", opacity: 0 },
                show: { y: "0%", opacity: 1 },
              }}
              transition={{ duration: 1, ease: EASE }}
              className="inline-block"
            >
              {ch}
            </motion.span>
          ))}
        </motion.h1>
        <div className="mt-6 flex justify-between text-xs uppercase tracking-[0.3em] text-neutral-500">
          <span>Selected projects</span>
          <span>{total}</span>
        </div>
        <div className="mt-4 h-px w-full bg-neutral-800" />

        {/* Mobile: your original cards */}
        <div className="mt-16 space-y-14 pb-40 md:hidden">
          {projects.map((p, i) => {
            const mobileSrc = p.coverMobile ?? p.cover;

            const card = (
              <>
                <div className={`relative w-full overflow-hidden rounded-[4px] bg-neutral-900 ${CARD_RATIO}`}>
                  {mobileSrc || p.coverDesktop ? (
                    <img
                      src={mobileSrc ?? p.coverDesktop}
                      alt={p.title}
                      loading={i === 0 ? "eager" : "lazy"}
                      draggable={false}
                      className={`h-full w-full object-cover transition-all duration-1000 ease-out group-hover:scale-[1.03] ${
                        p.ready ? "" : "brightness-50"
                      }`}
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-neutral-800 to-neutral-950" />
                  )}

                  {!p.ready && (
                    <>
                      <div className="pointer-events-none absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-neutral-200">
                        <Lock className="h-5 w-5" />
                      </div>

                      <AnimatePresence>
                        {notice === p.slug && (
                          <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.4, ease: EASE }}
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                          >
                            <div className="flex items-center gap-3 rounded-full bg-black px-6 py-3 text-sm tracking-tight text-neutral-100">
                              <Lock className="h-4 w-4" />
                              Case study not ready
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </div>

                <div className="mt-5 flex items-start justify-between gap-6">
                  <div>
                    <h2 className="text-3xl font-medium tracking-tight text-neutral-100">{p.title}</h2>
                    <p className="mt-2 text-sm tracking-tight text-neutral-500">
                      {[p.category, p.year].filter(Boolean).join("  ·  ")}
                    </p>
                  </div>
                  <span className="pt-1 text-xs tracking-[0.3em] text-neutral-600">
                    {String(i + 1).padStart(2, "0")} / {total}
                  </span>
                </div>
              </>
            );

            return (
              <motion.article
                key={p.slug}
                initial={reduce ? false : { opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 1.1, ease: EASE }}
              >
                {p.ready ? (
                  <Link href={`/work/${p.slug}`} className="group block cursor-pointer">
                    {card}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => flash(p.slug)}
                    aria-label={`${p.title}: case study not ready`}
                    className="group block w-full cursor-not-allowed text-left"
                  >
                    {card}
                  </button>
                )}
              </motion.article>
            );
          })}
        </div>

        {/* Desktop: one pinned view that changes on scroll */}
        {p && (
          <div ref={track} className="hidden md:block" style={{ height: `${100 + (projects.length - 1) * SCROLL_PER_PROJECT}svh` }}>
            {/* This stays pinned to the screen while you scroll through the track */}
            <div className="sticky top-0 grid h-[100svh] grid-cols-[minmax(0,1fr)_minmax(0,2fr)] content-center items-start gap-10">
              <div className={`relative order-2 w-full ${CARD_RATIO}`}>
                {/* Each new card slides down from the top, over the one before */}
                <div className={`absolute inset-0 isolate overflow-hidden ${CARD_RADIUS}`}>
                  {covers}
                </div>
                {p.ready ? (
                  <Link href={`/work/${p.slug}`} aria-label={p.title} className={frame}>
                    <span className={`${PILL} opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                      Read case study
                    </span>
                  </Link>
                ) : (
                  <button type="button" onClick={() => flash(p.slug)}
                    aria-label={`${p.title}: case study not ready`}
                    className={`${frame} cursor-not-allowed`}>
                    <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-neutral-200">
                      <Lock className="h-5 w-5" />
                    </span>
                    <span
                      className={`${PILL} group-hover:opacity-100 group-focus-visible:opacity-100 ${
                        notice === p.slug ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <Lock className="h-4 w-4" />
                      Case study not ready
                    </span>
                  </button>
                )}
              </div>

              {/* Fixed height so the layout doesn't jump between short and long text */}
              <div className="order-1 h-72">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={p.slug}
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <h2 className="text-3xl font-medium leading-none tracking-tight text-neutral-100 lg:text-4xl">
                      {p.title}
                    </h2>
                    <p className="mt-3 text-sm text-neutral-500">
                      {[p.category, p.year].filter(Boolean).join("  ·  ")}
                    </p>
                    <p className="mt-4 line-clamp-3 max-w-md text-sm leading-relaxed text-neutral-400 md:text-base">
                      {p.description}
                    </p>
                    <p className="mt-6 text-xs tracking-[0.3em] text-neutral-600">
                      {String(active + 1).padStart(2, "0")} / {total}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}