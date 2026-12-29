"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";
import { PRODUCT_FINISHES, PRODUCT_KINDS } from "../_lib/product-options";

async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect("/paintiro/atelier/connexion");
  return s;
}

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Log the real error, hand the form a sentence the owner can act on. */
function fail(action: string, err: unknown): ActionResult {
  console.error(`[atelier] ${action}`, err);
  const code = (err as { code?: string } | null)?.code;
  if (code === "23505") return { ok: false, error: "Something with this code / slug / id already exists. Use another one." };
  if (code === "23503") return { ok: false, error: "This is still linked to other data (for example a product uses it)." };
  if (code === "23502") return { ok: false, error: "A required field is empty." };
  if (code === "22P02" || code === "22003") return { ok: false, error: "A number or date field has an invalid value." };
  return { ok: false, error: `Could not save: ${err instanceof Error ? err.message : "database error"}` };
}

/** Expire cached public data and the public pages that render it. */
function publish(...tags: string[]) {
  for (const tag of tags) updateTag(tag);
  revalidatePath("/", "layout");
}

// ─── PRODUCTS ───────────────────────────────────────────────────────────────


export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * Create or update a product. Every tab posts only its own fields; a column is
 * written only when its field was submitted, so one tab never blanks another.
 * When the form carries `categories_present`, the product's categories are
 * replaced in the same transaction, so one Save puts everything live.
 */
export async function upsertProduct(formData: FormData): Promise<SaveResult> {
  await requireAdmin();
  const str = (k: string) => ((formData.get(k) as string | null) ?? "").trim();
  const id    = str("id");
  const name  = str("name");
  const kind  = str("kind");
  const finish = str("finish");
  const accent = str("accent") || "#F5F5F5";
  const badge  = str("badge") || null;
  const image_url = str("image_url");
  const sizes = str("sizes").split(",").map(s => s.trim()).filter(Boolean);
  const coverage_m2 = Number(formData.get("coverage_m2")) || 10;
  const touch_dry_min = Number(formData.get("touch_dry_min")) || 30;
  const recoat_hours  = Number(formData.get("recoat_hours")) || 4;
  const coats         = Number(formData.get("coats")) || 2;
  const density       = str("density") || null;
  const dry_extract   = str("dry_extract") || null;
  const voc           = str("voc") || null;
  const coverage_range = str("coverage_range") || null;
  const temperature   = str("temperature") || null;
  const pdf_url       = str("pdf_url") || null;
  const has = (field: string) => formData.has(field);
  const withCategories = has("categories_present");
  const categories = formData.getAll("categories").map(String).filter(Boolean);

  if (has("name") && !name) return { ok: false, error: "The product needs a name." };
  if (has("kind") && !(PRODUCT_KINDS as readonly string[]).includes(kind)) return { ok: false, error: "Choose a paint type." };
  if (has("finish") && !(PRODUCT_FINISHES as readonly string[]).includes(finish)) return { ok: false, error: "Choose a finish." };
  if (has("image_url") && !image_url) return { ok: false, error: "Add a product image before saving." };

  let productId = id;
  try {
    if (id) {
      const updateProduct = sql`
        UPDATE products SET
          name           = CASE WHEN ${has("name")}           THEN ${name}           ELSE name END,
          kind           = CASE WHEN ${has("kind")}           THEN ${kind}           ELSE kind END,
          finish         = CASE WHEN ${has("finish")}         THEN ${finish}         ELSE finish END,
          accent         = CASE WHEN ${has("accent")}         THEN ${accent}         ELSE accent END,
          badge          = CASE WHEN ${has("badge")}          THEN ${badge}          ELSE badge END,
          image_url      = CASE WHEN ${has("image_url")}      THEN ${image_url}      ELSE image_url END,
          sizes          = CASE WHEN ${has("sizes")}          THEN ${sizes}::text[]  ELSE sizes END,
          coverage_m2    = CASE WHEN ${has("coverage_m2")}    THEN ${coverage_m2}    ELSE coverage_m2 END,
          touch_dry_min  = CASE WHEN ${has("touch_dry_min")}  THEN ${touch_dry_min}  ELSE touch_dry_min END,
          recoat_hours   = CASE WHEN ${has("recoat_hours")}   THEN ${recoat_hours}   ELSE recoat_hours END,
          coats          = CASE WHEN ${has("coats")}          THEN ${coats}          ELSE coats END,
          density        = CASE WHEN ${has("density")}        THEN ${density}        ELSE density END,
          dry_extract    = CASE WHEN ${has("dry_extract")}    THEN ${dry_extract}    ELSE dry_extract END,
          voc            = CASE WHEN ${has("voc")}            THEN ${voc}            ELSE voc END,
          coverage_range = CASE WHEN ${has("coverage_range")} THEN ${coverage_range} ELSE coverage_range END,
          temperature    = CASE WHEN ${has("temperature")}    THEN ${temperature}    ELSE temperature END,
          pdf_url        = CASE WHEN ${has("pdf_url")}        THEN ${pdf_url}        ELSE pdf_url END,
          updated_at = NOW()
        WHERE id = ${id}
      `;
      await sql.transaction(withCategories
        ? [
            updateProduct,
            sql`DELETE FROM product_categories WHERE product_id = ${id}`,
            sql`INSERT INTO product_categories (product_id, category_slug)
                SELECT ${id}, s FROM unnest(${categories}::text[]) AS s ON CONFLICT DO NOTHING`,
          ]
        : [updateProduct]);
    } else {
      if (!name) return { ok: false, error: "The product needs a name." };
      if (!image_url) return { ok: false, error: "Add a product image before creating the product." };
      if (!(PRODUCT_KINDS as readonly string[]).includes(kind)) return { ok: false, error: "Choose a paint type." };
      if (!(PRODUCT_FINISHES as readonly string[]).includes(finish)) return { ok: false, error: "Choose a finish." };

      // Unique id from the name: "mon-produit", then "mon-produit-2"…
      const base = slugify(name) || "product";
      const taken = await sql`SELECT id FROM products WHERE id = ${base} OR id LIKE ${base + "-%"}`;
      const ids = new Set(taken.map((r) => r.id as string));
      let n = 1;
      productId = base;
      while (ids.has(productId)) productId = `${base}-${++n}`;

      await sql.transaction([
        sql`
          INSERT INTO products (
            id, name, kind, finish, accent, badge, image_url, sizes,
            coverage_m2, touch_dry_min, recoat_hours, coats,
            density, dry_extract, voc, coverage_range, temperature,
            pdf_url, image_width, image_height, sort_order
          ) VALUES (
            ${productId}, ${name}, ${kind}, ${finish}, ${accent}, ${badge}, ${image_url}, ${sizes}::text[],
            ${coverage_m2}, ${touch_dry_min}, ${recoat_hours}, ${coats},
            ${density}, ${dry_extract}, ${voc}, ${coverage_range}, ${temperature},
            ${pdf_url}, 1000, 1000,
            (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products)
          )
        `,
        // The public product page needs a row per language, even before the copy is written.
        sql`INSERT INTO product_translations (product_id, locale, about) VALUES
              (${productId}, 'en', '[]'::jsonb), (${productId}, 'fr', '[]'::jsonb)
            ON CONFLICT DO NOTHING`,
        sql`INSERT INTO product_categories (product_id, category_slug)
            SELECT ${productId}, s FROM unnest(${categories}::text[]) AS s ON CONFLICT DO NOTHING`,
      ]);
    }
  } catch (err) {
    console.error("[atelier] upsertProduct", err);
    return { ok: false, error: `Could not save: ${err instanceof Error ? err.message : "database error"}` };
  }

  revalidatePath("/paintiro/atelier/products");
  revalidatePath(`/paintiro/atelier/products/${productId}`);
  revalidatePath("/paintiro/atelier");
  publish("catalog");
  return { ok: true, id: productId };
}

export async function upsertProductTranslation(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const product_id = formData.get("product_id") as string;
    const locale     = formData.get("locale") as string;
    const tag        = (formData.get("tag") as string)?.trim() || null;
    const tagline    = (formData.get("tagline") as string)?.trim() || null;
    const description = (formData.get("description") as string)?.trim() || null;
    const about_raw  = (formData.get("about") as string)?.trim() || "[]";
    const binder     = (formData.get("binder") as string)?.trim() || null;
    const dilution   = (formData.get("dilution") as string)?.trim() || null;
    const full_cure  = (formData.get("full_cure") as string)?.trim() || null;
    const resistance = (formData.get("resistance") as string)?.trim() || null;
    const shelf_life   = (formData.get("shelf_life") as string)?.trim() || null;
    const finish_label = (formData.get("finish_label") as string)?.trim() || null;

    let about: string[];
    try { about = JSON.parse(about_raw); } catch { about = [about_raw]; }

    await sql`
      INSERT INTO product_translations (
        product_id, locale, tag, tagline, description, about,
        binder, dilution, full_cure, resistance, shelf_life, finish_label
      ) VALUES (
        ${product_id}, ${locale}, ${tag}, ${tagline}, ${description}, ${JSON.stringify(about)},
        ${binder}, ${dilution}, ${full_cure}, ${resistance}, ${shelf_life}, ${finish_label}
      )
      ON CONFLICT (product_id, locale) DO UPDATE SET
        tag = EXCLUDED.tag, tagline = EXCLUDED.tagline,
        description = EXCLUDED.description, about = EXCLUDED.about,
        binder = EXCLUDED.binder, dilution = EXCLUDED.dilution,
        full_cure = EXCLUDED.full_cure, resistance = EXCLUDED.resistance,
        shelf_life = EXCLUDED.shelf_life, finish_label = EXCLUDED.finish_label
    `;
    revalidatePath("/paintiro/atelier/products");
    publish("catalog");
  } catch (err) {
    return fail("upsertProductTranslation", err);
  }
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await sql`DELETE FROM products WHERE id = ${id}`;
    revalidatePath("/paintiro/atelier/products");
    publish("catalog");
    revalidatePath("/paintiro/atelier");
  } catch (err) {
    return fail("deleteProduct", err);
  }
  return { ok: true };
}


export async function setProductCategories(product_id: string, slugs: string[]): Promise<ActionResult> {
  await requireAdmin();
  try {
    // One transaction: a failure can never leave the product with no categories.
    await sql.transaction([
      sql`DELETE FROM product_categories WHERE product_id = ${product_id}`,
      sql`
        INSERT INTO product_categories (product_id, category_slug)
        SELECT ${product_id}, s FROM unnest(${slugs}::text[]) AS s
        ON CONFLICT DO NOTHING
      `,
    ]);
    revalidatePath("/paintiro/atelier/products");
    revalidatePath(`/paintiro/atelier/products/${product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("setProductCategories", err);
  }
  return { ok: true };
}


// ─── CATEGORIES ─────────────────────────────────────────────────────────────

export async function upsertCategory(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    // Slug is the public URL (/fr/solutions/<slug>): keep it lowercase-ascii.
    const slug = slugify((formData.get("slug") as string) ?? "");
    const title_en   = (formData.get("title_en") as string)?.trim();
    const title_fr   = (formData.get("title_fr") as string)?.trim();
    const text_en    = (formData.get("text_en") as string)?.trim() || null;
    const text_fr    = (formData.get("text_fr") as string)?.trim() || null;
    const details_en = (formData.get("details_en") as string)?.trim() || null;
    const details_fr = (formData.get("details_fr") as string)?.trim() || null;
    const image_url  = (formData.get("image_url") as string)?.trim() || null;
    const featured   = (formData.get("featured_product_id") as string)?.trim() || null;

    if (!slug) return { ok: false, error: "The category needs a slug (its web address)." };
    if (!title_en || !title_fr) return { ok: false, error: "Both titles (EN and FR) are required." };
    if (formData.get("_new")) {
      const exists = await sql`SELECT 1 FROM categories WHERE slug = ${slug}`;
      if (exists.length) return { ok: false, error: `A category with the slug "${slug}" already exists.` };
    }

    await sql`
      INSERT INTO categories (slug, icon, sort_order, image_url, featured_product_id,
        title_en, title_fr, text_en, text_fr, details_en, details_fr)
      VALUES (${slug}, ${slug}, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories), ${image_url}, ${featured},
        ${title_en}, ${title_fr}, ${text_en}, ${text_fr}, ${details_en}, ${details_fr})
      ON CONFLICT (slug) DO UPDATE SET
        title_en = EXCLUDED.title_en, title_fr = EXCLUDED.title_fr,
        text_en = EXCLUDED.text_en, text_fr = EXCLUDED.text_fr,
        details_en = EXCLUDED.details_en, details_fr = EXCLUDED.details_fr,
        image_url = EXCLUDED.image_url, featured_product_id = EXCLUDED.featured_product_id
    `;
    revalidatePath("/paintiro/atelier/categories");
    publish("catalog");
  } catch (err) {
    return fail("upsertCategory", err);
  }
  return { ok: true };
}

export async function deleteCategory(slug: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    // product_categories rows go with it (ON DELETE CASCADE); products themselves stay.
    await sql`DELETE FROM categories WHERE slug = ${slug}`;
    revalidatePath("/paintiro/atelier/categories");
    revalidatePath("/paintiro/atelier/products");
    publish("catalog");
  } catch (err) {
    return fail("deleteCategory", err);
  }
  return { ok: true };
}


// ─── COLORS ─────────────────────────────────────────────────────────────────

export async function upsertColor(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const code    = (formData.get("code") as string)?.trim().toUpperCase();
    const hex     = (formData.get("hex") as string)?.trim();
    const family  = (formData.get("family") as string)?.trim();
    const name_en = (formData.get("name_en") as string)?.trim();
    const name_fr = (formData.get("name_fr") as string)?.trim();
    const popular = formData.get("popular") === "on";

    if (!/^#[0-9a-fA-F]{6}$/.test(hex ?? "")) return { ok: false, error: "The hex value must look like #A1B2C3." };
    if (!code || !name_en || !name_fr) return { ok: false, error: "Code and both names are required." };
    if (formData.get("_new")) {
      const exists = await sql`SELECT name_en FROM colors WHERE code = ${code}`;
      if (exists.length) return { ok: false, error: `Color ${code} already exists (${exists[0].name_en}). Edit it instead or use another code.` };
    }

    await sql`
      INSERT INTO colors (code, hex, family, name_en, name_fr, popular, sort_order)
      VALUES (${code}, ${hex}, ${family}, ${name_en}, ${name_fr}, ${popular},
        (SELECT COALESCE(MAX(sort_order),0)+1 FROM colors WHERE family = ${family}))
      ON CONFLICT (code) DO UPDATE SET
        hex = EXCLUDED.hex, family = EXCLUDED.family,
        name_en = EXCLUDED.name_en, name_fr = EXCLUDED.name_fr,
        popular = EXCLUDED.popular
    `;
    revalidatePath("/paintiro/atelier/colors");
    publish("colors");
  } catch (err) {
    return fail("upsertColor", err);
  }
  return { ok: true };
}

export async function deleteColor(code: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await sql`DELETE FROM colors WHERE code = ${code}`;
    revalidatePath("/paintiro/atelier/colors");
    publish("colors");
  } catch (err) {
    return fail("deleteColor", err);
  }
  return { ok: true };
}

// ─── ARTICLES ───────────────────────────────────────────────────────────────

export async function upsertArticle(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id       = formData.get("id") ? Number(formData.get("id")) : null;
    const slug     = (formData.get("slug") as string)?.trim();
    const cover    = (formData.get("cover_url") as string)?.trim() || null;
    const pub      = (formData.get("published_at") as string)?.trim() || new Date().toISOString();
    const tag_en   = (formData.get("tag_en") as string)?.trim() || null;
    const tag_fr   = (formData.get("tag_fr") as string)?.trim() || null;
    const title_en = (formData.get("title_en") as string)?.trim();
    const title_fr = (formData.get("title_fr") as string)?.trim();
    const body_en  = (formData.get("body_en") as string)?.trim() || null;
    const body_fr  = (formData.get("body_fr") as string)?.trim() || null;

    if (id) {
      await sql`
        UPDATE articles SET
          slug = ${slug}, cover_url = ${cover}, published_at = ${pub},
          tag_en = ${tag_en}, tag_fr = ${tag_fr},
          title_en = ${title_en}, title_fr = ${title_fr},
          body_en = ${body_en}, body_fr = ${body_fr}
        WHERE id = ${id}
      `;
    } else {
      await sql`
        INSERT INTO articles (slug, cover_url, published_at, tag_en, tag_fr, title_en, title_fr, body_en, body_fr)
        VALUES (${slug}, ${cover}, ${pub}, ${tag_en}, ${tag_fr}, ${title_en}, ${title_fr}, ${body_en}, ${body_fr})
      `;
    }
    revalidatePath("/paintiro/atelier/articles");
    publish("articles");
  } catch (err) {
    return fail("upsertArticle", err);
  }
  return { ok: true };
}


export async function deleteArticle(id: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    await sql`DELETE FROM articles WHERE id = ${id}`;
    revalidatePath("/paintiro/atelier/articles");
    publish("articles");
  } catch (err) {
    return fail("deleteArticle", err);
  }
  return { ok: true };
}


// ─── DISTRIBUTORS ────────────────────────────────────────────────────────────

export async function upsertDistributor(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id      = (formData.get("id") as string)?.trim();
    const wilaya  = Number(formData.get("wilaya"));
    const name    = (formData.get("name") as string)?.trim();
    const city    = (formData.get("city") as string)?.trim();
    const address = (formData.get("address") as string)?.trim();
    const phone   = (formData.get("phone") as string)?.trim() || null;
    const type    = (formData.get("type") as string)?.trim();
    const lat     = formData.get("lat") ? Number(formData.get("lat")) : null;
    const lng     = formData.get("lng") ? Number(formData.get("lng")) : null;

    await sql`
      INSERT INTO distributors (id, wilaya, name, city, address, phone, type, lat, lng)
      VALUES (${id}, ${wilaya}, ${name}, ${city}, ${address}, ${phone}, ${type}, ${lat}, ${lng})
      ON CONFLICT (id) DO UPDATE SET
        wilaya = EXCLUDED.wilaya, name = EXCLUDED.name, city = EXCLUDED.city,
        address = EXCLUDED.address, phone = EXCLUDED.phone, type = EXCLUDED.type,
        lat = EXCLUDED.lat, lng = EXCLUDED.lng
    `;
    revalidatePath("/paintiro/atelier/distributors");
    publish("distributors");
  } catch (err) {
    return fail("upsertDistributor", err);
  }
  return { ok: true };
}

export async function deleteDistributor(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await sql`DELETE FROM distributors WHERE id = ${id}`;
    revalidatePath("/paintiro/atelier/distributors");
    publish("distributors");
  } catch (err) {
    return fail("deleteDistributor", err);
  }
  return { ok: true };
}

// ─── HIGHLIGHTS ──────────────────────────────────────────────────────────────

export async function addHighlight(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const product_id = formData.get("product_id") as string;
    const icon       = (formData.get("icon") as string)?.trim() || "✦";
    const label_en   = (formData.get("label_en") as string)?.trim();
    const label_fr   = (formData.get("label_fr") as string)?.trim() || label_en;

    await sql`
      INSERT INTO product_highlights (product_id, icon, label_en, label_fr, sort_order)
      VALUES (${product_id}, ${icon}, ${label_en}, ${label_fr},
        (SELECT COALESCE(MAX(sort_order),0)+1 FROM product_highlights WHERE product_id=${product_id}))
    `;
    revalidatePath(`/paintiro/atelier/products/${product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("addHighlight", err);
  }
  return { ok: true };
}


export async function deleteHighlight(id: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    const rows = await sql`SELECT product_id FROM product_highlights WHERE id=${id}`;
    await sql`DELETE FROM product_highlights WHERE id=${id}`;
    if (rows[0]) revalidatePath(`/paintiro/atelier/products/${rows[0].product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("deleteHighlight", err);
  }
  return { ok: true };
}

// ─── GALLERY ─────────────────────────────────────────────────────────────────

export async function addGalleryImage(product_id: string, image_url: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await sql`
      INSERT INTO product_gallery (product_id, image_url, sort_order)
      VALUES (${product_id}, ${image_url},
        (SELECT COALESCE(MAX(sort_order),0)+1 FROM product_gallery WHERE product_id=${product_id}))
    `;
    revalidatePath(`/paintiro/atelier/products/${product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("addGalleryImage", err);
  }
  return { ok: true };
}

export async function deleteGalleryImage(id: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    const rows = await sql`SELECT product_id FROM product_gallery WHERE id=${id}`;
    await sql`DELETE FROM product_gallery WHERE id=${id}`;
    if (rows[0]) revalidatePath(`/paintiro/atelier/products/${rows[0].product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("deleteGalleryImage", err);
  }
  return { ok: true };
}


// ─── STEPS ───────────────────────────────────────────────────────────────────

export async function upsertStep(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const product_id = formData.get("product_id") as string;
    const locale     = formData.get("locale") as string;
    const step_num   = (formData.get("step_num") as string)?.trim();
    const title      = (formData.get("title") as string)?.trim();
    const body       = (formData.get("body") as string)?.trim() || "";
    const sort_order = Number(formData.get("sort_order") ?? 0);

    await sql`
      INSERT INTO product_steps (product_id, locale, step_num, title, body, sort_order)
      VALUES (${product_id}, ${locale}, ${step_num}, ${title}, ${body}, ${sort_order})
      ON CONFLICT (product_id, locale, step_num) DO UPDATE SET
        title = EXCLUDED.title, body = EXCLUDED.body, sort_order = EXCLUDED.sort_order
    `;
    revalidatePath(`/paintiro/atelier/products/${product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("upsertStep", err);
  }
  return { ok: true };
}


export async function deleteStep(id: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    const rows = await sql`SELECT product_id FROM product_steps WHERE id=${id}`;
    await sql`DELETE FROM product_steps WHERE id=${id}`;
    if (rows[0]) revalidatePath(`/paintiro/atelier/products/${rows[0].product_id}`);
    publish("catalog");
  } catch (err) {
    return fail("deleteStep", err);
  }
  return { ok: true };
}

// ─── AUTH ────────────────────────────────────────────────────────────────────

export async function logoutAction() {
  const { deleteSession } = await import("@/lib/session");
  await deleteSession();
  redirect("/paintiro/atelier/connexion");
}
