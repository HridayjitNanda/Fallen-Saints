import type { Metadata } from "next";
import Original from "./original";
import { VersionSwitch } from "./_edition/version-switch";
import { SleeveCatalogue } from "./_edition/sleeve-catalogue";
import { CatalogueShell } from "../pieces-4/shop";

export const metadata: Metadata = {
  title: { absolute: "The Pieces | Fallen Saints" },
  description: "Browse the Fallen Saints collections and explore every piece on the model.",
  alternates: { canonical: "/pieces-2" },
};

export default function PiecesTwoPage() {
  return <VersionSwitch surface="catalogue" original={<Original />} studio={<CatalogueShell><SleeveCatalogue /></CatalogueShell>} />;
}
