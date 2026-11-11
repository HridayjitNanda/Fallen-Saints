"use client";

/* eslint-disable @next/next/no-img-element -- The first paint uses the same compressed cutout as the interactive rail. */
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useBag } from "@/components/bag";
import { COLLECTIONS, WORLDS, type CollectionId, type World } from "@/lib/collections";
import { inr } from "@/lib/pieces";
import { createRail } from "./rail-renderer";
import { createPosterWipe } from "./poster-wipe";

type Filter = "all" | CollectionId;
const byCollection = (filter: Filter) =>
  WORLDS.filter((w) => filter === "all" || w.collection === filter);
const number = (n: number) => String(n).padStart(2, "0");

function Exhibition({
  worlds,
  filter,
  previous,
  select,
}: {
  worlds: World[];
  filter: Filter;
  previous: string | null;
  select: (value: Filter, from: string) => void;
}) {
  const { open } = useBag();
  const [slot, setSlot] = useState(0);
  const [painted, setPainted] = useState(false);
  const active = ((slot % worlds.length) + worlds.length) % worlds.length;
  const { piece, collectionLabel } = worlds[active];
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createRail>>(null);
  const gesture = useRef<{ id: number; x: number; y: number; start: number; locked: boolean } | null>(
    null,
  );
  const artwork = useRef<HTMLDivElement>(null);
  const didPaint = useRef(false);
  const initialIds = useRef(worlds.map((w) => w.piece.id));
  useEffect(() => {
    const wipe = createPosterWipe(artwork.current!, initialIds.current, previous);
    const rail = createRail(canvas.current!, initialIds.current, 0, () => {
      if (!didPaint.current) {
        didPaint.current = true;
        setPainted(true);
      }
    }, wipe.seek);
    renderer.current = rail;
    return () => {
      rail?.dispose();
      wipe.dispose();
      renderer.current = null;
    };
  }, [previous]);
  useEffect(() => {
    renderer.current?.settle(slot);
  }, [slot]);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        open ||
        document.querySelector("dialog[open]") ||
        worlds.length < 2 ||
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("select,input,textarea,[contenteditable=true]")
      )
        return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      setSlot((old) => old + (event.key === "ArrowRight" ? 1 : -1));
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, worlds.length]);
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || worlds.length < 2) return;
    const start = renderer.current?.position ?? slot;
    renderer.current?.drag(start);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start, locked: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.locked) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        renderer.current?.settle(slot);
        return;
      }
      g.locked = true;
    }
    const distance = e.currentTarget.clientWidth * 0.79;
    renderer.current?.drag(g.start - Math.max(-1, Math.min(1, dx / distance)));
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    const dx = e.clientX - g.x;
    const threshold = Math.min(72, e.currentTarget.clientWidth * 0.12);
    const target =
      e.type === "pointerup" && g.locked && Math.abs(dx) > threshold ? slot + (dx < 0 ? 1 : -1) : slot;
    if (target === slot) renderer.current?.settle(slot);
    else setSlot(target);
  }
  return (
    <section className="rack-set" aria-label="Garment rail">
      <div className="rack-art" ref={artwork} aria-hidden="true">
        {WORLDS.filter(w => w.piece.id === previous || worlds.includes(w)).map(({piece: poster}) => (
          <div key={poster.id} data-poster={poster.id}
            style={{visibility: poster.id === (previous ?? worlds[0].piece.id) ? "visible" : "hidden"}}>
            <div className="rack-ink" style={{backgroundImage: `image-set(url("/rail/poster-${poster.id}.avif") 1x, url("/rail/poster-${poster.id}@2x.avif") 2x)`}} />
          </div>
        ))}
      </div>
      <div className="rack-filter">
        <div className="rack-select">
          <select
            aria-label="Collection"
            value={filter}
            onChange={(e) => select(e.target.value as Filter, piece.id)}
          >
            <option value="all">All pieces</option>
            {COLLECTIONS.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <i aria-hidden />
        </div>

      </div>
      <div
        className="rack-scene"
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        {!painted && (
          <img
            className="rack-poster"
            src={"/catalogue/" + piece.id + ".avif"}
            alt=""
            fetchPriority="high"
            draggable={false}
          />
        )}
        <canvas ref={canvas} role="img" aria-label={piece.name + " on the chrome rail"} />
      </div>
      <div className="rack-caption" aria-live="polite" aria-atomic="true">
        <p>
          {collectionLabel} <i>/</i> Oversized tee
        </p>
        <h1 aria-label={piece.name} data-piece={piece.id}>
          <b>{piece.l1}</b>
          {piece.l2 && <em>{piece.l2}</em>}
        </h1>
      </div>
      <div className="rack-footer">
        <div className="rack-picker" role="group" aria-label="Browse pieces">
          <button
            disabled={worlds.length < 2}
            onClick={() => setSlot(slot - 1)}
            aria-label="Previous piece"
          >
            ←
          </button>
        <span className="rack-count">
          {number(active + 1)} <i>/</i> {number(worlds.length)}
        </span>
          <div className="rack-marks">
            {worlds.map((w, i) => (
              <button
                key={w.piece.id}
                aria-label={"Show " + w.piece.name}
                aria-pressed={i === active}
                onClick={() => setSlot(slot + i - active)}
              >
                <span />
              </button>
            ))}
          </div>
          <button disabled={worlds.length < 2} onClick={() => setSlot(slot + 1)} aria-label="Next piece">
            →
          </button>
        </div>
        <div className="rack-order">
          <strong>{inr(piece.price)}</strong>
          <Link prefetch={false} href={"/pieces/" + piece.id}>
            View on model <span aria-hidden>↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function GarmentRail() {
  const [{filter, previous}, setCollection] = useState<{filter: Filter; previous: string | null}>({filter: "all", previous: null});
  const { count, setOpen } = useBag();
  return (
    <main className="rack" data-lp>
      <header className="rack-head">
        <Link href="/" className="rack-brand" aria-label="Fallen Saints home">
          FS
        </Link>
        <button aria-label={`Open bag, ${count} items`} onClick={() => setOpen(true)}>
          <span className="rack-bag-icon" aria-hidden="true" /> {count}
        </button>
      </header>
      <Exhibition key={filter} filter={filter} previous={previous}
        select={(value, from) => setCollection({filter: value, previous: from})} worlds={byCollection(filter)} />
    </main>
  );
}
