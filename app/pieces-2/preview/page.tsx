"use client";

import Link from "next/link";
import { useState } from "react";
import { setEdition, useEdition } from "../_edition/version-switch";
import type { Surface } from "../_edition/versions";

function Choice({surface}: {surface: Surface}) {
  const selected = useEdition(surface);
  const [error,setError] = useState(false);
  const label = surface === "catalogue" ? "Catalogue" : "Product page";
  return <fieldset style={{borderTop:"1px solid #afa58d",padding:"20px 0"}}>
    <legend>{label}</legend>
    {(["original","studio"] as const).map(value => <label key={value} style={{marginRight:24}}>
      <input type="radio" name={surface} checked={selected === value} onChange={() => {
        try { setEdition(surface,value); setError(false); } catch { setError(true); }
      }} /> {value === "original" ? "Original" : "Redesign"}
    </label>)}
    {error && <p role="alert">Allow browser storage to save this preview.</p>}
  </fieldset>;
}

export default function EditionPreview() {
  return <main style={{maxWidth:650,margin:"auto",padding:"9vh 24px"}}>
    <h1 style={{font:"italic 48px var(--catalogue-serif)"}}>Compare editions</h1>
    <p style={{margin:"12px 0 32px"}}>Choose either version independently. These settings apply in this browser.</p>
    <Choice surface="catalogue" /><Choice surface="product" />
    <nav style={{display:"flex",gap:24, textDecoration:"underline"}}><Link href="/pieces-2">Open catalogue ↗</Link><Link href="/pieces-2/bad-influence">Open product ↗</Link></nav>
  </main>;
}

