/** Values the public site understands (lib/catalog.ts looks them up by key). */
export const PRODUCT_KINDS = ["interior", "ceiling", "facade", "primer", "fixer"] as const;
export const PRODUCT_FINISHES = ["matte", "satin", "velvet", "transparent"] as const;

export const KIND_OPTIONS: { v: (typeof PRODUCT_KINDS)[number]; l: string }[] = [
  { v: "interior", l: "Interior wall paint" },
  { v: "ceiling",  l: "Ceiling paint" },
  { v: "facade",   l: "Façade / exterior paint" },
  { v: "primer",   l: "Primer" },
  { v: "fixer",    l: "Fixer" },
];
export const FINISH_OPTIONS: { v: (typeof PRODUCT_FINISHES)[number]; l: string }[] = [
  { v: "matte",       l: "Matte (Mat)" },
  { v: "satin",       l: "Satin (Satiné)" },
  { v: "velvet",      l: "Velvet (Velours)" },
  { v: "transparent", l: "Transparent" },
];
export const BADGE_OPTIONS = [
  { v: "bestSeller",  l: "Best seller" },
  { v: "new",         l: "New" },
  { v: "recommended", l: "Recommended" },
];
