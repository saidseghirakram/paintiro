"use client";

import { createContext, useContext, type ReactNode } from "react";
import { SWATCHES, type Swatch } from "./colors-data";

// Static list is only the fallback when no provider is mounted (e.g. isolated previews).
const SwatchesContext = createContext<Swatch[]>(SWATCHES);

export function SwatchesProvider({ swatches, children }: { swatches: Swatch[]; children: ReactNode }) {
  return <SwatchesContext.Provider value={swatches.length ? swatches : SWATCHES}>{children}</SwatchesContext.Provider>;
}

/** The live palette managed in the atelier (Neon `colors` table). */
export function useSwatches(): Swatch[] {
  return useContext(SwatchesContext);
}
