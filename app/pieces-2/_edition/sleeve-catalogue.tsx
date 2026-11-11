"use client";

/* eslint-disable @next/next/no-img-element -- The sleeve layers use pre-encoded local photography. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { COLLECTIONS, WORLDS, type CollectionId, type World } from "@/lib/collections";
import { inr } from "@/lib/pieces";
import { useBag } from "@/components/bag";
import { Purchase } from "../../pieces-4/shop";

export function StudioNav({ catalogue = false, cataloguePath = "/pieces-2" }: { catalogue?: boolean; cataloguePath?: string }) {
  const { count, setOpen } = useBag();
  return <header className="s2-nav"><Link className="s2-wordmark" href="/">Fallen Saints</Link>
    <Link href={cataloguePath} className="s2-nav-link">{catalogue ? "Collections" : "← All pieces"}</Link>
    <button onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`}>Bag <b>{count}</b></button></header>;
}

function Cover({world}: {world:World}) {
  const {piece,collectionLabel} = world;
  return <div className="s2-cover" data-piece={piece.id}>
    <img className="s2-cover-art" src={`/lookbook/${piece.id}-print.webp`} alt="" draggable={false} />
    <div className="s2-cover-top"><span>Fallen Saints</span><small>{collectionLabel}</small></div>
    <img className="s2-cover-shirt" src={`/catalogue/${piece.id}.avif`} alt={piece.name + " oversized tee"} draggable={false} />
    <div className="s2-cover-title"><b>{piece.l1}</b><em>{piece.l2}</em></div>
    <div className="s2-cover-base"><span>{piece.code}</span><span>{inr(piece.price)}</span></div>
  </div>;
}

export function SleeveCatalogue() {
  const [filter,setFilter] = useState<CollectionId|"all">("all");
  const [index,setIndex] = useState(0);
  const [delta,setDelta] = useState(0);
  const [portal,setPortal] = useState(false);
  const origin = useRef<{x:number;y:number;id:number} | null>(null);
  const moved = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const buy = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const worlds = WORLDS.filter(w => filter === "all" || w.collection === filter);
  const world = worlds[index];
  const { piece } = world;
  const path = "/pieces-2/" + piece.id;
  useEffect(() => () => clearTimeout(timer.current), []);
  function step(by:number) { setIndex((index+by+worlds.length)%worlds.length); }
  function finish(e:PointerEvent<HTMLDivElement>) {
    const start = origin.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX-start.x;
    if (moved.current && e.type === "pointerup" && Math.abs(dx)>34) step(dx<0 ? 1 : -1);
    origin.current=null; setDelta(0);
  }
  function enter(e:{preventDefault:()=>void}) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (portal) return;
    setPortal(true);
    timer.current=setTimeout(() => startTransition(() => {
      router.push(path);
      setPortal(false);
    }),320);
  }
  return <main className="s2 s2-catalogue">
    <StudioNav catalogue />
    <div className="s2-spread">
      <div className="s2-editorial"><span className="s2-kicker">Fallen Saints / Drop 01</span>
        <h1>The <em>Pieces.</em></h1>
        <nav className="s2-filters" aria-label="Filter by collection">
          {[{id:"all" as const,name:"All pieces"},...COLLECTIONS].map(c => <button key={c.id} aria-pressed={filter===c.id}
            onClick={() => { setFilter(c.id);setIndex(0);setDelta(0); }}>{c.name}</button>)}
        </nav>
        <div className="s2-index">{worlds.map((w,i) => <button key={w.piece.id} aria-current={index===i ? "true" : undefined} onClick={() => setIndex(i)}>
          <small>{w.piece.no}</small><span>{w.piece.name}</span><i aria-hidden>↗</i></button>)}</div>
      </div>
      <section className="s2-records" aria-label="Browse garment sleeves">
        <div className="s2-stack" data-dragging={delta!==0} onDragStart={e => e.preventDefault()}
          onPointerDown={e => { if(!e.isPrimary || e.button!==0) return; moved.current=false;origin.current={x:e.clientX,y:e.clientY,id:e.pointerId}; }}
          onPointerMove={e => {
            const start=origin.current;
            if (!start || start.id!==e.pointerId || worlds.length<2) return;
            const dx=e.clientX-start.x,dy=e.clientY-start.y;
            if (!moved.current && Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)) { origin.current=null;return; }
            if (!moved.current && Math.abs(dx)>7) { moved.current=true;e.currentTarget.setPointerCapture(e.pointerId); }
            if (moved.current) setDelta(Math.max(-1,Math.min(1,dx/(e.currentTarget.clientWidth*.5))));
          }}
          onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={e => { if (e.target===e.currentTarget) finish(e); }}
          onClickCapture={e => { if(moved.current && e.detail!==0) { e.preventDefault();e.stopPropagation();moved.current=false; } }}>
          {worlds.map((w,i) => {
            let offset=(i-index+worlds.length)%worlds.length;
            if(offset>worlds.length/2) offset-=worlds.length;
            const t=offset+delta;
            const style={ "--shift":t, "--tilt":t*10+"deg", "--scale":1-Math.min(Math.abs(t),2)*.13, zIndex:10-Math.round(Math.abs(t)*3), opacity:Math.abs(t)>1.65 ? 0 : 1 } as CSSProperties;
            return i===index ? <Link key={w.piece.id} className="s2-sleeve" style={style} href={path} onNavigate={enter} aria-label={"View "+piece.name}><Cover world={w}/></Link> :
              <button key={w.piece.id} className="s2-sleeve" style={style} tabIndex={-1} aria-hidden={Math.abs(t)>1.65} aria-label={"Show "+w.piece.name} onClick={() => setIndex(i)}><Cover world={w}/></button>;
          })}
        </div>
        <div className="s2-control"><button disabled={worlds.length<2} aria-label="Previous sleeve" onClick={() => step(-1)}>←</button>
          <div aria-live="polite">{piece.name} <small>{String(index+1).padStart(2,"0")} / {String(worlds.length).padStart(2,"0")}</small></div>
          <button disabled={worlds.length<2} aria-label="Next sleeve" onClick={() => step(1)}>→</button></div>
        <div className="s2-actions"><Link href={path} onNavigate={enter}>View on model <span>↗</span></Link><button onClick={() => buy.current?.showModal()}>Quick add +</button></div>
      </section>
    </div>
    <dialog ref={buy} className="s2-order" aria-label={"Quick add "+piece.name} onClick={e=>{if(e.target===buy.current) buy.current.close();}}>
      <header><h2>{piece.name}</h2><button aria-label="Close quick add" onClick={()=>buy.current?.close()}>×</button></header>
      <Purchase piece={piece} requireSelection onAdded={()=>buy.current?.close()}/></dialog>
    {portal && <div className="s2-portal" aria-hidden><img src={`/catalogue/sleeves/${piece.id}-front.webp`} alt="" /></div>}
  </main>;
}
