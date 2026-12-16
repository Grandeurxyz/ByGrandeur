"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const DEFAULT_ITEMS = ["Visual & Graphic Design", "3D & Motion", "Code & Digital Interactions"];

type Props = {
  items?: string[];
  speed?: number; // pixels per second, left to right
  height?: number; // tape thickness on desktop
  lift?: number; // how far it rises on hover or tap
};

/** Draws one seamlessly repeating section of tape. Units follow a 175px-tall design. */
function drawTile(items: string[], font: string, height: number, maxSize: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const H = 175, PERIOD = 142, SLANT = H * 1.6, PAD = 27, GAP = 70;
  const textFont = `400 32px ${font}`;

  ctx.font = textFont;
  const widths = items.map((t) => ctx.measureText(t).width + PAD * 2);
  const content = widths.reduce((sum, w) => sum + w + GAP, 0);
  const tile = Math.ceil(content / PERIOD) * PERIOD; // keeps stripes seamless
  const gap = GAP + (tile - content) / items.length;

  const k = height / H;
  const dpr = Math.min(window.devicePixelRatio, 2);
  const scale = Math.min(k * dpr, maxSize / tile); // respect mobile texture limits
  canvas.width = Math.round(tile * scale);
  canvas.height = Math.round(H * scale);
  ctx.scale(canvas.width / tile, canvas.height / H);

  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(0, 0, tile, H);
  ctx.fillStyle = "#f9d507";
  for (let x = -SLANT - PERIOD; x < tile + PERIOD; x += PERIOD) {
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.lineTo(x + SLANT, 0);
    ctx.lineTo(x + SLANT + 66, 0);
    ctx.lineTo(x + 66, H);
    ctx.fill();
  }

  ctx.font = textFont;
  ctx.textBaseline = "middle";
  let x = gap / 2;
  items.forEach((label, i) => {
    const y = (H - 75) / 2; // every label centred on the same line
    ctx.fillStyle = "#000";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, widths[i], 75, 10);
    else ctx.rect(x, y, widths[i], 75);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x + PAD, y + 39);
    x += widths[i] + gap;
  });

  return { canvas, width: tile * k };
}

export default function HazardTape({
  items = DEFAULT_ITEMS,
  speed = 60,
  height = 120,
  lift = 28,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const itemsKey = JSON.stringify(items);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const labels: string[] = JSON.parse(itemsKey);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      // No WebGL: show a still striped band instead
      el.style.background =
        "repeating-linear-gradient(122deg,#f9d507 0 30px,#1a1a1a 30px 64px)";
      return () => { el.style.background = ""; };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    Object.assign(renderer.domElement.style, { position: "absolute", inset: "0" });
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;
    const material = new THREE.MeshBasicMaterial({ transparent: true });
    const mesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>(
      new THREE.PlaneGeometry(1, 1),
      material
    );
    scene.add(mesh);

    let width = 0, tileWidth = 1, baseY = new Float32Array();
    let alive = true, frame = 0, last = performance.now();
    let travelled = 0, amount = 0, velocity = 0, target = 0, pointerX = 0, bendX = 0;

    const build = () => {
      width = el.clientWidth;
      if (!width) return;
      const band = width < 640 ? Math.round(height * 0.7) : height;
      const full = band + lift * 3; // headroom for the bend and its bounce
      el.style.height = `${full}px`;
      renderer.setSize(width, full);
      Object.assign(camera, { left: -width / 2, right: width / 2, top: full / 2, bottom: -full / 2 });
      camera.updateProjectionMatrix();

      const tile = drawTile(
        labels, getComputedStyle(el).fontFamily, band,
        renderer.capabilities.maxTextureSize
      );
      tileWidth = tile.width;
      material.map?.dispose();
      const texture = new THREE.CanvasTexture(tile.canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      material.map = texture;
      material.needsUpdate = true;

      mesh.geometry.dispose();
      mesh.geometry = new THREE.PlaneGeometry(width, band, Math.ceil(width / 8), 1);
      const uv = mesh.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * width) / tileWidth);
      const pos = mesh.geometry.attributes.position;
      baseY = Float32Array.from({ length: pos.count }, (_, i) => pos.getY(i));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (material.map) {
        if (!reduced) travelled = (travelled + speed * dt) % tileWidth;
        material.map.offset.x = -travelled / tileWidth;

        // Soft spring: rises, then settles back with a gentle give
        velocity += (110 * (target - amount) - 13 * velocity) * dt;
        amount += velocity * dt;
        bendX += (pointerX - bendX) * Math.min(1, dt * 10);

        const sigma = Math.min(width * 0.16, 180);
        const pos = mesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const d = (pos.getX(i) - bendX) / sigma;
          pos.setY(i, baseY[i] + lift * amount * Math.exp(-d * d));
        }
        pos.needsUpdate = true;
        renderer.render(scene, camera);
      }
      frame = requestAnimationFrame(tick);
    };

    const locate = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointerX = e.clientX - rect.left - rect.width / 2;
      if (Math.abs(amount) < 0.05) bendX = pointerX;
    };
    const move = (e: PointerEvent) => { locate(e); target = 1; };
    const press = (e: PointerEvent) => { move(e); velocity += 6; }; // visible even on a quick tap
    const release = () => { target = 0; };
    const lifted = (e: PointerEvent) => { if (e.pointerType !== "mouse") release(); };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerup", lifted);
    el.addEventListener("pointerleave", release);
    el.addEventListener("pointercancel", release);

    const observer = new ResizeObserver(() => {
      if (el.clientWidth !== width) build();
    });

    document.fonts.ready.then(() => {
      if (!alive) return;
      build();
      observer.observe(el);
      frame = requestAnimationFrame(tick);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("pointerup", lifted);
      el.removeEventListener("pointerleave", release);
      el.removeEventListener("pointercancel", release);
      material.map?.dispose();
      material.dispose();
      mesh.geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [itemsKey, speed, height, lift]);

  return (
    <section aria-label={`Studio focus: ${items.join(", ")}`} style={{ width: "100%" }}>
      <div
        ref={ref}
        aria-hidden="true"
        style={{
          position: "relative",
          width: "100%",
          height: height + lift * 3,
          overflow: "hidden",
          touchAction: "pan-y", // the page still scrolls when swiping over the tape
        }}
      />
    </section>
  );
}