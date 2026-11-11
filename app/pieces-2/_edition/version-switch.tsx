"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { defaults, type Surface, type Edition } from "./versions";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("pieces-edition", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pieces-edition", refresh);
  };
}

export function useEdition(surface: Surface) {
  return useSyncExternalStore(subscribe, () => {
    try {
      const value = localStorage.getItem("fs.pieces2.preview." + surface);
      if (value === "studio" || value === "original") return value;
    } catch { /* Private browsing can restrict storage. */ }
    return defaults[surface];
  }, () => defaults[surface]);
}

export function setEdition(surface: Surface, edition: Edition) {
  localStorage.setItem("fs.pieces2.preview." + surface, edition);
  window.dispatchEvent(new Event("pieces-edition"));
}

export function VersionSwitch({surface, original, studio}: {surface: Surface; original: ReactNode; studio: ReactNode}) {
  return useEdition(surface) === "original" ? original : studio;
}

