/**
 * Color palette — DB-backed async functions (server-only).
 * Client components must import from "@/lib/colors-data" instead.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";

// Re-export types so server code can use a single import path.
export type { ColorFamilyKey, Swatch } from "./colors-data";
export { SWATCHES, COLOR_FAMILIES } from "./colors-data";

import type { ColorFamilyKey, Swatch } from "./colors-data";

/** Fetch the full color palette from the DB. */
export async function getSwatches(): Promise<Swatch[]> {
  const rows = await sql`
    SELECT code, hex, family, name_en, name_fr, popular
    FROM colors
    ORDER BY family, sort_order
  `;
  return rows.map((r) => ({
    code:    r.code as string,
    hex:     r.hex as string,
    family:  r.family as ColorFamilyKey,
    popular: (r.popular as boolean) || undefined,
    name: { en: r.name_en as string, fr: r.name_fr as string },
  }));
}

/** Fetch swatches for a specific color family. */
export async function getSwatchesByFamily(family: ColorFamilyKey): Promise<Swatch[]> {
  const rows = await sql`
    SELECT code, hex, family, name_en, name_fr, popular
    FROM colors
    WHERE family = ${family}
    ORDER BY sort_order
  `;
  return rows.map((r) => ({
    code:    r.code as string,
    hex:     r.hex as string,
    family:  r.family as ColorFamilyKey,
    popular: (r.popular as boolean) || undefined,
    name: { en: r.name_en as string, fr: r.name_fr as string },
  }));
}

/** Fetch a single swatch by code. */
export async function getSwatchByCode(code: string): Promise<Swatch | null> {
  const rows = await sql`
    SELECT code, hex, family, name_en, name_fr, popular
    FROM colors
    WHERE code = ${code}
  `;
  if (!rows.length) return null;
  const r = rows[0];
  return {
    code:    r.code as string,
    hex:     r.hex as string,
    family:  r.family as ColorFamilyKey,
    popular: (r.popular as boolean) || undefined,
    name: { en: r.name_en as string, fr: r.name_fr as string },
  };
}

const FAMILY_ORDER: ColorFamilyKey[] = ["whites", "beiges", "greys", "blues", "greens", "reds"];

/** Palette for the public site: cached, refreshed by the atelier on every color change. */
export async function getPublicSwatches(): Promise<Swatch[]> {
  "use cache";
  cacheTag("colors");
  cacheLife("days");
  const all = await getSwatches();
  const rank = (f: ColorFamilyKey) => { const i = FAMILY_ORDER.indexOf(f); return i === -1 ? 99 : i; };
  // Stable sort keeps each family's sort_order from the query.
  return all.sort((a, b) => rank(a.family) - rank(b.family));
}
