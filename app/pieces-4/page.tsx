import type { Metadata } from "next";
import { Catalogue } from "./catalogue";

const title = "The Pieces — Drop 01 | Fallen Saints";
const description = "Shop the four Fallen Saints pieces, browse by collection, and see each garment on the model.";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: "/pieces-4" },
  openGraph: { title, description, url: "/pieces-4", images: ["/catalogue/bad-influence.avif"] },
  twitter: { card: "summary", title, description, images: ["/catalogue/bad-influence.avif"] },
};

export default function PiecesFourPage() {
  return <Catalogue />;
}
