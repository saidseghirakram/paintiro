/**
 * Articles / Journal — DB-backed via Neon PostgreSQL.
 */
import type { Locale } from "./content";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";

export type ArticleCard = {
  id: number;
  slug: string;
  tag: string;
  title: string;
  date: string;
  image: string;
};

export type ArticleFull = ArticleCard & {
  body: string | null;
};

function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === "fr" ? "fr-DZ" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Fetch article cards for the homepage journal section. */
export async function getArticleCards(locale: Locale, limit = 6): Promise<ArticleCard[]> {
  const rows = await sql`
    SELECT id, slug, cover_url, published_at,
      CASE WHEN ${locale} = 'fr' THEN tag_fr   ELSE tag_en   END AS tag,
      CASE WHEN ${locale} = 'fr' THEN title_fr ELSE title_en END AS title
    FROM articles
    ORDER BY published_at DESC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({
    id:    r.id as number,
    slug:  r.slug as string,
    tag:   (r.tag as string) ?? "",
    title: (r.title as string) ?? "",
    date:  formatDate(r.published_at as string, locale),
    image: (r.cover_url as string) ?? "",
  }));
}

/** Fetch a single article by slug (full content). */
export async function getArticle(slug: string, locale: Locale): Promise<ArticleFull | null> {
  const rows = await sql`
    SELECT id, slug, cover_url, published_at,
      CASE WHEN ${locale} = 'fr' THEN tag_fr   ELSE tag_en   END AS tag,
      CASE WHEN ${locale} = 'fr' THEN title_fr ELSE title_en END AS title,
      CASE WHEN ${locale} = 'fr' THEN body_fr  ELSE body_en  END AS body
    FROM articles
    WHERE slug = ${slug}
  `;
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id:    r.id as number,
    slug:  r.slug as string,
    tag:   (r.tag as string) ?? "",
    title: (r.title as string) ?? "",
    date:  formatDate(r.published_at as string, locale),
    image: (r.cover_url as string) ?? "",
    body:  (r.body as string) ?? null,
  };
}

/** Total article count. */
export async function getArticleCount(): Promise<number> {
  const rows = await sql`SELECT COUNT(*) AS n FROM articles`;
  return Number(rows[0]?.n ?? 0);
}

const FALLBACK_COVER = "/frames/frame_0001.webp";

/** Latest articles for the home page journal: cached, refreshed by the atelier on every change. */
export async function getPublicArticleCards(locale: Locale, limit = 8): Promise<ArticleCard[]> {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  const cards = await getArticleCards(locale, limit);
  return cards.map((c) => ({ ...c, image: c.image || FALLBACK_COVER }));
}
