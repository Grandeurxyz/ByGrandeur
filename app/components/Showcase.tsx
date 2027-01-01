"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type ShowcaseItem = { src: string; label: string; href: string };

const HOLD = 4000; // milliseconds each picture stays on screen
const DARKEN = "bg-black/45"; // raise or lower to darken or brighten the pictures

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Showcase({ items }: { items: ShowcaseItem[] }) {
  const reduce = useReducedMotion();
  const [order, setOrder] = useState<ShowcaseItem[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => setOrder(shuffle(items)), [items]);

  useEffect(() => {
    if (reduce || order.length < 2) return;
    // Load the next picture early so the fade is clean
    new Image().src = order[(index + 1) % order.length].src;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % order.length), HOLD);
    return () => window.clearTimeout(t);
  }, [index, order, reduce]);

  const item = order[index % (order.length || 1)];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-black">
      <AnimatePresence initial={false}>
        {item && (
          <motion.img
            key={item.src}
            src={item.src}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </AnimatePresence>
      {/* Keeps the name and description readable */}
      <div className={`absolute inset-0 ${DARKEN}`} />
      {/* Vignette: change h-[35%] and h-[45%] for its reach, from-black/90 for its strength */}
      <div className="absolute inset-x-0 top-0 h-[35%] bg-gradient-to-b from-black/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black via-black/60 to-transparent" />
    </div>
  );
}