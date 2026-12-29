import type { NextRequest } from "next/server";
import { getArticleCards, getArticle, getArticleCount } from "@/lib/articles";
import { DEFAULT_LOCALE, isLocale } from "@/lib/content";

/**
 * GET /api/articles
 *   ?locale=en|fr
 *   ?limit=6         (default 6)
 *   ?slug=...        (fetch a single full article)
 *   ?count=1         (return only the total count)
 */
export async function GET(request: NextRequest) {
  const params     = request.nextUrl.searchParams;
  const rawLocale  = params.get("locale") ?? DEFAULT_LOCALE;
  const locale     = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  if (params.has("count")) {
    const total = await getArticleCount();
    return Response.json({ total });
  }

  const slug = params.get("slug");
  if (slug) {
    const article = await getArticle(slug, locale);
    if (!article) return Response.json({ error: "Article not found" }, { status: 404 });
    return Response.json({ locale, article });
  }

  const limit = Math.min(Number(params.get("limit") ?? 6), 50);
  const articles = await getArticleCards(locale, limit);
  return Response.json({ locale, articles });
}
