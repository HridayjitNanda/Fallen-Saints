"use client";

/* eslint-disable @next/next/no-img-element -- The studio uses the same prepared artwork throughout. */
import { useRef, useState } from "react";
import Link from "next/link";
import { ModelPortrait } from "@/components/model-portrait";
import { useBag } from "@/components/bag";
import { WORLDS } from "@/lib/collections";
import { GSM, GUIDE, SIZES, inr } from "@/lib/pieces";
import { Purchase } from "../../pieces-4/shop";
import { StudioNav } from "./sleeve-catalogue";
import { PrintRoom } from "./print-room";

export function StudioProduct({index, cataloguePath = "/pieces-2"}:{index:number; cataloguePath?:string}) {
  const {piece,collectionLabel,story}=WORLDS[index];
  const next=WORLDS[(index+1)%WORLDS.length].piece;
  const [inspect,setInspect]=useState(false);
  const sizes=useRef<HTMLDialogElement>(null);
  const {justAdded,setOpen}=useBag();
  const added=justAdded?.id===piece.id;
  const print="/lookbook/"+piece.id+"-print.webp";
  return <main className="s2 pd s2-product" data-piece={piece.id}>
    <StudioNav cataloguePath={cataloguePath}/>
    <div className="s2-product-head"><div className="s2-kicker">{collectionLabel} <span>/</span> {piece.code}</div>
      <h1>{piece.l1} <em>{piece.l2}</em></h1></div>
    <div className="s2-fitting">
      <div className="s2-photo"><div className="s2-stage-art" style={{backgroundImage:`url("${print}")`}}/>
        <ModelPortrait index={index}/>
        <button className="s2-print-tab" onClick={()=>setInspect(true)}><img src={print} alt=""/><span>Inspect print ↗</span></button>
      </div>
      <section className="s2-label"><div className="s2-label-caption"><span>{collectionLabel}</span><span>{piece.code}</span></div>
        <h2>Construction</h2><p>{story}</p>
        <dl><div><dt>Cloth</dt><dd>{GSM} GSM cotton</dd></div><div><dt>Technique</dt><dd>{piece.tech}</dd></div><div><dt>Fit / colour</dt><dd>Oversized · {piece.colour}</dd></div></dl>
        <button className="s2-art-ticket" onClick={()=>setInspect(true)}><img src={print} alt=""/><img className="s2-ticket-drawing" src={"/catalogue/linework/"+piece.id+".webp"} alt=""/><span>Study the print <i>↗</i></span></button>
        <div className="s2-buy"><div><small>Oversized tee</small><strong>{inr(piece.price)}</strong></div>
          <button onClick={()=>added?setOpen(true):sizes.current?.showModal()}>{added ? "View bag" : "Select size"} ↗</button></div>
      </section>
    </div>
    <Link className="s2-next" href={cataloguePath+"/"+next.id}><span>Next piece</span><em>{next.name}</em><b>↗</b></Link>
    <dialog ref={sizes} className="s2-order" aria-label="Select size" onClick={e=>{if(e.target===sizes.current)sizes.current.close();}}>
      <header><div><small>{piece.name} · {inr(piece.price)}</small><h2>Select size</h2></div><button aria-label="Close sizes" onClick={()=>sizes.current?.close()}>×</button></header>
      <Purchase piece={piece} requireSelection onAdded={()=>sizes.current?.close()}/>
      <details><summary>Size guide</summary><table><caption>Garment measurements in inches</caption><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>
        {SIZES.map(s=><tr key={s}><th>{s}</th><td>{GUIDE[s].chest}</td><td>{GUIDE[s].length}</td></tr>)}</tbody></table></details>
    </dialog>
    {inspect && <PrintRoom piece={piece} close={()=>setInspect(false)} />}
  </main>;
}
