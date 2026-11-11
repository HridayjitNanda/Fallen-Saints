"use client";

/* eslint-disable @next/next/no-img-element -- Two registered rasters share a single coordinate space. */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Piece } from "@/lib/pieces";

export function PrintRoom({piece,close}: {piece:Piece;close:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const brush=useRef<{id:number;x:number;y:number}|null>(null);
  const [full,setFull]=useState(false);
  const [ready,setReady]=useState(false);
  const src="/lookbook/"+piece.id+"-print.webp";
  useEffect(()=>{
    const modal=dialog.current!;
    modal.showModal();
    return ()=>modal.close();
  },[]);
  useEffect(()=>{
    let live=true;
    const img=new Image();
    img.onload=()=>{
      const ctx=canvas.current?.getContext("2d");
      if(!ctx || !live) return;
      ctx.drawImage(img,0,0,800,800);
      setReady(true);
    };
    img.src=src;
    return ()=>{live=false;};
  },[src]);
  function paint(e:PointerEvent<HTMLCanvasElement>,begin=false) {
    if(!ready || !e.isPrimary || (begin ? e.button!==0 : brush.current?.id!==e.pointerId)) return;
    const el=e.currentTarget, rect=el.getBoundingClientRect();
    const ctx=el.getContext("2d");
    if(!ctx) return;
    if(begin) el.setPointerCapture(e.pointerId);
    // Both square rasters are cropped identically by object-fit: cover.
    const side=Math.max(rect.width,rect.height);
    const x=(e.clientX-rect.left+(side-rect.width)/2)/side*800;
    const y=(e.clientY-rect.top+(side-rect.height)/2-(e.pointerType==="touch"?14:0))/side*800;
    const prev=begin ? {x,y} : brush.current!;
    ctx.globalCompositeOperation="destination-out";
    ctx.lineWidth=74;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(x+.01,y);ctx.stroke();
    brush.current={id:e.pointerId,x,y};
  }
  return <dialog className="s2-printroom" ref={dialog} aria-labelledby="s2-proof-name" onCancel={close}>
    <header><span className="s2-wordmark">Fallen Saints</span><button aria-label="Close print viewer" onClick={close}>×</button></header>
    <div className="s2-proof"><div className="s2-proof-title"><span className="s2-kicker">Back print</span><h2 id="s2-proof-name">{piece.name}</h2></div>
      <div className="s2-paper" data-full={full}>
        <img src={"/catalogue/linework/"+piece.id+".webp"} alt={piece.name+" print rendered in linework"}/>
        {!ready && !full && <img src={src} alt="" />}
        <canvas width={800} height={800} ref={canvas} aria-label="Brush across the print to reveal its linework" onPointerDown={e=>paint(e,true)} onPointerMove={e=>paint(e)} onLostPointerCapture={()=>{brush.current=null;}}/>
      </div>
      <div className="s2-proof-foot"><i>{full ? "Full drawing" : "Brush to reveal the linework"}</i>
        <button onClick={()=>full ? close() : setFull(true)}>{full ? "Return to model" : "Show full drawing"} <b>↗</b></button></div>
    </div></dialog>;
}
