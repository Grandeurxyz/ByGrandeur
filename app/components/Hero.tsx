"use client";
import Recorder from "./Recorder";
import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { motion, MotionConfig } from "framer-motion";
import LogoReveal from "./LogoReveal";
import Showcase, { type ShowcaseItem } from "./Showcase";

const EASE = [0.22, 1, 0.36, 1] as const;
const INTRO = "An independent creative studio making things at the intersection of art, design and code.";

/* ---------- Tuning knobs ---------- */
const SHRUNK = 0.6; // size of the name once you have scrolled (1 = unchanged)
const SHRINK_OVER = 0.3; // screen heights of scrolling it takes to shrink
/* ---------------------------------- */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function Hero({ items }: { items: ShowcaseItem[] }) {
  preload("/bygrandeur.svg", { as: "image" });
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    if (!name) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const p = clamp(window.scrollY / (window.innerHeight * SHRINK_OVER));
      name.style.transform = `scale(${1 - (1 - SHRUNK) * ease(p)})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Recorder />
      <section
        id="home"
        className="relative isolate flex h-[100svh] min-h-[36rem] w-full flex-col justify-between gap-5 overflow-x-clip bg-black px-4 pb-24 pt-4 md:gap-6 md:px-10 md:pt-6"
      >
        {/* Logo size: change w-[70vw] (mobile) and md:w-[34vw] (desktop) */}
        <div
          ref={nameRef}
          style={{ transformOrigin: "top left" }}
          className="sticky top-4 z-30 w-[70vw] shrink-0 self-start md:w-[34vw] md:max-w-[560px]"
        >
          <LogoReveal />
        </div>

        <Showcase items={items} />

        <p className="relative z-10 max-w-3xl break-words text-2xl font-medium leading-snug tracking-tight text-neutral-100 md:text-3xl lg:text-4xl">
          {INTRO.split(" ").map((word, i) => (
            <span key={i}>
              <motion.span
                className="inline-block"
                initial={{ opacity: 0, y: "0.25em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.9 + i * 0.05 }}
              >
                {word}
              </motion.span>{" "}
            </span>
          ))}
        </p>
      </section>
    </MotionConfig>
  );
}