import type { Metadata } from "next";
import { EB_Garamond, Familjen_Grotesk } from "next/font/google";
import { PiecesExperience } from "@/components/pieces-experience";
import "./pieces-2.css";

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
  title: { absolute: "Pieces 2 | Fallen Saints" },
  description: "Explore the front and back of every Fallen Saints piece and watch the model turn in Bad Influence.",
  alternates: { canonical: "/pieces-2" },
  openGraph: {
    title: "Pieces 2 — Fallen Saints",
    description: "Four pieces. Front and back. One image-driven fitting ritual.",
    url: "/pieces-2",
    images: [{ url: "/mannequins/bad-influence-front.avif", width: 1024, height: 1536, alt: "Bad Influence by Fallen Saints, front view on a male mannequin" }],
  },
};

export default function PiecesTwoPage() {
  return (
    <div className={`${garamond.variable} ${familjen.variable}`}>
      <PiecesExperience />
    </div>
  );
}
