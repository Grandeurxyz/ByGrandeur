"use client";

import { useEffect, useRef } from "react";

const pickMime = () =>
  [
    "video/mp4;codecs=avc1",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";

export default function Recorder() {
  const recRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "r" || e.metaKey || e.ctrlKey || e.altKey) return;

      // Press R again: stop and save
      if (recRef.current) {
        recRef.current.stop();
        return;
      }

      // Press R: start recording
      const canvas = document.querySelector("canvas") as HTMLCanvasElement | null;
      if (!canvas) {
        console.warn("No canvas found on the page");
        return;
      }

      const mimeType = pickMime();
      const rec = new MediaRecorder(canvas.captureStream(60), {
        mimeType,
        videoBitsPerSecond: 40_000_000,
      });
      const chunks: Blob[] = [];

      rec.ondataavailable = (ev) => {
        if (ev.data.size) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob(chunks, { type: mimeType || "video/webm" })
        );
        a.download = `bygrandeur-logo.${ext}`;
        a.click();
        URL.revokeObjectURL(a.href);
        recRef.current = null;
        console.log("Saved");
      };

      rec.start(250);
      recRef.current = rec;
      console.log("Recording... press R to stop");
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}