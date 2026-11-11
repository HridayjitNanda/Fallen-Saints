import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORLDS } from "@/lib/collections";
import { ProductSheet } from "./product-sheet";
import "./product.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return WORLDS.map(({ piece }) => ({ slug: piece.id }));
}

function findIndex(slug: string) {
  const index = WORLDS.findIndex(({ piece }) => piece.id === slug);
  if (index < 0) notFound();
  return index;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { piece, story } = WORLDS[findIndex((await params).slug)];
  const title = piece.name + " | Fallen Saints";
  const url = "/pieces-4/" + piece.id;
  const images = ["/mannequins/" + piece.id + "-front.avif"];
  return { title: { absolute: title }, description: story, alternates: { canonical: url },
    openGraph: { title, description: story, url, images }, twitter: { card: "summary_large_image", title, description: story, images } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return <ProductSheet key={slug} index={findIndex(slug)} />;
}
