/**
 * Product catalogue — DB-backed via Neon PostgreSQL (server-only).
 * Client components must import types/utilities from "@/lib/catalog-types".
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { IconName } from "@/components/ui/Icon";
import type { Locale } from "./content";
import type { BadgeKey } from "./products";
import { sql } from "./db";

// Re-export everything from catalog-types so server code has one import path.
export type { CategorySlug, ProductCard, ProductDetail, SpecRow } from "./catalog-types";
export { CATEGORY_SLUGS, PRODUCT_IDS, isCategorySlug } from "./catalog-types";

import type { CategorySlug, ProductCard, ProductDetail, SpecRow } from "./catalog-types";

type Finish = "matte" | "satin" | "velvet" | "transparent";
type Kind = "interior" | "ceiling" | "fixer" | "primer" | "facade";

// ---------------------------------------------------------------------------
// Static reference tables (drive application steps — not CMS content)
// ---------------------------------------------------------------------------

type L = Record<Locale, string>;
type Step = { title: L; text: L };

const STEPS: Record<Kind, Step[]> = {
  interior: [
    { title: { en: "Prepare", fr: "Préparer" },   text: { en: "Clean, dust off and fill the holes. Sand glossy surfaces lightly.", fr: "Nettoyer, dépoussiérer et reboucher. Poncer légèrement les fonds brillants." } },
    { title: { en: "Fix", fr: "Fixer" },           text: { en: "Apply FIX-ONE on new or uneven plaster, IROCRYL on powdery walls.", fr: "Appliquer FIX-ONE sur enduit neuf ou irrégulier, IROCRYL sur mur farineux." } },
    { title: { en: "Paint", fr: "Peindre" },       text: { en: "Stir well, then apply a first coat with a 12 mm nap roller.", fr: "Bien mélanger, puis appliquer une première couche au rouleau poils 12 mm." } },
    { title: { en: "Finish", fr: "Finir" },        text: { en: "Apply the second coat crosswise once the recoat time has passed.", fr: "Appliquer la seconde couche en croisant, une fois le délai de recouvrement passé." } },
  ],
  ceiling: [
    { title: { en: "Protect", fr: "Protéger" },   text: { en: "Cover floors and furniture, tape the top of the walls.", fr: "Protéger sols et meubles, masquer le haut des murs." } },
    { title: { en: "Fix", fr: "Fixer" },           text: { en: "Treat stained or absorbent ceilings with FIX-ONE first.", fr: "Traiter d'abord les plafonds tachés ou absorbants avec FIX-ONE." } },
    { title: { en: "Roll", fr: "Rouler" },         text: { en: "Work in strips parallel to the window, wet edge into wet edge.", fr: "Travailler par bandes parallèles à la fenêtre, frais dans frais." } },
    { title: { en: "Cross", fr: "Croiser" },       text: { en: "Second coat perpendicular to the first, for a seamless film.", fr: "Seconde couche perpendiculaire à la première, pour un film sans raccord." } },
  ],
  primer: [
    { title: { en: "Clean", fr: "Nettoyer" },      text: { en: "Remove dust, grease and any flaking paint.", fr: "Éliminer poussière, graisse et peinture écaillée." } },
    { title: { en: "Dilute", fr: "Diluer" },       text: { en: "Add 10 – 20 % water depending on the absorption of the wall.", fr: "Ajouter 10 à 20 % d'eau selon l'absorption du mur." } },
    { title: { en: "Apply", fr: "Appliquer" },     text: { en: "One generous coat with a roller, brush or airless sprayer.", fr: "Une couche généreuse au rouleau, à la brosse ou à l'airless." } },
    { title: { en: "Wait", fr: "Attendre" },       text: { en: "Let it dry 3 hours before the finishing coat.", fr: "Laisser sécher 3 heures avant la couche de finition." } },
  ],
  fixer: [
    { title: { en: "Brush off", fr: "Brosser" },   text: { en: "Brush the wall to remove loose particles.", fr: "Brosser le mur pour retirer les particules instables." } },
    { title: { en: "Dilute", fr: "Diluer" },       text: { en: "Mix 1 part IROCRYL with 3 to 5 parts water.", fr: "Mélanger 1 volume d'IROCRYL avec 3 à 5 volumes d'eau." } },
    { title: { en: "Soak", fr: "Imprégner" },      text: { en: "Apply until the surface stops absorbing, without runs.", fr: "Appliquer jusqu'à saturation du support, sans coulures." } },
    { title: { en: "Paint", fr: "Peindre" },       text: { en: "Paint after 12 hours of drying.", fr: "Peindre après 12 heures de séchage." } },
  ],
  facade: [
    { title: { en: "Wash", fr: "Laver" },          text: { en: "High-pressure wash the façade and treat any moss.", fr: "Laver la façade à haute pression et traiter les mousses." } },
    { title: { en: "Repair", fr: "Réparer" },      text: { en: "Open and fill cracks, then fix with IROCRYL.", fr: "Ouvrir et reboucher les fissures, puis fixer avec IROCRYL." } },
    { title: { en: "First coat", fr: "1re couche" }, text: { en: "Apply diluted 10 % with a long-nap roller.", fr: "Appliquer diluée à 10 % au rouleau poils longs." } },
    { title: { en: "Second coat", fr: "2e couche" }, text: { en: "Apply pure, out of direct sun and rain.", fr: "Appliquer pure, hors plein soleil et hors pluie." } },
  ],
};

const TOOLS: Record<Kind, L> = {
  interior: { en: "Roller, brush, airless", fr: "Rouleau, brosse, airless" },
  ceiling:  { en: "Roller, airless", fr: "Rouleau, airless" },
  primer:   { en: "Roller, brush, airless", fr: "Rouleau, brosse, airless" },
  fixer:    { en: "Wide brush, low-pressure sprayer", fr: "Brosse large, pulvérisateur basse pression" },
  facade:   { en: "Long-nap roller, brush, airless", fr: "Rouleau poils longs, brosse, airless" },
};

const FINISHES: Record<Finish, L> = {
  matte:       { en: "Matt", fr: "Mat" },
  satin:       { en: "Satin", fr: "Satiné" },
  velvet:      { en: "Velvet", fr: "Velours" },
  transparent: { en: "Transparent", fr: "Transparent" },
};

const DESTINATION: Record<Kind, L> = {
  interior: { en: "Interior walls", fr: "Murs intérieurs" },
  ceiling:  { en: "Interior ceilings", fr: "Plafonds intérieurs" },
  primer:   { en: "Interior and exterior walls", fr: "Murs intérieurs et extérieurs" },
  fixer:    { en: "Porous and powdery surfaces", fr: "Supports poreux et farineux" },
  facade:   { en: "Exterior façades", fr: "Façades extérieures" },
};

// Admin-entered values are validated, but never let an unknown key crash a public page.
const asKind = (k: unknown): Kind => (typeof k === "string" && k in TOOLS ? (k as Kind) : "interior");
const asFinish = (f: unknown): Finish => (typeof f === "string" && f in FINISHES ? (f as Finish) : "matte");
const finishLabel = (f: unknown, locale: Locale) => FINISHES[asFinish(f)][locale];

const SPEC_LABELS: Record<Locale, Record<string, string>> = {
  en: {
    identity: "Identification", application: "Application",
    drying: "Drying", performance: "Performance & storage",
    destination: "Use", finish: "Finish", binder: "Binder",
    density: "Density at 20 °C", dryExtract: "Dry extract by weight",
    voc: "VOC content", tools: "Tools", dilution: "Dilution",
    coverage: "Coverage per coat", temperature: "Application temperature",
    coats: "Recommended coats", touchDry: "Touch dry", recoat: "Recoatable after",
    fullCure: "Full cure", resistance: "Resistance", sizes: "Pack sizes",
    shelfLife: "Shelf life", storage: "Storage",
    storageValue: "Away from frost and direct sun, between +5 °C and +35 °C",
  },
  fr: {
    identity: "Identification", application: "Application",
    drying: "Séchage", performance: "Performances & stockage",
    destination: "Destination", finish: "Aspect", binder: "Liant",
    density: "Densité à 20 °C", dryExtract: "Extrait sec en poids",
    voc: "Teneur en COV", tools: "Outils", dilution: "Dilution",
    coverage: "Rendement par couche", temperature: "Température d'application",
    coats: "Couches conseillées", touchDry: "Sec au toucher",
    recoat: "Recouvrable après", fullCure: "Dureté à cœur",
    resistance: "Résistance", sizes: "Conditionnements",
    shelfLife: "Conservation", storage: "Stockage",
    storageValue: "À l'abri du gel et du soleil, entre +5 °C et +35 °C",
  },
};

/** Fetch the live list of product IDs from the DB (for use at build time or in APIs). */
export async function getProductIds(): Promise<string[]> {
  const rows = await sql`SELECT id FROM products ORDER BY sort_order`;
  return rows.map((r) => r.id as string);
}

// ---------------------------------------------------------------------------
// Data-access helpers
// ---------------------------------------------------------------------------

function minutesToLabel(n: number) {
  return n >= 60 ? `${n / 60} h` : `${n} min`;
}

// ---------------------------------------------------------------------------
// getCategoryProducts
// ---------------------------------------------------------------------------
export async function getCategoryProducts(slug: CategorySlug, locale: Locale): Promise<ProductCard[]> {
  const rows = await sql`
    SELECT
      p.id, p.name, p.image_url, p.image_width, p.image_height,
      p.accent, p.badge, p.finish, p.sizes, p.coverage_m2, p.coverage_range
    FROM products p
    JOIN product_categories pc ON pc.product_id = p.id
    WHERE pc.category_slug = ${slug}
    ORDER BY p.sort_order
  `;

  if (!rows.length) return [];

  const ids = rows.map((r) => r.id as string);

  const [transRows, highlightRows, colorRows] = await Promise.all([
    sql`
      SELECT product_id, tag, tagline, description
      FROM product_translations
      WHERE product_id = ANY(${ids}) AND locale = ${locale}
    `,
    sql`
      SELECT product_id, icon, label_en, label_fr
      FROM product_highlights
      WHERE product_id = ANY(${ids})
      ORDER BY sort_order
    `,
    sql`
      SELECT product_id, color_code
      FROM product_colors
      WHERE product_id = ANY(${ids})
    `,
  ]);

  return rows.map((p) => {
    const tr = transRows.find((t) => t.product_id === p.id);
    const hl = highlightRows.filter((h) => h.product_id === p.id);
    const cl = colorRows.filter((c) => c.product_id === p.id).map((c) => c.color_code as string);
    const coverageUnit = (p.coverage_range as string)?.endsWith("/L") ? "m²/L" : "m²/kg";

    return {
      id: p.id as string,
      name: p.name as string,
      image: p.image_url as string,
      width: p.image_width as number,
      height: p.image_height as number,
      accent: p.accent as string,
      badge: (p.badge as BadgeKey) ?? undefined,
      tag: (tr?.tag as string) ?? "",
      tagline: (tr?.tagline as string) ?? "",
      description: (tr?.description as string) ?? "",
      highlights: hl.map((h) => ({
        icon: h.icon as IconName,
        label: (locale === "fr" ? h.label_fr : h.label_en) as string,
      })),
      finish: p.finish as Finish,
      finishLabel: finishLabel(p.finish, locale),
      sizes: p.sizes as string[],
      coverage: p.coverage_m2 as number,
      coverageUnit,
      colors: cl,
    };
  });
}

// ---------------------------------------------------------------------------
// getProductDetail
// ---------------------------------------------------------------------------
export async function getProductDetail(id: string, locale: Locale): Promise<ProductDetail | null> {
  const [productRows, transRows, highlightRows, galleryRows, colorRows, categoryRows] =
    await Promise.all([
      sql`SELECT * FROM products WHERE id = ${id}`,
      sql`SELECT * FROM product_translations WHERE product_id = ${id} AND locale = ${locale}`,
      sql`SELECT * FROM product_highlights WHERE product_id = ${id} ORDER BY sort_order`,
      sql`SELECT image_url FROM product_gallery WHERE product_id = ${id} ORDER BY sort_order`,
      sql`SELECT color_code FROM product_colors WHERE product_id = ${id}`,
      sql`SELECT category_slug FROM product_categories WHERE product_id = ${id}`,
    ]);

  const p = productRows[0];
  // A product saved before its copy is written still renders, with empty text.
  const tr: Record<string, unknown> = transRows[0] ?? {};
  if (!p) return null;

  const kind = asKind(p.kind);
  const finish = asFinish(p.finish);
  const coverageUnit = (p.coverage_range as string)?.endsWith("/L") ? "m²/L" : "m²/kg";
  const t = SPEC_LABELS[locale];

  const specGroups = [
    {
      title: t.identity,
      rows: [
        { label: t.destination, value: DESTINATION[kind][locale] },
        { label: t.finish,      value: FINISHES[finish][locale] },
        { label: t.binder,      value: (tr.binder as string) ?? "" },
        { label: t.density,     value: (p.density as string) ?? "" },
        { label: t.dryExtract,  value: (p.dry_extract as string) ?? "" },
        { label: t.voc,         value: (p.voc as string) ?? "" },
      ],
    },
    {
      title: t.application,
      rows: [
        { label: t.tools,       value: TOOLS[kind][locale] },
        { label: t.dilution,    value: (tr.dilution as string) ?? "" },
        { label: t.coverage,    value: (p.coverage_range as string) ?? "" },
        { label: t.coats,       value: String(p.coats) },
        { label: t.temperature, value: (p.temperature as string) ?? "" },
      ],
    },
    {
      title: t.drying,
      rows: [
        { label: t.touchDry,  value: minutesToLabel(p.touch_dry_min as number) },
        { label: t.recoat,    value: `${p.recoat_hours} h` },
        { label: t.fullCure,  value: (tr.full_cure as string) ?? "" },
      ],
    },
    {
      title: t.performance,
      rows: [
        { label: t.resistance, value: (tr.resistance as string) ?? "" },
        { label: t.sizes,      value: (p.sizes as string[]).join(" · ") },
        { label: t.shelfLife,  value: (tr.shelf_life as string) ?? "" },
        { label: t.storage,    value: t.storageValue },
      ],
    },
  ];

  const model =
    p.model_url && p.model_photo_url
      ? { url: p.model_url as string, photo: p.model_photo_url as string }
      : null;

  const about = Array.isArray(tr.about) ? (tr.about as string[]) : [];

  return {
    id: p.id as string,
    name: p.name as string,
    image: p.image_url as string,
    width: p.image_width as number,
    height: p.image_height as number,
    accent: p.accent as string,
    badge: (p.badge as BadgeKey) ?? undefined,
    tag: (tr.tag as string) ?? "",
    tagline: (tr.tagline as string) ?? "",
    description: (tr.description as string) ?? "",
    highlights: highlightRows.map((h) => ({
      icon: h.icon as IconName,
      label: (locale === "fr" ? h.label_fr : h.label_en) as string,
    })),
    finish,
    finishLabel: FINISHES[finish][locale],
    sizes: p.sizes as string[],
    coverage: p.coverage_m2 as number,
    coverageUnit,
    colors: colorRows.map((c) => c.color_code as string),
    about,
    figures: {
      coverage:  p.coverage_m2 as number,
      touchDry:  p.touch_dry_min as number,
      recoat:    p.recoat_hours as number,
      coats:     p.coats as number,
    },
    specGroups,
    steps: STEPS[kind].map((s) => ({ title: s.title[locale], text: s.text[locale] })),
    gallery: galleryRows.map((g) => g.image_url as string),
    categories: categoryRows.map((c) => c.category_slug as CategorySlug),
    model,
  };
}

// ---------------------------------------------------------------------------
// getRelatedProducts — products sharing at least one category, best match first
// ---------------------------------------------------------------------------
export async function getRelatedProducts(id: string, locale: Locale, limit = 4): Promise<ProductCard[]> {
  const categoryRows = await sql`
    SELECT category_slug FROM product_categories WHERE product_id = ${id}
  `;
  if (!categoryRows.length) return [];

  const slugs = categoryRows.map((r) => r.category_slug as string);

  const relatedRows = await sql`
    SELECT pc.product_id, COUNT(*) AS score
    FROM product_categories pc
    WHERE pc.category_slug = ANY(${slugs}) AND pc.product_id != ${id}
    GROUP BY pc.product_id
    ORDER BY score DESC, pc.product_id
    LIMIT ${limit}
  `;

  if (!relatedRows.length) return [];

  const relatedIds = relatedRows.map((r) => r.product_id as string);

  const [productRows, transRows, highlightRows, colorRows] = await Promise.all([
    sql`SELECT * FROM products WHERE id = ANY(${relatedIds}) ORDER BY sort_order`,
    sql`SELECT * FROM product_translations WHERE product_id = ANY(${relatedIds}) AND locale = ${locale}`,
    sql`SELECT * FROM product_highlights WHERE product_id = ANY(${relatedIds}) ORDER BY sort_order`,
    sql`SELECT product_id, color_code FROM product_colors WHERE product_id = ANY(${relatedIds})`,
  ]);

  return relatedIds.map((rid) => {
    const p = productRows.find((r) => r.id === rid);
    const tr: Record<string, unknown> = transRows.find((r) => r.product_id === rid) ?? {};
    const hl = highlightRows.filter((h) => h.product_id === rid);
    const cl = colorRows.filter((c) => c.product_id === rid).map((c) => c.color_code as string);
    if (!p) return null;
    const coverageUnit = (p.coverage_range as string)?.endsWith("/L") ? "m²/L" : "m²/kg";
    return {
      id: p.id as string,
      name: p.name as string,
      image: p.image_url as string,
      width: p.image_width as number,
      height: p.image_height as number,
      accent: p.accent as string,
      badge: (p.badge as BadgeKey) ?? undefined,
      tag: (tr.tag as string) ?? "",
      tagline: (tr.tagline as string) ?? "",
      description: (tr.description as string) ?? "",
      highlights: hl.map((h) => ({
        icon: h.icon as IconName,
        label: (locale === "fr" ? h.label_fr : h.label_en) as string,
      })),
      finish: p.finish as Finish,
      finishLabel: finishLabel(p.finish, locale),
      sizes: p.sizes as string[],
      coverage: p.coverage_m2 as number,
      coverageUnit,
      colors: cl,
    } as ProductCard;
  }).filter((x): x is ProductCard => x !== null);
}

/** Product sheet for the public site: cached, refreshed by the atelier on every catalog change. */
export async function getPublicProductDetail(id: string, locale: Locale): Promise<ProductDetail | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("days");
  return getProductDetail(id, locale);
}

/** Related products for the public site, cached the same way. */
export async function getPublicRelatedProducts(id: string, locale: Locale): Promise<ProductCard[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("days");
  return getRelatedProducts(id, locale);
}
