import type { Metadata } from "next";
import { EB_Garamond, Familjen_Grotesk } from "next/font/google";
import { GarmentRail } from "./garment-rail";
import "./rail.css";

const garamond = EB_Garamond({
  variable: "--font-fs-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const familjen = Familjen_Grotesk({
  variable: "--font-fs-familjen",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { absolute: "The Pieces | Fallen Saints" },
  description: "Browse the Fallen Saints garment rail. Explore the collections, inspect the artwork, and see each piece on the model.",
  alternates: { canonical: "/pieces" },
  openGraph: {
    title: "The Pieces — Fallen Saints",
    description: "Browse the garment rail and see every piece on the model.",
    url: "/pieces",
    images: [{ url: "/catalogue/bad-influence.avif", width: 1024, height: 1024, alt: "Bad Influence oversized tee by Fallen Saints" }],
  },
};

export default function PiecesPage() {
  return (
    <div className={`${garamond.variable} ${familjen.variable}`}>
      <link rel="preload" as="image" href="/rail/ink-stencil.webp" media="(prefers-reduced-motion: no-preference)" />
      <link rel="preload" as="image" href="/rail/ink-bristles.webp" media="(prefers-reduced-motion: no-preference)" />
      <GarmentRail />
    </div>
  );
}
