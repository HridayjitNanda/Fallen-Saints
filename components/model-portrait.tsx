"use client";

/* eslint-disable @next/next/no-img-element -- These photographs and responsive frame sheets are already encoded. */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { WORLDS } from "@/lib/collections";
import { useBag } from "@/components/bag";

// The responsive sheets use the same 40 frames, arranged in eight columns.
const COLUMNS = 8;
const ROWS = 5;
const LAST = COLUMNS * ROWS - 1;
const clamp = (n: number) => Math.max(0, Math.min(LAST, n));

export function ModelPortrait({ index }: { index: number }) {
  const { piece } = WORLDS[index];
  const hasFilm = piece.id === "bad-influence";
  const { open } = useBag();
  const [fetchFrames, setFetchFrames] = useState(false);
  const [ready, setReady] = useState(false);
  const [frame, setFrame] = useState(0);
  const [art, setArt] = useState(false);
  const [closer, setCloser] = useState(false);
  const position = useRef(0);
  const animation = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number; width: number; locked: boolean } | null>(null);

  const paint = useCallback((value: number) => {
    position.current = clamp(value);
    setFrame(Math.round(position.current));
  }, []);

  const stop = useCallback(() => cancelAnimationFrame(animation.current), []);

  useEffect(() => {
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!hasFilm || network?.saveData) return;
    const load = requestAnimationFrame(() => setFetchFrames(true));
    return () => { cancelAnimationFrame(load); stop(); };
  }, [hasFilm, stop]);

  const turn = useCallback((to: number) => {
    stop();
    setArt(false);
    const from = position.current;
    if (!ready || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(to);
      return;
    }
    const start = performance.now();
    const duration = 760 * Math.abs(to - from) / LAST;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      paint(from + (to - from) * (t * t * (3 - 2 * t)));
      if (t < 1) animation.current = requestAnimationFrame(step);
    };
    animation.current = requestAnimationFrame(step);
  }, [paint, ready, stop]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (open || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target instanceof HTMLElement && e.target.closest("dialog[open],input,textarea,select,[contenteditable=true]"))) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        turn(e.key === "ArrowRight" ? LAST : 0);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, turn]);

  const begin = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || art) return;
    stop();
    drag.current = { id:e.pointerId, x:e.clientX, y:e.clientY, width:e.currentTarget.clientWidth, locked:false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.locked) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      g.locked = true;
    }
    if (ready) {
      paint(position.current - dx * LAST / (g.width * .68));
      g.x = e.clientX;
    } else if (Math.abs(dx) >= 36) {
      paint(dx < 0 ? LAST : 0);
      g.x = e.clientX;
    }
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    if (e.type === "pointerup") move(e);
    drag.current = null;
  };
  const label = frame === 0 ? "Front" : frame === LAST ? "Back" : "Turning view";
  const dialX = 6 + 288 * frame / LAST;
  // Points along the shallow engraved arc, in the same coordinates as the slider.
  const arcY = (x: number) => 5 + 20 * ((x - 150) / 144) ** 2;
  const still = "/catalogue/sleeves/" + piece.id + (frame >= LAST / 2 ? "-back.webp" : "-front.webp");
  return <section className="pd-gallery" aria-label={piece.name + " product gallery"}>
    <div className="pd-stage" data-closer={closer} data-art={art}>
      {hasFilm ? <img className="pd-motif" src="/catalogue/sleeves/crescent.webp" alt="" draggable={false} /> :
        <img className="pd-print-motif" src={"/lookbook/" + piece.id + "-print.webp"} alt="" draggable={false} />}
      <h1 className="pd-title" aria-label={piece.name}>
        {hasFilm ? <><img className="pd-bad" src="/catalogue/sleeves/bad.webp" alt="" /><img className="pd-influence" src="/catalogue/sleeves/influence.webp" alt="" /></> :
          <><b>{piece.l1}</b><em>{piece.l2}</em></>}
      </h1>
      <div className="pd-drag" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
        <div className="pd-negative" data-film={hasFilm} role="img" aria-label={piece.name + ", " + label.toLowerCase()}>
          <img className="pd-still" alt="" src={still} fetchPriority="high" draggable={false}
            style={{ visibility:ready && frame > 0 && frame < LAST ? "hidden" : "visible" }} />
          {fetchFrames && <picture>
            <source media="(max-width: 640px)" srcSet="/catalogue/sleeves/turn-mobile.webp" />
            <img className="pd-frames" alt="" aria-hidden draggable={false} decoding="async" fetchPriority="low"
              src="/catalogue/sleeves/turn-studio.webp"
              onLoad={e => { const img = e.currentTarget; void img.decode().then(() => setReady(true)).catch(() => setReady(false)); }}
              onError={() => setReady(false)}
              style={{ opacity:ready && frame > 0 && frame < LAST ? 1 : 0, transform:`translate(${-(frame % COLUMNS) * 100 / COLUMNS}%, ${-Math.floor(frame / COLUMNS) * 100 / ROWS}%)` }} />
          </picture>}
        </div>
        {art && <img className="pd-art" src={"/lookbook/" + piece.id + "-print.webp"} alt={piece.name + " back artwork"} />}
      </div>
      <div className="pd-tools">
        {(frame === LAST || art) && <button className="pd-inspect" aria-pressed={art} onClick={() => { stop(); setArt(!art); setCloser(false); }}>{art ? "On model" : "Inspect print ↗"}</button>}
        <button className="pd-zoom" aria-pressed={closer} aria-label={closer ? "Show full view" : "Zoom in on garment"} onClick={() => setCloser(!closer)}>{closer ? "−" : "+"}</button>
      </div>
    </div>
    <div className="pd-transport">
      <button aria-pressed={!art && frame === 0} onClick={() => turn(0)}>Front</button>
      <div className="pd-dial">
        <svg viewBox="0 0 300 33" preserveAspectRatio="none" aria-hidden="true">
          <path d="M6 25 Q150 -15 294 25" fill="none" stroke="currentColor" strokeWidth=".65" />
          {Array.from({ length:33 }, (_, i) => {
            const x = 6 + i * 9, y = arcY(x);
            return <path key={i} d={`M${x} ${y} l${(150-x)/100} ${i%4===0 ? 6 : 3.2}`} stroke="currentColor" strokeWidth=".7" />;
          })}
          <path d={`M${dialX} ${arcY(dialX)-4} v10`} stroke="var(--accent)" strokeWidth="2.2" />
        </svg>
        {ready && <input type="range" aria-label="Rotate model" aria-valuetext={frame === 0 || frame === LAST ? label : "Turn frame " + (frame + 1) + " of " + (LAST + 1)} min="0" max={LAST} value={frame}
          onPointerDown={stop} onChange={e => { stop(); setArt(false); paint(e.currentTarget.valueAsNumber); }} />}
        <span>{art ? "Print detail" : ready ? "Drag to turn" : "Front / back"}</span>
      </div>
      <button aria-pressed={!art && frame === LAST} onClick={() => turn(LAST)}>Back</button>
    </div>
  </section>;
}
