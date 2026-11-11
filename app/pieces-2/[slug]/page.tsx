import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORLDS } from "@/lib/collections";
import { CatalogueShell } from "../../pieces-4/shop";
import { ProductSheet } from "../../pieces-4/[slug]/product-sheet";
import { VersionSwitch } from "../_edition/version-switch";
import { StudioProduct } from "../_edition/studio-product";

type Props={params:Promise<{slug:string}>};
export function generateStaticParams() { return WORLDS.map(w=>({slug:w.piece.id})); }
function find(slug:string) {
  const i=WORLDS.findIndex(w=>w.piece.id===slug);
  if(i<0) notFound();
  return i;
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {piece,story}=WORLDS[find((await params).slug)];
  return {title:{absolute:piece.name+" | Fallen Saints"},description:story,alternates:{canonical:"/pieces-2/"+piece.id}};
}
export default async function Page({params}:Props) {
  const i=find((await params).slug);
  return <CatalogueShell><VersionSwitch key={i} surface="product" original={<ProductSheet index={i}/>} studio={<StudioProduct index={i}/>} /></CatalogueShell>;
}
