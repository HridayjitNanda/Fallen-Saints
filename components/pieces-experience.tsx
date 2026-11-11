"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { COLLECTIONS, WORLDS, type World } from "@/lib/collections";
import { SIZES, inr, type Size } from "@/lib/pieces";
import { ritualTheme } from "@/lib/ritual-theme";
import { useBag } from "@/components/bag";
import { MannequinScene } from "@/components/mannequin-scene";
import "@/app/pieces-2/original.css";

type StyleVars = CSSProperties & Record<`--${string}`, string>;

const Arrow = () => <svg aria-hidden viewBox="0 0 32 12"><path d="M1 6h28M24 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.1" /></svg>;
const Sigil = () => <svg aria-hidden viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="currentColor" /><path d="M22 7v30M12 17h20M14 31l8 5 8-5" fill="none" stroke="currentColor" /></svg>;

export function PiecesExperience() {
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [unbound, setUnbound] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [shop, setShop] = useState<number | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size | null>>({});
  const [sizeError, setSizeError] = useState(false);
  const [toast, setToast] = useState("");
  const [checkoutNote, setCheckoutNote] = useState(false);
  const { lines, count, total, commit, change, remove } = useBag();
  const world = WORLDS[active];
  const shopWorld = shop === null ? null : WORLDS[shop];
  const theme = ritualTheme(world.piece.id);
  const overlay = indexOpen || details || bagOpen || shop !== null;

  const changeWorld = useCallback((next: number) => {
    setActive((next + WORLDS.length) % WORLDS.length);
    setSizeError(false);
  }, []);
  const swipeWorld = useCallback((direction: -1 | 1) => {
    setActive((current) => (current + direction + WORLDS.length) % WORLDS.length);
  }, []);
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4200);
  };
  const openShop = (index: number) => {
    setActive(index);
    setSizeError(false);
    setShop(index);
  };
  const addPiece = (item: World) => {
    const size = sizes[item.piece.id];
    if (!size || item.piece.out.includes(size)) { setSizeError(true); return; }
    commit(item.piece.id, size);
    setShop(null);
    notify(`${item.piece.name} — size ${size} is in your bag.`);
  };

  useEffect(() => {
    const previousHtml = document.documentElement.style.overflow;
    const previousBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = previousHtml; document.body.style.overflow = previousBody; };
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setIndexOpen(false); setDetails(false); setBagOpen(false); setShop(null); }
      if (overlay) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setUnbound(event.key === "ArrowRight");
        return;
      }
      if (event.key === "ArrowUp") changeWorld(active + 1);
      if (event.key === "ArrowDown") changeWorld(active - 1);
      if (event.key.toLowerCase() === "b") setUnbound((value) => !value);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [active, overlay, changeWorld]);

  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const pageStyle = {
    "--ritual-accent": theme.accent,
    "--ritual-bg": theme.background,
    "--ritual-ink": theme.ink,
  } as StyleVars;

  return (
    <main className={`pieces-page ritual-page image-ritual-page ${ready ? "is-ready" : ""}`} style={pageStyle} data-pieces-route data-lp>
      <MannequinScene active={active} back={unbound} onSwipe={swipeWorld} onTurn={setUnbound} onReady={() => setReady(true)} onFailure={() => setReady(true)} />
      <div className="ritual-vignette" aria-hidden />
      <div className="ritual-ghost" key={world.world} aria-hidden>{world.world}</div>

      <header className="ritual-nav">
        <Link href="/" className="ritual-wordmark">Fallen Saints</Link>
        <span className="ritual-nav-title">The image ritual <i /> Drop 01</span>
        <nav aria-label="Pieces controls">
          <Link href="/pieces">Pieces</Link>
          <button onClick={() => setIndexOpen(true)} aria-expanded={indexOpen}>Index</button>
          <button onClick={() => setBagOpen(true)} aria-label={`Open bag, ${count} items`}>Bag <span>{String(count).padStart(2, "0")}</span></button>
        </nav>
      </header>

      <div className="ritual-live"><span /> Model view <small>Front / Back</small></div>
      <div className="ritual-mode" role="group" aria-label="Mannequin view">
        <span>View</span>
        <button aria-pressed={!unbound} onClick={() => setUnbound(false)}>Front</button>
        <i>/</i>
        <button aria-pressed={unbound} onClick={() => setUnbound(true)}>Back</button>
      </div>

      <section className="ritual-product" aria-live="polite" key={world.piece.id}>
        <div className="ritual-eyebrow"><span>{world.chapter} / {world.collectionLabel}</span><span>{String(active + 1).padStart(2, "0")} — 04</span></div>
        <h1>{world.piece.name}</h1>
        <p>{world.statement}</p>
        <div className="ritual-product-meta"><span>{world.piece.colour} · {world.piece.tech}</span><button onClick={() => setDetails(true)}>Construction ↗</button></div>
        <div className="ritual-buy"><strong>{inr(world.piece.price)}</strong><button onClick={() => openShop(active)}>Claim this piece <Arrow /></button></div>
      </section>

      <div className="ritual-gesture" aria-hidden>
        <svg viewBox="0 0 44 44"><path d="M12 27c4 8 18 8 22-1M31 20l4 6-7 1" fill="none" stroke="currentColor" /><path d="M22 5v12M18 9l4-4 4 4" fill="none" stroke="currentColor" /></svg>
        <span>Swipe to turn<br />Swipe up to transform</span>
      </div>

      <nav className="ritual-rail" aria-label="Choose a piece" role="tablist">
        {WORLDS.map((item, index) => (
          <button key={item.piece.id} role="tab" aria-selected={active === index} aria-label={`Show ${item.piece.name}`} onClick={() => changeWorld(index)}>
            <span>0{index + 1}</span><i /><small>{item.world}</small>
          </button>
        ))}
      </nav>

      <div className={`ritual-loader ${ready ? "is-hidden" : ""}`} aria-live="polite">
        <div><Sigil /><span /></div>
        <p>Preparing the mannequin</p>
        <small>Front and back views</small>
      </div>

      {indexOpen && (
        <section className="ritual-index" role="dialog" aria-modal="true" aria-label="The complete collection index">
          <div className="ritual-overlay-head"><span>Drop 01 / Complete index</span><button onClick={() => setIndexOpen(false)}>Close ×</button></div>
          <div className="ritual-index-intro">Not a catalogue.<br /><em>A confrontation.</em></div>
          <div className="ritual-index-list">
            {COLLECTIONS.map((collection) => (
              <div key={collection.id} className="ritual-index-collection">
                <div><span>{collection.number}</span><h2>{collection.name}</h2><small>{collection.subtitle}</small></div>
                {WORLDS.map((item, index) => item.collection === collection.id && (
                  <button key={item.piece.id} onClick={() => { changeWorld(index); setIndexOpen(false); }}>
                    <span>0{index + 1}</span><strong>{item.piece.name}</strong><small>{item.world}</small><b>{inr(item.piece.price)}</b><Arrow />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {details && (
        <section className="ritual-detail-panel" role="dialog" aria-modal="true" aria-label={`Construction of ${world.piece.name}`}>
          <div className="ritual-overlay-head"><span>Object file / {world.piece.code}</span><button onClick={() => setDetails(false)} aria-label="Close construction">Close ×</button></div>
          <span className="ritual-detail-number">{world.piece.no}</span>
          <h2>{world.piece.name}</h2>
          <p>{world.story}</p>
          <dl><div><dt>Cloth</dt><dd>240 GSM heavyweight cotton</dd></div><div><dt>Cut</dt><dd>Oversized by intention</dd></div><div><dt>Method</dt><dd>{world.piece.tech}</dd></div><div><dt>Colour</dt><dd>{world.piece.colour}</dd></div><div><dt>Afterlife</dt><dd>No restocks. A drop is a drop.</dd></div></dl>
          <button className="ritual-detail-claim" onClick={() => { setDetails(false); openShop(active); }}>Choose your size <Arrow /></button>
        </section>
      )}

      {(shopWorld || bagOpen || details) && <div className="ritual-scrim" onClick={() => { setShop(null); setBagOpen(false); setDetails(false); }} />}
      {shopWorld && (
        <section className="ritual-shop" role="dialog" aria-modal="true" aria-label={`Choose a size for ${shopWorld.piece.name}`}>
          <div className="ritual-shop-head"><span>Claim / {shopWorld.piece.code}</span><button onClick={() => setShop(null)} aria-label="Close quick shop">×</button></div>
          <h2>{shopWorld.piece.name}</h2><div className="ritual-shop-price"><span>{shopWorld.piece.colour} · {shopWorld.piece.tech}</span><strong>{inr(shopWorld.piece.price)}</strong></div>
          <div className="ritual-size-label"><span>Select your size</span><button onClick={() => notify("Oversized fit. Size down for a regular fit. Chest: S 42″, M 44″, L 46″, XL 48″, XXL 50″.")}>Size guide ↗</button></div>
          <div className="ritual-sizes" role="group" aria-label={`Size for ${shopWorld.piece.name}`}>
            {SIZES.map((size) => {
              const out = shopWorld.piece.out.includes(size);
              return <button key={size} disabled={out} aria-pressed={sizes[shopWorld.piece.id] === size} aria-label={out ? `Size ${size}, sold out` : `Size ${size}`} onClick={() => { setSizes((old) => ({ ...old, [shopWorld.piece.id]: size })); setSizeError(false); }}>{size}</button>;
            })}
          </div>
          <div className="ritual-size-note" role="alert">{sizeError ? "Choose an available size first." : "Oversized fit · Size down for a regular fit"}</div>
          <button className="ritual-add" onClick={() => addPiece(shopWorld)}>Add to bag — {inr(shopWorld.piece.price)} <Arrow /></button>
        </section>
      )}

      <aside className={`ritual-bag ${bagOpen ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Your bag" aria-hidden={!bagOpen}>
        <div className="ritual-bag-head"><h2>Your bag <em>({count})</em></h2><button onClick={() => setBagOpen(false)} aria-label="Close bag">×</button></div>
        <div className="ritual-bag-lines">
          {!lines.length && <div className="ritual-bag-empty"><Sigil /><h3>Nothing claimed.</h3><p>The object is still waiting.</p><button onClick={() => setBagOpen(false)}>Return to the ritual <Arrow /></button></div>}
          {lines.map((line) => {
            const item = WORLDS.find((entry) => entry.piece.id === line.id);
            if (!item) return null;
            return <article className="ritual-bag-line" key={`${line.id}-${line.size}`}><div className="ritual-bag-thumb"><Image src={item.piece.img.src} alt="" fill sizes="76px" /></div><div><h3>{item.piece.name}</h3><span>{item.piece.colour} · Size {line.size}</span><div className="ritual-quantity"><button onClick={() => change(line.id, line.size, -1)} aria-label={`Decrease ${item.piece.name} quantity`}>−</button><span>{line.qty}</span><button onClick={() => change(line.id, line.size, 1)} aria-label={`Increase ${item.piece.name} quantity`}>+</button></div></div><div className="ritual-bag-end"><strong>{inr(item.piece.price * line.qty)}</strong><button onClick={() => remove(line.id, line.size)}>Remove</button></div></article>;
          })}
        </div>
        {!!lines.length && <div className="ritual-bag-footer"><div><span>Subtotal</span><strong>{inr(total)}</strong></div><p>Shipping calculated at checkout.</p><button onClick={() => setCheckoutNote(true)}>Checkout <Arrow /></button>{checkoutNote && <span role="status">Prototype — checkout isn’t connected yet.</span>}</div>}
      </aside>

      <div className={`ritual-toast ${toast && !bagOpen ? "is-visible" : ""}`} role="status" aria-live="polite"><Sigil /><p>{toast}</p>{toast && <button onClick={() => { setToast(""); setBagOpen(true); }}>View bag</button>}</div>
    </main>
  );
}
