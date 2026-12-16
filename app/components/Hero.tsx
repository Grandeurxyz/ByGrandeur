"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import MetalText from "./MetalText";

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
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    if (!name) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      // Pull the subtext up under the name
      name.style.marginBottom = `${-name.offsetHeight * OVERLAP}px`;
      // Shrink slightly as you scroll
      const p = clamp(window.scrollY / (window.innerHeight * SHRINK_OVER));
      name.style.transform = `scale(${1 - (1 - SHRUNK) * ease(p)})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = new ResizeObserver(schedule); // catches the name finishing loading
    ro.observe(name);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <section
      id="home"
      className="relative isolate flex w-full flex-col overflow-x-clip bg-black px-3 pb-2 pt-2 md:px-7 md:pb-4 md:pt-5"
    >
      {/* Name: pinned to the top while the home section is on screen, then scrolls away with it */}
      <div
        ref={nameRef}
        style={{ transformOrigin: "top left" }}
        className="sticky top-0 z-30 -mx-3 w-screen max-w-none shrink-0 self-start md:-ml-[2.5vw] md:-mt-[1.5vw] md:mx-0 md:w-[58vw] md:max-w-[1150px]"
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
        >
          <MetalText src="/bygrandeur.svg" label="ByGrandeur" className="w-full" />
        </motion.div>
      </div>

      {/* Subtext: big, sits under the name */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.5 }}
        className="relative z-10 break-words font-medium leading-[0.98] tracking-tight text-neutral-100 [font-size:min(12.5vw,10svh)] md:[font-size:min(9.5vw,13svh)]"
      >
        {INTRO}
      </motion.p>
    </section>
  );
}