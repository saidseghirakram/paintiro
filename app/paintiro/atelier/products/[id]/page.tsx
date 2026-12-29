import { sql } from "@/lib/db";
import { notFound } from "next/navigation";
import ProductEditor from "./ProductEditor";

export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const { tab } = await searchParams;

  const isNew = id === "new";

  const [product, translations, highlights, gallery, steps, categories, linked] = await Promise.all([
    isNew ? Promise.resolve([]) : sql`SELECT * FROM products WHERE id=${id}`,
    isNew ? Promise.resolve([]) : sql`SELECT * FROM product_translations WHERE product_id=${id} ORDER BY locale`,
    isNew ? Promise.resolve([]) : sql`SELECT * FROM product_highlights WHERE product_id=${id} ORDER BY sort_order`,
    isNew ? Promise.resolve([]) : sql`SELECT * FROM product_gallery WHERE product_id=${id} ORDER BY sort_order`,
    isNew ? Promise.resolve([]) : sql`SELECT * FROM product_steps WHERE product_id=${id} ORDER BY locale, sort_order`,
    sql`SELECT slug, title_en FROM categories ORDER BY sort_order`,
    isNew ? Promise.resolve([]) : sql`SELECT category_slug FROM product_categories WHERE product_id=${id}`,
  ]);

  if (!isNew && product.length === 0) notFound();

  const p = isNew ? null : { ...product[0], categories: (linked as any[]).map((r) => r.category_slug as string) };
  const trans = (locale: string) => (translations as any[]).find(t => t.locale === locale) ?? null;

  return (
    // Keyed by product: opening another product must start from that product's data, not the previous editor state.
    <ProductEditor
      key={id}
      product={p as any}
      transEn={trans("en")}
      transFr={trans("fr")}
      highlights={highlights as any[]}
      gallery={gallery as any[]}
      steps={steps as any[]}
      categories={categories as any[]}
      isNew={isNew}
      initialTab={tab}
    />
  );
}
