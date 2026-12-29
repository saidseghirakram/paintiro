/**
 * Solution categories for the public site, read from the `categories` table
 * (edited in the atelier). Static copy in content-sections fills any empty field.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { IconName } from "@/components/ui/Icon";
import type { CategorySlug } from "./catalog-types";
import type { Locale } from "./content";
import { sectionsContent, type SectionsContent } from "./content-sections";
import { sql } from "./db";
import { PRODUCT_DATA, type ProductId } from "./products";

export type SolutionItem = SectionsContent["solutions"]["items"][number];

const isProductId = (id: unknown): id is ProductId =>
  typeof id === "string" && PRODUCT_DATA.some((p) => p.id === id);

export async function getPublicSolutions(locale: Locale): Promise<SolutionItem[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("days");

  const fallback = sectionsContent[locale].solutions.items;
  const rows = await sql`
    SELECT slug, icon, image_url, featured_product_id, title_en, title_fr, text_en, text_fr, details_en, details_fr
    FROM categories
    ORDER BY sort_order, slug
  `;
  if (!rows.length) return fallback;

  return rows.map((r) => {
    const base = fallback.find((f) => f.slug === r.slug);
    const fr = locale === "fr";
    const pick = (en: unknown, frv: unknown, def: string) => ((fr ? frv : en) as string | null)?.trim() || def;
    return {
      // Category slugs are created in the atelier; the static union only lists the original six.
      slug: r.slug as CategorySlug,
      icon: (base?.icon ?? (r.icon as IconName)) as IconName,
      title: pick(r.title_en, r.title_fr, base?.title ?? (r.slug as string)),
      text: pick(r.text_en, r.text_fr, base?.text ?? ""),
      details: pick(r.details_en, r.details_fr, base?.details ?? ""),
      image: (r.image_url as string | null)?.trim() || base?.image || "/solutions/interior.webp",
      // The home Solutions panel renders the product from the hero catalog: only those ids are safe.
      productId: isProductId(r.featured_product_id) ? r.featured_product_id : base?.productId ?? "irovella",
    };
  });
}

/** Content block for the home Solutions section, with live items. */
export async function getSolutionsContent(locale: Locale): Promise<SectionsContent["solutions"]> {
  return { ...sectionsContent[locale].solutions, items: await getPublicSolutions(locale) };
}

export async function categoryExists(slug: string): Promise<boolean> {
  const rows = await sql`SELECT 1 FROM categories WHERE slug = ${slug}`;
  return rows.length > 0;
}
