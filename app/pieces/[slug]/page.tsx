import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORLDS } from "@/lib/collections";
import { StudioProduct } from "../../pieces-2/_edition/studio-product";
import { CatalogueShell } from "../../pieces-4/shop";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return WORLDS.map(({ piece }) => ({ slug: piece.id }));
}

function findPiece(slug: string) {
  const index = WORLDS.findIndex(({ piece }) => piece.id === slug);
  if (index === -1) notFound();
  return index;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { piece, story } = WORLDS[findPiece((await params).slug)];
  const url = "/pieces/" + piece.id;
  return {
    title: { absolute: piece.name + " | Fallen Saints" },
    description: story,
    alternates: { canonical: url },
    openGraph: { title: piece.name + " | Fallen Saints", description: story, url,
      images: [{ url: "/catalogue/" + piece.id + ".avif", width: 1024, height: 1024, alt: piece.name }] },
  };
}

export default async function PiecePage({ params }: Props) {
  const index = findPiece((await params).slug);
  return <CatalogueShell><StudioProduct key={index} index={index} cataloguePath="/pieces" /></CatalogueShell>;
}
