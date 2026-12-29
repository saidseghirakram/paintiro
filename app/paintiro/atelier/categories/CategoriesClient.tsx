"use client";

import { useState } from "react";
import AtelierModal, { Field, FieldRow, FormActions } from "../_components/AtelierModal";
import { deleteCategory, upsertCategory } from "../_actions";
import { ImageDrop } from "../_components/ImageUpload";

type Mini = { id: string; name: string; image: string | null };
type Category = {
  slug: string; title_en: string; title_fr: string;
  text_en?: string; text_fr?: string; details_en?: string; details_fr?: string;
  image_url?: string; featured_product_id?: string; sort_order: number;
  featured_image?: string | null; products: Mini[];
};
type Product = { id: string; name: string };

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";

// [card tint, accent]
const TONES: [string, string][] = [
  ["#fdebe8", "#E8372C"], ["#fbf0dc", "#d98a2b"], ["#e5f3e8", "#2f8a4a"],
  ["#e4edfa", "#3464b4"], ["#f0e8f7", "#7a4ab4"], ["#f7eee2", "#b5651d"],
];

export default function CategoriesClient({ categories, products }: { categories: Category[]; products: Product[] }) {
  const [modal, setModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const productOptions = products.map((p) => ({ value: p.id, label: p.name }));
  const totalProducts = new Set(categories.flatMap((c) => c.products.map((p) => p.id))).size;

  const open = (c: Category | null) => { setFormError(null); setEditing(c); setModal(true); };

  return (
    <div>
      <style>{CSS}</style>

      <header className="cg-in" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 28 }}>
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#a29e94" }}>Catalog</p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.045em", color: INK }}>
            Categories<sup style={{ fontSize: 22, letterSpacing: "-0.02em", color: RED, marginLeft: 8, verticalAlign: "top", position: "relative", top: 6 }}>{categories.length}</sup>
          </h1>
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "#8f8b82" }}>{totalProducts} products sorted into collections</p>
        </div>
        <button type="button" onClick={() => open(null)} className="cg-new">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          New category
        </button>
      </header>

      <div className="cg-grid">
        {categories.map((c, i) => {
          const [tint, accent] = TONES[i % TONES.length];
          const hero = c.featured_image || c.products.find((p) => p.image)?.image || null;
          const shown = c.products.slice(0, 4);
          const extra = c.products.length - shown.length;
          return (
            <article
              key={c.slug}
              role="button"
              tabIndex={0}
              className="cg-card cg-in"
              style={{ ["--tint" as string]: tint, ["--accent" as string]: accent, ["--i" as string]: Math.min(i, 10) }}
              onClick={() => open(c)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(c); } }}
            >
              <span className="cg-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <span className="cg-disc" aria-hidden />
              {hero && <div className="cg-tin" style={{ backgroundImage: `url(${hero})` }} />}
              <span className="cg-edit">Edit</span>

              <div className="cg-body">
                <code className="cg-slug">{c.slug}</code>
                <h2 className="cg-title">{c.title_en}</h2>
                <p className="cg-fr">{c.title_fr}</p>
                {c.text_en && <p className="cg-text">{c.text_en}</p>}
              </div>

              <div className="cg-foot">
                <div className="cg-stack">
                  {shown.map((p) => (
                    <span key={p.id} title={p.name} style={{ backgroundImage: p.image ? `url(${p.image})` : undefined }} />
                  ))}
                  {extra > 0 && <em>+{extra}</em>}
                </div>
                <span className="cg-count">
                  {c.products.length === 0 ? "Empty shelf" : `${c.products.length} ${c.products.length === 1 ? "product" : "products"}`}
                </span>
              </div>
            </article>
          );
        })}

        <button type="button" className="cg-card cg-ghost cg-in" style={{ ["--i" as string]: Math.min(categories.length, 10) }} onClick={() => open(null)}>
          <span className="plus">+</span>
          <span className="lbl">New category</span>
        </button>
      </div>

      <AtelierModal title={editing ? `Edit — ${editing.slug}` : "New category"} open={modal} onClose={() => setModal(false)} wide>
        <form action={async (fd) => {
          if (!editing) fd.set("_new", "1");
          const r = await upsertCategory(fd);
          if (r.ok) setModal(false); else setFormError(r.error);
        }}>
          <FieldRow>
            <Field label="Slug (web address)" name="slug" value={editing?.slug} required readOnly={!!editing} hint={editing ? `/fr/solutions/${editing.slug} · fixed once created` : "e.g. kitchen → /fr/solutions/kitchen"} />
            <Field label="Featured product" name="featured_product_id" type="select"
              value={editing?.featured_product_id ?? ""} options={productOptions} />
          </FieldRow>
          <FieldRow>
            <Field label="Title (EN)" name="title_en" value={editing?.title_en} required />
            <Field label="Title (FR)" name="title_fr" value={editing?.title_fr} required />
          </FieldRow>
          <FieldRow>
            <Field label="Short text (EN)" name="text_en" type="textarea" value={editing?.text_en ?? ""} rows={2} />
            <Field label="Short text (FR)" name="text_fr" type="textarea" value={editing?.text_fr ?? ""} rows={2} />
          </FieldRow>
          <FieldRow>
            <Field label="Details (EN)" name="details_en" type="textarea" value={editing?.details_en ?? ""} rows={3} />
            <Field label="Details (FR)" name="details_fr" type="textarea" value={editing?.details_fr ?? ""} rows={3} />
          </FieldRow>
          <ImageDrop name="image_url" value={editing?.image_url ?? ""} label="Category image" height={180} fit="cover" />
          <FormActions onCancel={() => setModal(false)} submitLabel={editing ? "Save changes" : "Create category"} error={formError} />
        </form>
        {editing && (
          <div className="cg-danger">
            <div>
              <b>Delete this category</b>
              <span>{editing.products.length ? `Its ${editing.products.length} products stay in the catalog, they just leave this collection.` : "It has no products."}</span>
            </div>
            <button
              type="button"
              disabled={deleting}
              onClick={async () => {
                if (!window.confirm(`Delete the category "${editing.title_en}"? This cannot be undone.`)) return;
                setDeleting(true);
                try {
                  const r = await deleteCategory(editing.slug);
                  if (r.ok) setModal(false); else setFormError(r.error);
                } finally { setDeleting(false); }
              }}
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        )}
      </AtelierModal>
    </div>
  );
}

const CSS = `
@keyframes cgIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.cg-in { animation: cgIn .6s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i, 0) * 50ms); }
.cg-new { display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer; background: ${RED}; color: #fff; font: 700 13.5px 'Inter', sans-serif; padding: 12px 22px; border-radius: 999px; box-shadow: 0 8px 20px rgba(232,55,44,.28); transition: transform .15s, box-shadow .15s; }
.cg-new:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(232,55,44,.34); }

.cg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 18px; }
.cg-card { position: relative; overflow: hidden; min-height: 300px; display: flex; flex-direction: column; justify-content: space-between; text-align: left; padding: 26px 28px 24px; border-radius: 30px; background: var(--tint); cursor: pointer; border: 0; outline: 0; transition: transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s; }
.cg-card:hover, .cg-card:focus-visible { transform: translateY(-5px); box-shadow: 0 22px 40px -18px color-mix(in srgb, var(--accent) 55%, transparent); }
.cg-card:focus-visible { box-shadow: 0 0 0 3px var(--accent); }
.cg-num { position: absolute; left: 14px; bottom: -34px; font-family: ${DISPLAY}; font-size: 190px; font-weight: 800; letter-spacing: -0.07em; line-height: 1; color: var(--accent); opacity: .09; pointer-events: none; user-select: none; }
.cg-disc { position: absolute; right: -46px; top: -30px; width: 250px; height: 250px; border-radius: 50%; background: var(--accent); opacity: .16; transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.cg-card:hover .cg-disc { transform: scale(1.12); }
.cg-tin { position: absolute; right: 14px; top: 12px; width: 150px; height: 190px; background: center / contain no-repeat; transform: rotate(7deg); filter: drop-shadow(0 16px 12px rgba(0,0,0,.18)); transition: transform .45s cubic-bezier(.2,.8,.2,1); pointer-events: none; }
.cg-card:hover .cg-tin { transform: rotate(-3deg) translateY(-8px) scale(1.07); }
.cg-edit { position: absolute; left: 28px; top: 24px; background: ${INK}; color: #fff; font-size: 11px; font-weight: 700; padding: 5px 13px; border-radius: 999px; opacity: 0; transform: translateY(-4px); transition: opacity .2s, transform .2s; }
.cg-card:hover .cg-edit, .cg-card:focus-visible .cg-edit { opacity: 1; transform: none; }
.cg-body { position: relative; margin-top: 44px; max-width: 60%; }
.cg-slug { display: inline-block; font: 700 10.5px 'Inter', monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); background: #fff; border-radius: 6px; padding: 3px 9px; }
.cg-title { margin: 12px 0 0; font-family: ${DISPLAY}; font-size: 25px; overflow-wrap: anywhere; font-weight: 800; line-height: 1; letter-spacing: -0.04em; color: ${INK}; }
.cg-fr { margin: 6px 0 0; font-size: 14px; font-weight: 500; color: rgba(28,28,26,.5); }
.cg-text { margin: 12px 0 0; font-size: 12.5px; line-height: 1.5; color: rgba(28,28,26,.62); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cg-foot { position: relative; display: flex; align-items: center; gap: 12px; margin-top: 22px; }
.cg-stack { display: flex; }
.cg-stack span { width: 36px; height: 36px; margin-left: -10px; border-radius: 50%; background: #fff center / 78% no-repeat; border: 2.5px solid var(--tint); box-shadow: 0 2px 6px rgba(0,0,0,.1); transition: transform .25s cubic-bezier(.2,.8,.2,1); }
.cg-stack span:first-child { margin-left: 0; }
.cg-card:hover .cg-stack span { transform: translateY(-3px); }
.cg-card:hover .cg-stack span:nth-child(2) { transition-delay: 40ms; }
.cg-card:hover .cg-stack span:nth-child(3) { transition-delay: 80ms; }
.cg-card:hover .cg-stack span:nth-child(4) { transition-delay: 120ms; }
.cg-stack em { display: grid; place-items: center; min-width: 36px; height: 36px; margin-left: -10px; padding: 0 6px; border-radius: 50%; background: ${INK}; color: #fff; border: 2.5px solid var(--tint); font: 700 11px 'Inter', sans-serif; font-style: normal; }
.cg-count { font-size: 12.5px; font-weight: 700; color: rgba(28,28,26,.7); }

.cg-ghost { align-items: center; justify-content: center; gap: 10px; background: transparent; border: 2px dashed #ddd6c5; color: #b8b2a2; }
.cg-ghost .plus { font: 300 54px/1 'Inter', sans-serif; transition: transform .3s, color .2s; }
.cg-ghost .lbl { font: 700 13px 'Inter', sans-serif; letter-spacing: .04em; }
.cg-ghost:hover { border-color: ${RED}; color: ${RED}; background: #fff6f5; box-shadow: none; }
.cg-ghost:hover .plus { transform: rotate(90deg); }

.cg-danger { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 18px; padding: 14px 16px; border: 1px solid #f3d2ce; border-radius: 12px; background: #fff7f6; }
.cg-danger div { display: flex; flex-direction: column; gap: 3px; }
.cg-danger b { font-size: 13px; color: ${INK}; }
.cg-danger span { font-size: 12px; color: #8f8b82; }
.cg-danger button { border: 1px solid ${RED}; background: #fff; color: ${RED}; font: 700 12.5px 'Inter', sans-serif; padding: 8px 16px; border-radius: 999px; cursor: pointer; flex: 0 0 auto; }
.cg-danger button:hover { background: ${RED}; color: #fff; }
.cg-danger button:disabled { opacity: .5; cursor: default; }

@media (prefers-reduced-motion: reduce) { .cg-in { animation: none; opacity: 1; } }
@media (max-width: 520px) { .cg-grid { grid-template-columns: 1fr; } .cg-body { max-width: 70%; } }
`;
