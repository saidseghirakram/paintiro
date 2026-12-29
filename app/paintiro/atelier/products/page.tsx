import { sql } from "@/lib/db";
import { getCatalogItems } from "../_lib/catalog";
import ProductsShelf from "./ProductsShelf";

export default async function ProductsPage() {
  const [items, categories] = await Promise.all([
    getCatalogItems(),
    sql`SELECT slug, title_en AS title FROM categories ORDER BY sort_order, slug`,
  ]);
  return <ProductsShelf items={items} categories={categories as { slug: string; title: string }[]} />;
}
