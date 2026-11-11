"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

// The rail supplies its own navigation and uses the shared bag directly.
export function OutsideGarmentRail({ children }: { children: ReactNode }) {
  return useSelectedLayoutSegment() === "pieces" ? null : children;
}
