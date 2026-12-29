import { sql } from "@/lib/db";
import CategoriesClient from "./CategoriesClient";

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    sql`
      SELECT c.slug, c.title_en, c.title_fr, c.text_en, c.text_fr, c.details_en, c.details_fr,
        c.image_url, c.featured_product_id, c.sort_order,
        fp.image_url AS featured_image,
        COALESCE((
          SELECT json_agg(json_build_object('id', p.id, 'name', p.name, 'image', p.image_url) ORDER BY p.sort_order)
          FROM product_categories pc JOIN products p ON p.id = pc.product_id
          WHERE pc.category_slug = c.slug
        ), '[]'::json) AS products
      FROM categories c
      LEFT JOIN products fp ON fp.id = c.featured_product_id
      ORDER BY c.sort_order`,
    sql`SELECT id, name FROM products ORDER BY sort_order`,
  ]);
  return <CategoriesClient categories={categories as any[]} products={products as any[]} />;
}
