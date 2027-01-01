import fs from "node:fs";
import path from "node:path";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Gallery from "./components/Gallery";
import { getProjects } from "./lib/work";

function getGalleryImages(): string[] {
  const dir = path.join(process.cwd(), "public", "gallery");
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => /\.(png|jpe?g|webp|avif|gif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f) => `/gallery/${encodeURIComponent(f)}`);
  } catch {
    return [];
  }
}

export default function Page() {
  const images = getGalleryImages();
  const projects = getProjects();

  // Everything the showcase under the studio name can pick from
  const showcase = [
    ...images.map((src) => ({ src, label: "Foundry", href: "/#foundry" })),
    ...projects.flatMap((p) => {
      const src = p.coverDesktop ?? p.cover;
      return src ? [{ src, label: p.title, href: p.ready ? `/work/${p.slug}` : "/work" }] : [];
    }),
  ];

  return (
    <main className="bg-black">
      {/* The home screen stays put while the page below slides over it */}
      <div className="sticky top-0 z-0">
        <Hero items={showcase} />
      </div>
      <div
        id="work"
        className="relative z-10 overflow-clip rounded-t-[2.5rem] bg-black shadow-[0_-30px_80px_rgba(0,0,0,0.9)]"
      >
        <Work projects={projects} />
      </div>
      <Gallery images={images} />
    </main>
  );
}