"use client";

import { useEffect, useRef, useState } from "react";
import MetalText from "./MetalText";

const WRITE_MS = 1800;

export default function LogoReveal() {
  const metalRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const box = metalRef.current;
    if (!box) return;
    let settle: ReturnType<typeof setTimeout> | undefined;

    // If the 3D never appears, fall back to the flat logo
    const giveUp = setTimeout(() => setState("failed"), 6000);

    // Wait for the 3D canvas, then give it a moment to draw
    const check = () => {
      if (settle || !box.querySelector("canvas")) return;
      clearTimeout(giveUp);
      settle = setTimeout(() => setState("ready"), 500);
    };
    const observer = new MutationObserver(check);
    observer.observe(box, { childList: true, subtree: true });
    check();

    return () => {
      clearTimeout(giveUp);
      clearTimeout(settle);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="grid w-full">
      <style>{`
        @keyframes write-in { from { mask-position: 100% 0; } to { mask-position: 0 0; } }
        .write-in {
          mask-image: linear-gradient(90deg, #000 45%, transparent 55%);
          mask-size: 250% 100%;
          mask-repeat: no-repeat;
          animation: write-in ${WRITE_MS}ms cubic-bezier(.45,.05,.35,1) both;
        }
        @media (prefers-reduced-motion: reduce) { .write-in { animation: none; mask-image: none; } }
      `}</style>

      <div
        ref={metalRef}
        className={`[grid-area:1/1] ${state === "ready" ? "write-in" : "opacity-0"}`}
      >
        <MetalText src="/bygrandeur.svg" label="ByGrandeur" className="w-full" />
      </div>

      {state === "failed" && (
        <img
          src="/bygrandeur.svg"
          alt="ByGrandeur"
          className="write-in w-full self-center [grid-area:1/1] [filter:brightness(0)_invert(0.78)]"
        />
      )}
    </div>
  );
}