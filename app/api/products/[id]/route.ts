import type { NextRequest } from "next/server";
import { getProductDetail, getRelatedProducts } from "@/lib/catalog";
import { DEFAULT_LOCALE, isLocale } from "@/lib/content";

/** GET /api/products/[id]?locale=en|fr */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/products/[id]">
) {
  const { id } = await ctx.params;
  const rawLocale = request.nextUrl.searchParams.get("locale") ?? DEFAULT_LOCALE;
  const locale    = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  const [product, related] = await Promise.all([
    getProductDetail(id, locale),
    getRelatedProducts(id, locale),
  ]);

  if (!product) {
    return Response.json({ error: "Product not found" }, { status: 404 });
  }

  return Response.json({ locale, product, related });
}
