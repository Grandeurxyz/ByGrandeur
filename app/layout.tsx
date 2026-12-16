
import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import Nav from "./components/Nav";

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ByGrandeur",
  description:
    "An independent creative studio making things at the intersection of art, design and code.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${sans.className}`}>
      <body className="min-h-screen bg-black text-neutral-200 antialiased">
        {children}
        <Nav />
      </body>
    </html>
  );
}
