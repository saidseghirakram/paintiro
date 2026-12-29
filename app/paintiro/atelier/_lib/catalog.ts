import "server-only";
import { sql } from "@/lib/db";
import { CHECKS, type CatalogItem } from "./checks";

export async function getCatalogItems(): Promise<CatalogItem[]> {
  const rows = await sql`
    SELECT p.id, p.name, p.kind, p.finish, p.badge, p.image_url, p.sizes, p.coverage_m2, p.coats,
      ARRAY(SELECT category_slug FROM product_categories c WHERE c.product_id = p.id ORDER BY category_slug) AS categories,
      EXISTS (SELECT 1 FROM product_translations t WHERE t.product_id = p.id AND t.locale = 'en' AND COALESCE(t.description, '') <> '') AS has_en,
      EXISTS (SELECT 1 FROM product_translations t WHERE t.product_id = p.id AND t.locale = 'fr' AND COALESCE(t.description, '') <> '') AS has_fr,
      (SELECT COUNT(*) FROM product_highlights h WHERE h.product_id = p.id) AS n_hl,
      (SELECT COUNT(*) FROM product_steps s WHERE s.product_id = p.id) AS n_steps
    FROM products p ORDER BY p.sort_order`;

  return (rows as any[]).map((r) => {
    const categories: string[] = r.categories ?? [];
    const checks = {
      photo: !!r.image_url,
      en: !!r.has_en,
      fr: !!r.has_fr,
      highlights: Number(r.n_hl) >= 3,
      steps: Number(r.n_steps) >= 1,
      category: categories.length > 0,
    };
    return {
      id: r.id,
      name: r.name,
      kind: r.kind,
      finish: r.finish,
      badge: r.badge ?? null,
      image: r.image_url || null,
      sizes: r.sizes ?? [],
      coverage: r.coverage_m2 ?? null,
      coats: r.coats ?? null,
      categories,
      checks,
      done: CHECKS.filter((c) => checks[c.key]).length,
    };
  });
}
