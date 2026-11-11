"use client";

/* eslint-disable @next/next/no-img-element -- The portraits are already encoded for display. */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { WORLDS } from "@/lib/collections";

type MannequinSceneProps = {
  active: number;
  back: boolean;
  onSwipe: (direction: -1 | 1) => void;
  onTurn: (back: boolean) => void;
  onReady: () => void;
  onFailure: () => void;
};

type SceneStyle = CSSProperties & Record<`--${string}`, string | number>;

export const mannequinImageFor = (index: number, back: boolean) => {
  const id = WORLDS[index].piece.id;
  const side = back ? "back" : "front";
  return id === "bad-influence" ? `/mannequins/${id}-turn-${side}.webp` : `/mannequins/${id}-${side}.avif`;
};

export function TurnClips({ back }: { back: boolean }) {
  const toBack = useRef<HTMLVideoElement>(null);
  const toFront = useRef<HTMLVideoElement>(null);
  const lastSide = useRef(back);

  useLayoutEffect(() => {
    if (lastSide.current === back) return;
    lastSide.current = back;
    const next = (back ? toBack : toFront).current;
    const previous = (back ? toFront : toBack).current;
    if (!next || !previous) return;

    // Hold the outgoing frame until the other decoder is ready at the same angle.
    const reversing = previous.dataset.visible === "true";
    const start = reversing ? Math.max(0, previous.duration - previous.currentTime - 1 / 30) : 0;
    const frame = next.parentElement!;
    frame.dataset.hold = back ? "front" : "back";
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;
    const finish = () => {
      if (!active) return;
      active = false;
      clearTimeout(timeout);
      next.pause();
      delete next.dataset.visible;
      delete previous.dataset.visible;
      delete frame.dataset.hold;
    };
    const waitForPlayback = () => {
      clearTimeout(timeout);
      timeout = setTimeout(finish, 180);
    };
    const show = () => {
      if (!active || next.seeking || next.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
      clearTimeout(timeout);
      delete previous.dataset.visible;
      next.dataset.visible = "true";
    };
    next.addEventListener("playing", show);
    next.addEventListener("ended", finish);
    next.addEventListener("error", finish);
    next.addEventListener("waiting", waitForPlayback);
    waitForPlayback();
    next.currentTime = start;
    void next.play().catch(finish);
    return () => {
      active = false;
      clearTimeout(timeout);
      next.removeEventListener("playing", show);
      next.removeEventListener("ended", finish);
      next.removeEventListener("error", finish);
      next.removeEventListener("waiting", waitForPlayback);
      next.pause();
      delete frame.dataset.hold;
    };
  }, [back]);

  return <>
    <video className="mannequin-clip" ref={toBack} src="/video/bad-influence-to-back.mp4" preload="auto" muted playsInline disablePictureInPicture aria-hidden />
    <video className="mannequin-clip" ref={toFront} src="/video/bad-influence-to-front.mp4" preload="auto" muted playsInline disablePictureInPicture aria-hidden />
  </>;
}

export function MannequinScene({ active, back, onSwipe, onTurn, onReady, onFailure }: MannequinSceneProps) {
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const lastActive = useRef(active);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const frontImage = useRef<HTMLImageElement>(null);
  const world = WORLDS[active];
  const [allowClips, setAllowClips] = useState(false);
  const [portraitReady, setPortraitReady] = useState(false);

  useLayoutEffect(() => {
    if (lastActive.current === active) return;
    const previous = lastActive.current;
    lastActive.current = active;
    setOutgoing(previous);
    if (timer.current) clearTimeout(timer.current);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => setOutgoing(null), reduced ? 40 : 1500);
  }, [active]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setAllowClips(!motion.matches && !connection?.saveData);
    update();
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    const image = frontImage.current;
    if (!image?.complete) return;
    if (image.naturalWidth > 0) { setPortraitReady(true); onReady(); }
    else onFailure();
  }, [active, onReady, onFailure]);

  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    origin.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    origin.current = null;
    if (Math.abs(dy) > 62 && Math.abs(dy) > Math.abs(dx) * 1.15) onSwipe(dy < 0 ? 1 : -1);
    else if (Math.abs(dx) > 46) onTurn(dx < 0);
  };

  return (
    <div
      className="mannequin-scene"
      role="img"
      aria-label={`${world.piece.name}, ${back ? "back" : "front"} view on a male mannequin. Swipe horizontally to turn and vertically to change piece.`}
      data-transition={outgoing !== null ? "materialising" : "idle"}
      onPointerDown={pointerDown}
      onPointerUp={pointerUp}
      onPointerCancel={() => { origin.current = null; }}
    >
      <div className="mannequin-aura" aria-hidden />
      <div className="mannequin-frame">
        <div className="mannequin-current" key={world.piece.id}>
          <div className="mannequin-turn" data-side={back ? "back" : "front"}>
            {(["front", "back"] as const).map((side) => (
              <img
                ref={side === "front" ? frontImage : undefined}
                className={`mannequin-image mannequin-image-${side}`}
                key={side}
                src={mannequinImageFor(active, side === "back")}
                alt=""
                width={1024}
                height={1536}
                loading="eager"
                decoding="async"
                fetchPriority={side === "front" ? "high" : "auto"}
                onLoad={side === "front" ? () => { setPortraitReady(true); onReady(); } : undefined}
                onError={onFailure}
                draggable={false}
              />
            ))}
            {world.piece.id === "bad-influence" && allowClips && portraitReady && <TurnClips back={back} />}
          </div>
        </div>

        {outgoing !== null && (
          <div className="mannequin-materialisation" key={`${outgoing}-${active}`} aria-hidden>
            <div className="mannequin-outgoing">
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  className="mannequin-shard"
                  key={index}
                  style={{
                    backgroundImage: `url(${mannequinImageFor(outgoing, back)})`,
                    clipPath: `inset(0 ${100 - ((index + 1) * 100) / 8}% 0 ${(index * 100) / 8}%)`,
                    "--shard": index,
                  } as SceneStyle}
                />
              ))}
            </div>
            <div className="mannequin-scan" />
            <div className="mannequin-particles">
              {Array.from({ length: 30 }, (_, index) => (
                <i key={index} style={{
                  left: `${8 + ((index * 37) % 84)}%`,
                  top: `${12 + ((index * 53) % 70)}%`,
                  "--particle-x": `${((index * 29) % 70) - 35}px`,
                  "--particle-y": `${-24 - ((index * 31) % 85)}px`,
                  "--particle-delay": `${(index % 8) * 45}ms`,
                } as SceneStyle} />
              ))}
            </div>
            <span className="mannequin-transition-label">Reconstructing / {world.piece.code}</span>
          </div>
        )}
      </div>
    </div>
  );
}
