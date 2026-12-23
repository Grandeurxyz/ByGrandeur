"use client";
import Recorder from "./Recorder";
import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { motion, MotionConfig } from "framer-motion";
import LogoReveal from "./LogoReveal";

const EASE = [0.22, 1, 0.36, 1] as const;
const INTRO = "An independent creative studio making things at the intersection of art, design and code.";

/* ---------- Tuning knobs ---------- */
const OVERLAP = 0.1; // how far the name sits over the subtext on first load
const SHRUNK = 0.6; // size of the name once you have scrolled (1 = unchanged)
const SHRINK_OVER = 0.3; // screen heights of scrolling it takes to shrink
/* ---------------------------------- */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function Hero() {
  preload("/bygrandeur.svg", { as: "image" });
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    if (!name) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      name.style.marginBottom = `${-name.offsetHeight * OVERLAP}px`;
      const p = clamp(window.scrollY / (window.innerHeight * SHRINK_OVER));
      name.style.transform = `scale(${1 - (1 - SHRUNK) * ease(p)})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(name);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Recorder />
      <section
        id="home"
        className="relative isolate flex w-full flex-col overflow-x-clip bg-black px-3 pb-2 pt-2 md:px-7 md:pb-4 md:pt-5"
      >
        <div
          ref={nameRef}
          style={{ transformOrigin: "top left" }}
          className="sticky top-0 z-30 -mx-3 w-screen max-w-none shrink-0 self-start md:-ml-[2.5vw] md:-mt-[1.5vw] md:mx-0 md:w-[58vw] md:max-w-[1150px]"
        >
          <LogoReveal />
        </div>

        <p className="relative z-10 break-words font-medium leading-[0.98] tracking-tight text-neutral-100 [font-size:min(12.5vw,10svh)] md:[font-size:min(9.5vw,13svh)]">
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