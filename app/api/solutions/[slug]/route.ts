import type { NextRequest } from "next/server";
import { getCategoryProducts, type CategorySlug } from "@/lib/catalog";
import { DEFAULT_LOCALE, isLocale } from "@/lib/content";
import { categoryExists } from "@/lib/solutions";

/** GET /api/solutions/[slug]?locale=en → products of one solution category. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/solutions/[slug]">) {
  const { slug } = await ctx.params;
  if (!(await categoryExists(slug))) {
    return Response.json({ error: "Unknown category" }, { status: 404 });
  }

  const requested = request.nextUrl.searchParams.get("locale") ?? DEFAULT_LOCALE;
  const locale = isLocale(requested) ? requested : DEFAULT_LOCALE;

  const products = await getCategoryProducts(slug as CategorySlug, locale);
  // Edited live from the atelier: never let a browser or proxy keep an old list.
  return Response.json({ slug, products }, { headers: { "Cache-Control": "no-store" } });
}
