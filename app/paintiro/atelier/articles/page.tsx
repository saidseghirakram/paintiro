import { sql } from "@/lib/db";
import ArticlesClient from "./ArticlesClient";

export default async function ArticlesPage() {
  const articles = await sql`
    SELECT id, slug, cover_url, published_at,
      tag_en, tag_fr, title_en, title_fr, body_en, body_fr
    FROM articles ORDER BY published_at DESC
  `;
  return <ArticlesClient articles={articles as any[]} />;
}
