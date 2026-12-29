import type { NextRequest } from "next/server";
import { getCategoryProducts, type CategorySlug } from "@/lib/catalog";
import { categoryExists } from "@/lib/solutions";
import { DEFAULT_LOCALE, isLocale } from "@/lib/content";
import { sql } from "@/lib/db";

/**
 * GET /api/products
 *   ?locale=en|fr
 *   ?category=interior|exterior|...  (optional filter)
 *
 * Returns all product cards, optionally filtered by category.
 */
export async function GET(request: NextRequest) {
  const params  = request.nextUrl.searchParams;
  const rawLocale   = params.get("locale") ?? DEFAULT_LOCALE;
  const locale      = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const categoryParam = params.get("category") ?? null;

  if (categoryParam) {
    if (!(await categoryExists(categoryParam))) {
      return Response.json({ error: "Unknown category" }, { status: 400 });
    }
    const products = await getCategoryProducts(categoryParam as CategorySlug, locale);
    return Response.json({ locale, category: categoryParam, products });
  }

  // All products (sorted by sort_order)
  const rows = await sql`
    SELECT
      p.id, p.name, p.image_url, p.image_width, p.image_height,
      p.accent, p.badge, p.finish, p.sizes, p.coverage_m2, p.coverage_range,
      pt.tag, pt.tagline, pt.description
    FROM products p
    JOIN product_translations pt ON pt.product_id = p.id AND pt.locale = ${locale}
    ORDER BY p.sort_order
  `;

  return Response.json({ locale, products: rows });
}
