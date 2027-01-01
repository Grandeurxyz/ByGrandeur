"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const TITLE = "INFO";
const YEAR = new Date().getFullYear();

const INTRO =
  "ByGrandeur is built around the simple joy of making things. A space to explore ideas, experiment across mediums and bring interesting things to life.";

const OPEN = "Open to collaborations, commissions and good ideas.";

const FOCUS = ["Visual & Graphic Design", "Art & Illustration", "3D", "Code & Digital Interactions"];

const EMAIL = "0badofinadedapo123@gmail.com";

/** Same large text size as the project titles on the Work page */
const LARGE = "text-2xl tracking-tight md:text-3xl lg:text-4xl";
const ROW = "grid gap-5 py-10 md:grid-cols-[1fr_2fr] md:gap-10 md:py-14";

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 1, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">{children}</p>;
}

/** Solid single-colour line, same as the Work page */
function Line() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: false, amount: 1 }}
      transition={{ duration: 1.2, ease: EASE }}
      style={{ transformOrigin: "left" }}
      className="h-px w-full bg-neutral-800"
    />
  );
}

export default function Info() {
  const reduce = useReducedMotion();
  const letter = {
    hidden: reduce ? {} : { y: "110%", opacity: 0 },
    show: { y: "0%", opacity: 1 },
  };

  return (
    <section id="info" className="relative z-10 bg-black px-4 pb-10 pt-24 md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1400px]">
        <motion.h2
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 0.5 }}
          transition={{ staggerChildren: 0.07 }}
          aria-label={TITLE}
          className="flex overflow-hidden text-6xl font-semibold leading-none tracking-tighter text-neutral-100 md:text-8xl"
        >
          {TITLE.split("").map((ch, i) => (
            <motion.span key={i} aria-hidden="true" variants={letter}
              transition={{ duration: 1, ease: EASE }} className="inline-block">
              {ch}
            </motion.span>
          ))}
          <motion.span aria-hidden="true" variants={letter}
            transition={{ duration: 1, ease: EASE }}
            className="ml-[0.08em] inline-block text-neutral-600">
            ///
          </motion.span>
        </motion.h2>

        <div className="mt-12 md:mt-16">
          <Line />
          <div className={ROW}>
            <Reveal>
              <Label>About</Label>
            </Reveal>
            <Reveal delay={0.1} className="max-w-2xl space-y-5">
              <p className={`${LARGE} leading-snug text-neutral-100`}>{INTRO}</p>
              <p className="text-sm leading-relaxed text-neutral-400 md:text-base">{OPEN}</p>
            </Reveal>
          </div>

          <Line />
          <div className={ROW}>
            <Reveal>
              <Label>Focus</Label>
            </Reveal>
            <ul className="max-w-2xl">
              {FOCUS.map((s, i) => (
                <li key={s} className="border-b border-neutral-800 last:border-b-0">
                  <Reveal delay={i * 0.08}>
                    <motion.div
                      whileHover={reduce ? undefined : { x: 10 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className={`${LARGE} flex items-baseline gap-5 py-4 text-neutral-100`}
                    >
                      <span className="w-8 shrink-0 text-xs tracking-[0.3em] text-neutral-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{s}</span>
                    </motion.div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          <Line />
          <div className={ROW}>
            <Reveal>
              <Label>Contact</Label>
            </Reveal>
            <Reveal delay={0.1} className="max-w-2xl">
              <a href={`mailto:${EMAIL}`} className={`${LARGE} group inline-block text-neutral-100`}>
                <span className="break-all">{EMAIL}</span>
                {/* Always underlined on mobile (no hover there); draws in on hover on desktop */}
                <span className="mt-2 block h-px origin-left bg-neutral-200 transition-transform duration-700 ease-out md:scale-x-0 md:group-hover:scale-x-100 md:group-focus-visible:scale-x-100" />
              </a>
            </Reveal>
          </div>
        </div>

        <div className="mt-16 flex items-center justify-between pb-28 text-xs text-neutral-500 md:mt-24">
          <span>© {YEAR} ByGrandeur</span>
          <span>Independent studio</span>
        </div>
      </div>
    </section>
  );
}