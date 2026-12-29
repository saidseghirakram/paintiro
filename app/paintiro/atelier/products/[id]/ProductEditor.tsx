"use client";
import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  upsertProduct, upsertProductTranslation, deleteProduct,
  addHighlight, deleteHighlight, addGalleryImage, deleteGalleryImage,
  upsertStep, deleteStep,
} from "../../_actions";
import type { ActionResult } from "../../_actions";
import { GalleryDrop, ImageDrop } from "../../_components/ImageUpload";
import { BADGE_OPTIONS, FINISH_OPTIONS, KIND_OPTIONS } from "../../_lib/product-options";

type P = any; // product row from DB
type T = any; // translation row

const TABS = [
  { id: "core",       label: "Core info"     },
  { id: "media",      label: "Images & PDF"  },
  { id: "content",    label: "Content EN/FR" },
  { id: "specs",      label: "Tech specs"    },
  { id: "steps",      label: "Steps"         },
  { id: "highlights", label: "Highlights"    },
];

export default function ProductEditor({
  product, transEn, transFr, highlights, gallery, steps, categories, isNew, initialTab,
}: {
  product: P; transEn: T; transFr: T;
  highlights: any[]; gallery: any[]; steps: any[];
  categories: any[]; isNew: boolean; initialTab?: string;
}) {
  const [tab, setTab] = useState(TABS.some(t => t.id === initialTab) ? initialTab! : "core");
  const [, startTransition] = useTransition();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const pid = product?.id ?? "";

  async function handleCoreSubmit(fd: FormData): Promise<string | null> {
    const r = await upsertProduct(fd);
    if (!r.ok) return r.error;
    // A new product continues straight into its editor (copy, photos, steps…).
    if (isNew) router.push(`/paintiro/atelier/products/${r.id}?tab=content`);
    else router.refresh();
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div style={HDR}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button onClick={() => router.push("/paintiro/atelier/products")} style={BACK_BTN}>
            ← Products
          </button>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "#1c1c1a", margin: 0, letterSpacing: "-0.02em" }}>
              {isNew ? "New product" : product?.name}
            </h1>
            {!isNew && <p style={{ fontSize: 12, color: "#b0aca3", margin: "2px 0 0" }}>{pid}</p>}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {!isNew && (
            <button
              type="button"
              disabled={deleting}
              onClick={async () => {
                if (!window.confirm(`Delete "${product?.name}"? Its texts, steps, highlights, photos and categories are removed too. This cannot be undone.`)) return;
                setDeleting(true);
                const r = await deleteProduct(pid);
                if (r.ok) router.push("/paintiro/atelier/products");
                else { setDeleting(false); window.alert(r.error); }
              }}
              style={{ background: "#fff", border: "1px solid #f0c4c0", color: "#E8372C", borderRadius: 999, padding: "8px 16px", fontSize: 12.5, fontWeight: 700, cursor: deleting ? "wait" : "pointer", opacity: deleting ? 0.6 : 1 }}
            >
              {deleting ? "Deleting…" : "Delete product"}
            </button>
          )}
          {product?.image_url && (
            <div style={{ width: 48, height: 48, borderRadius: 10, background: `url(${product.image_url}) center/contain no-repeat, ${product.accent}`, border: "1px solid #e8e5de" }} />
          )}
        </div>
      </div>

      <div style={LAYOUT}>
        {/* Sidebar tabs */}
        <aside style={SIDEBAR}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ ...TAB_BTN, ...(tab === t.id ? TAB_ACTIVE : {}) }}>
              {t.label}
              {tab === t.id && <span style={TAB_DOT} />}
            </button>
          ))}
        </aside>

        {/* Content */}
        <div style={CONTENT}>
          {tab === "core"       && <CoreTab       product={product}    isNew={isNew} categories={categories} onSubmit={handleCoreSubmit} />}
          {tab === "media"      && <MediaTab      product={product}    gallery={gallery} pid={pid} />}
          {tab === "content"    && !isNew && <ContentTab    transEn={transEn} transFr={transFr} pid={pid} />}
          {tab === "specs"      && !isNew && <SpecsTab      transEn={transEn} transFr={transFr} product={product} pid={pid} />}
          {tab === "steps"      && !isNew && <StepsTab      steps={steps}     pid={pid} />}
          {tab === "highlights" && !isNew && <HighlightsTab highlights={highlights} pid={pid} />}
          {isNew && tab !== "core" && tab !== "media" && (
            <EmptyTab msg="Save the core product info first to unlock this section." />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CORE TAB ────────────────────────────────────────────────────────────────

function CoreTab({ product, isNew, categories, onSubmit }: {
  product: P; isNew: boolean; categories: any[];
  onSubmit: (fd: FormData) => Promise<string | null>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(product?.categories ?? []);

  return (
    <Section title={isNew ? "New product" : "Core information"} desc="Name, type, finish, where it shows on the website, and key figures.">
      <form action={async (fd) => setError(await onSubmit(fd))}>
        {!isNew && <input type="hidden" name="id" value={product?.id} />}
        <input type="hidden" name="categories_present" value="1" />

        {isNew && (
          <div style={{ marginBottom: 18 }}>
            <ImageDrop name="image_url" label="Product image (required)" height={220} />
          </div>
        )}

        <Grid2>
          <F label="Product name" name="name" value={product?.name} required />
          <F label="Paint type" name="kind" type="select" value={product?.kind} options={KIND_OPTIONS} required />
        </Grid2>
        <Grid2>
          <F label="Finish" name="finish" type="select" value={product?.finish} options={FINISH_OPTIONS} required />
          <F label="Badge" name="badge" type="select" value={product?.badge ?? ""} options={BADGE_OPTIONS} hint="Optional label on the product card" />
        </Grid2>

        <Divider label="Show on the website in" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {categories.map(c => {
            const on = selected.includes(c.slug);
            return (
              // A button + hidden field, not a checkbox: React resets the form after each save,
              // which flipped checkboxes back to their first-render state and dropped new picks.
              <button key={c.slug} type="button" role="checkbox" aria-checked={on} data-category={c.slug}
                onClick={() => setSelected(prev => prev.includes(c.slug) ? prev.filter(x => x !== c.slug) : [...prev, c.slug])}
                style={{ ...CAT_LABEL_S, padding: "10px 12px", background: on ? "#fdf1f0" : "#faf9f6", borderColor: on ? "#f3b8b3" : "#e8e5de", textAlign: "left", font: "inherit" }}>
                <span aria-hidden style={{ width: 15, height: 15, flex: "none", borderRadius: 4, display: "grid", placeItems: "center", background: on ? "#E8372C" : "#fff", border: on ? "1px solid #E8372C" : "1px solid #c9c5bc", color: "#fff", fontSize: 11, fontWeight: 800, lineHeight: 1 }}>{on ? "✓" : ""}</span>
                {on && <input type="hidden" name="categories" value={c.slug} />}
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1c1c1a" }}>{c.title_en}</span>
              </button>
            );
          })}
        </div>
        <p style={{ margin: "8px 0 0", fontSize: 12, fontWeight: 600, color: selected.length ? "#8f8b82" : "#b5651d" }}>
          {selected.length
            ? `Appears on: ${categories.filter(c => selected.includes(c.slug)).map(c => c.title_en).join(", ")}`
            : "No category ticked: the product will not appear on any category page."}
        </p>

        <div style={{ marginTop: 18 }}>
          <F label="Pack sizes (comma-separated)" name="sizes" value={(product?.sizes ?? []).join(", ")} hint="4 kg, 18 kg" />
        </div>
        <Divider label="Performance figures" />
        <Grid4>
          <F label="Coverage m²/kg" name="coverage_m2" type="number" value={String(product?.coverage_m2 ?? 10)} />
          <F label="Touch dry (min)" name="touch_dry_min" type="number" value={String(product?.touch_dry_min ?? 30)} />
          <F label="Recoat (hours)" name="recoat_hours" type="number" value={String(product?.recoat_hours ?? 4)} />
          <F label="Coats" name="coats" type="number" value={String(product?.coats ?? 2)} />
        </Grid4>
        <SaveBar label={isNew ? "Create product" : "Save"} error={error} />
      </form>
    </Section>
  );
}

// ─── MEDIA TAB ───────────────────────────────────────────────────────────────

function MediaTab({ product, gallery, pid }: { product: P; gallery: any[]; pid: string }) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <Section title="Main image & PDF" desc="Product cover image and downloadable technical sheet.">
        <form action={async (fd) => { const r = await upsertProduct(fd); setError(r.ok ? null : r.error); }}>
          {product?.id && <input type="hidden" name="id" value={product.id} />}
          <ImageDrop name="image_url" value={product?.image_url ?? ""} label="Main product image" height={260} />
          <div style={{ marginTop: 16 }}>
            <F label="PDF technical sheet URL" name="pdf_url" value={product?.pdf_url ?? ""} hint="Link to hosted PDF" />
          </div>
          <SaveBar label="Save media" error={error} />
        </form>
      </Section>

      {product?.id && (
        <Section title="Gallery" desc="Additional photos shown in the gallery section.">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginBottom: 16 }}>
            {gallery.map(g => (
              <div key={g.id} style={GALLERY_ITEM}>
                <div style={{ height: 90, background: `url(${g.image_url}) center/cover`, borderRadius: "8px 8px 0 0" }} />
                <button
                  type="button"
                  onClick={() => startTransition(async () => { await deleteGalleryImage(g.id); })}
                  style={GALLERY_DEL}>
                  Remove
                </button>
              </div>
            ))}
          </div>
          <GalleryDrop onUploaded={async (url) => { const r = await addGalleryImage(pid, url); if (!r.ok) throw new Error(r.error); }} />
        </Section>
      )}
    </div>
  );
}


// ─── CONTENT TAB ─────────────────────────────────────────────────────────────

function ContentTab({ transEn, transFr, pid }: { transEn: T; transFr: T; pid: string }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
      {(["en", "fr"] as const).map(locale => {
        const t = locale === "en" ? transEn : transFr;
        return (
          <Section key={locale} title={`Content (${locale.toUpperCase()})`} desc={locale === "en" ? "English copy" : "Texte français"}>
            <ActionForm action={upsertProductTranslation}>
              <input type="hidden" name="product_id" value={pid} />
              <input type="hidden" name="locale" value={locale} />
              <F label="Tag / category label" name="tag" value={t?.tag ?? ""} hint="Satin acrylic paint" />
              <F label="Finish label" name="finish_label" value={t?.finish_label ?? ""} hint="Satin, Mat…" />
              <div style={{ marginTop: 14 }}>
                <F label="Tagline" name="tagline" value={t?.tagline ?? ""} hint="Short punchline" />
              </div>
              <div style={{ marginTop: 14 }}>
                <F label="Short description" name="description" type="textarea" rows={3} value={t?.description ?? ""} />
              </div>
              <div style={{ marginTop: 14 }}>
                <F label="About paragraphs (JSON array)" name="about" type="textarea" rows={5}
                  value={t?.about ? JSON.stringify(t.about, null, 2) : '[]'}
                  hint='["Paragraph one.", "Paragraph two."]' />
              </div>
              <SaveBar label={`Save ${locale.toUpperCase()}`} />
            </ActionForm>
          </Section>
        );
      })}
    </div>
  );
}

// ─── SPECS TAB ───────────────────────────────────────────────────────────────

function SpecsTab({ transEn, transFr, product, pid }: { transEn: T; transFr: T; product: P; pid: string }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Section title="Identification specs" desc="Binder type, density, dry extract, VOC.">
        <form action={async (fd) => { const r = await upsertProduct(fd); setError(r.ok ? null : r.error); }}>
          <input type="hidden" name="id" value={pid} />
          <Grid2>
            <F label="Density" name="density" value={product?.density ?? ""} hint="1.32 ± 0.05 kg/L" />
            <F label="Dry extract (by weight)" name="dry_extract" value={product?.dry_extract ?? ""} hint="58 % ± 2" />
          </Grid2>
          <Grid2>
            <F label="VOC content" name="voc" value={product?.voc ?? ""} hint="< 30 g/L" />
            <F label="Coverage range" name="coverage_range" value={product?.coverage_range ?? ""} hint="10 – 12 m²/kg" />
          </Grid2>
          <Grid2>
            <F label="Application temperature" name="temperature" value={product?.temperature ?? ""} hint="+5 °C → +35 °C" />
            <div />
          </Grid2>
          <SaveBar label="Save identification specs" error={error} />
        </form>
      </Section>

      <Section title="Drying & performance" desc="Bilingual spec fields — binder, dilution, cure, resistance, shelf life.">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {(["en", "fr"] as const).map(locale => {
            const t = locale === "en" ? transEn : transFr;
            return (
              <ActionForm key={locale} action={upsertProductTranslation}>
                <input type="hidden" name="product_id" value={pid} />
                <input type="hidden" name="locale" value={locale} />
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#b0aca3", textTransform: "uppercase", margin: "0 0 14px" }}>
                  {locale.toUpperCase()} values
                </p>
                <F label="Binder" name="binder" value={t?.binder ?? ""} hint="Acrylic copolymer in dispersion" />
                <div style={{ marginTop: 12 }}><F label="Dilution" name="dilution" value={t?.dilution ?? ""} hint="5 – 10 % water" /></div>
                <div style={{ marginTop: 12 }}><F label="Full cure" name="full_cure" value={t?.full_cure ?? ""} hint="7 to 10 days" /></div>
                <div style={{ marginTop: 12 }}><F label="Resistance" name="resistance" value={t?.resistance ?? ""} hint="Wet scrub class 1 (ISO 11998)" /></div>
                <div style={{ marginTop: 12 }}><F label="Shelf life" name="shelf_life" value={t?.shelf_life ?? ""} hint="24 months in original pack" /></div>
                <SaveBar label={`Save ${locale.toUpperCase()} specs`} />
              </ActionForm>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

// ─── STEPS TAB ───────────────────────────────────────────────────────────────

function StepsTab({ steps, pid }: { steps: any[]; pid: string }) {
  const [, startTransition] = useTransition();

  const stepsByLocale = (locale: string) => steps.filter(s => s.locale === locale).sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
      {(["en", "fr"] as const).map(locale => (
        <Section key={locale} title={`Steps (${locale.toUpperCase()})`} desc="Application steps shown on the product page.">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
            {stepsByLocale(locale).map(s => (
              <div key={s.id} style={STEP_ROW}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <span style={STEP_NUM}>{s.step_num}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#1c1c1a" }}>{s.title}</span>
                  <button onClick={() => startTransition(async () => { await deleteStep(s.id); })}
                    style={TINY_DEL}>✕</button>
                </div>
                <p style={{ fontSize: 12.5, color: "#6b6760", margin: 0, lineHeight: 1.5 }}>{s.body}</p>
              </div>
            ))}
          </div>

          {[1, 2, 3, 4].filter(n => !stepsByLocale(locale).find(s => s.step_num === String(n).padStart(2, "0"))).map(n => {
            const num = String(n).padStart(2, "0");
            return (
              <ActionForm key={num} action={upsertStep}
                style={{ background: "#faf9f6", border: "1px dashed #e0ddd6", borderRadius: 10, padding: "14px", marginBottom: 10 }}>
                <input type="hidden" name="product_id" value={pid} />
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="step_num" value={num} />
                <input type="hidden" name="sort_order" value={String(n)} />
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#b0aca3", margin: "0 0 10px", textTransform: "uppercase" }}>Step {num}</p>
                <F label="Title" name="title" required hint="Prepare, Apply, Finish…" />
                <div style={{ marginTop: 10 }}>
                  <F label="Description" name="body" type="textarea" rows={2} />
                </div>
                <SaveBar label={`Add step ${num}`} small />
              </ActionForm>
            );
          })}
        </Section>
      ))}
    </div>
  );
}

// ─── HIGHLIGHTS TAB ──────────────────────────────────────────────────────────

function HighlightsTab({ highlights, pid }: { highlights: any[]; pid: string }) {
  const [, startTransition] = useTransition();

  return (
    <Section title="Highlights" desc="4–6 key selling points shown in the hero section.">
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
        {highlights.map(h => (
          <div key={h.id} style={HL_ROW}>
            <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{h.icon}</span>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1c1c1a" }}>{h.label_en}</span>
              <span style={{ fontSize: 12, color: "#b0aca3", marginLeft: 10 }}>{h.label_fr}</span>
            </div>
            <button onClick={() => startTransition(async () => { await deleteHighlight(h.id); })}
              style={TINY_DEL}>✕</button>
          </div>
        ))}
        {highlights.length === 0 && (
          <p style={{ color: "#c0bdb5", fontSize: 13, textAlign: "center", padding: "16px 0" }}>No highlights yet.</p>
        )}
      </div>

      <ActionForm action={addHighlight}
        style={{ background: "#faf9f6", border: "1px solid #e8e5de", borderRadius: 10, padding: "16px" }}>
        <input type="hidden" name="product_id" value={pid} />
        <p style={{ fontSize: 12, fontWeight: 700, color: "#9b9b94", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Add highlight</p>
        <Grid2>
          <F label="Icon (emoji)" name="icon" value="✦" hint="✦ ✓ ◎ ☀ …" />
          <div />
        </Grid2>
        <Grid2>
          <F label="Label (EN)" name="label_en" required />
          <F label="Label (FR)" name="label_fr" hint="Defaults to EN if blank" />
        </Grid2>
        <SaveBar label="Add highlight" small />
      </ActionForm>
    </Section>
  );
}

// ─── CATEGORIES TAB ──────────────────────────────────────────────────────────


// ─── SHARED PRIMITIVES ────────────────────────────────────────────────────────

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={SECTION_S}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#1c1c1a", margin: 0, letterSpacing: "-0.01em" }}>{title}</h2>
        {desc && <p style={{ fontSize: 12.5, color: "#9b9b94", margin: "4px 0 0" }}>{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function EmptyTab({ msg }: { msg: string }) {
  return (
    <div style={{ padding: "52px 24px", textAlign: "center", color: "#c0bdb5", fontSize: 13.5, background: "#fff", border: "1px solid #e8e5de", borderRadius: 14 }}>
      {msg}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0 16px" }}>
      <div style={{ flex: 1, height: 1, background: "#f0ede6" }} />
      <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#c0bdb5" }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: "#f0ede6" }} />
    </div>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>{children}</div>;
}

function Grid4({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 16 }}>{children}</div>;
}

/** Form that shows the action's error message in its SaveBar instead of failing silently. */
const FormError = createContext<string | null>(null);

function ActionForm({ action, children, ...rest }: {
  action: (fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
} & Omit<React.FormHTMLAttributes<HTMLFormElement>, "action">) {
  const [error, setError] = useState<string | null>(null);
  return (
    <form {...rest} action={async (fd) => { const r = await action(fd); setError(r.ok ? null : r.error); }}>
      <FormError.Provider value={error}>{children}</FormError.Provider>
    </form>
  );
}

function SaveBar({ label, small, error: ownError }: { label: string; small?: boolean; error?: string | null }) {
  const contextError = useContext(FormError);
  const error = ownError ?? contextError;
  const { pending } = useFormStatus();
  const [saved, setSaved] = useState(false);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending) {
      wasPending.current = false;
      if (error) return;
      setSaved(true);
      const t = window.setTimeout(() => setSaved(false), 2200);
      return () => window.clearTimeout(t);
    }
    wasPending.current = pending;
  }, [pending, error]);

  const bg = saved ? "#2f8a4a" : "#E8372C";
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12, paddingTop: small ? 10 : 20, marginTop: small ? 0 : 4, borderTop: small ? "none" : "1px solid #f0ede6" }}>
      <span aria-live="polite" style={{ fontSize: 12.5, fontWeight: 600, color: error ? "#E8372C" : "#2f8a4a" }}>{error ?? (saved ? "Saved · live on the website" : "")}</span>
      <button type="submit" disabled={pending} style={{ background: bg, border: "none", borderRadius: 9, padding: small ? "7px 18px" : "10px 24px", fontSize: small ? 12.5 : 13.5, fontWeight: 600, color: "#fff", cursor: pending ? "wait" : "pointer", opacity: pending ? 0.7 : 1, boxShadow: `0 2px 6px ${saved ? "rgba(47,138,74,0.25)" : "rgba(232,55,44,0.25)"}`, transition: "background .2s, opacity .2s" }}>
        {pending ? "Saving…" : saved ? "Saved ✓" : label}
      </button>
    </div>
  );
}

function F({ label, name, type = "text", value, required, hint, options, rows }: {
  label: string; name: string; type?: string; value?: string;
  required?: boolean; hint?: string; options?: { v: string; l: string }[]; rows?: number;
}) {
  const BASE: React.CSSProperties = {
    background: "#fff", border: "1px solid #dddad3",
    borderRadius: 9, padding: "10px 13px",
    color: "#1c1c1a", fontSize: 13.5, outline: "none", width: "100%",
    fontFamily: "inherit", boxSizing: "border-box",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={LABEL_S}>
        {label}{required && <span style={{ color: "#E8372C", marginLeft: 2 }}>*</span>}
      </label>
      {type === "select" && options ? (
        <select name={name} defaultValue={value ?? ""} required={required} style={{ ...BASE, appearance: "auto" }}>
          <option value="">— choose —</option>
          {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea name={name} defaultValue={value} required={required} rows={rows ?? 4}
          style={{ ...BASE, resize: "vertical", lineHeight: 1.6 }} />
      ) : type === "color" ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <input type="color" name={`${name}_picker`} defaultValue={value || "#ffffff"}
            style={{ ...BASE, width: 46, height: 42, padding: 4, cursor: "pointer", flex: "0 0 auto" }} />
          <input type="text" name={name} defaultValue={value}
            style={{ ...BASE, flex: 1 }} placeholder="#rrggbb" />
        </div>
      ) : (
        <input type={type} name={name} defaultValue={value} required={required} style={BASE} />
      )}
      {hint && <span style={{ fontSize: 11.5, color: "#b0aca3" }}>{hint}</span>}
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const HDR: React.CSSProperties = {
  display: "flex", alignItems: "center", justifyContent: "space-between",
  marginBottom: 28, paddingBottom: 20, borderBottom: "1px solid #f0ede6",
};
const BACK_BTN: React.CSSProperties = {
  background: "#fff", border: "1px solid #e0ddd6", borderRadius: 9,
  padding: "7px 14px", fontSize: 12.5, fontWeight: 500, color: "#6b6760",
  cursor: "pointer",
};
const LAYOUT: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "180px 1fr", gap: 24, alignItems: "start",
};
const SIDEBAR: React.CSSProperties = {
  background: "#fff", border: "1px solid #e8e5de", borderRadius: 12,
  padding: "10px 8px", display: "flex", flexDirection: "column", gap: 2,
  position: "sticky", top: 24,
};
const TAB_BTN: React.CSSProperties = {
  display: "flex", alignItems: "center", justifyContent: "space-between",
  padding: "8px 12px", borderRadius: 8, border: "none",
  background: "none", fontSize: 13, fontWeight: 500, color: "#6b6760",
  cursor: "pointer", textAlign: "left", width: "100%",
};
const TAB_ACTIVE: React.CSSProperties = { background: "#fdf1f0", color: "#E8372C", fontWeight: 600 };
const TAB_DOT: React.CSSProperties = { width: 6, height: 6, borderRadius: "50%", background: "#E8372C", flexShrink: 0 };
const CONTENT: React.CSSProperties = { minWidth: 0 };
const SECTION_S: React.CSSProperties = {
  background: "#fff", border: "1px solid #e8e5de", borderRadius: 14,
  padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
};
const LABEL_S: React.CSSProperties = {
  fontSize: 11.5, fontWeight: 600, letterSpacing: "0.04em",
  color: "#6b6760", textTransform: "uppercase",
};
const INPUT_STYLE: React.CSSProperties = {
  background: "#fff", border: "1px solid #dddad3",
  borderRadius: 9, padding: "10px 13px",
  fontSize: 13.5, color: "#1c1c1a", fontFamily: "inherit",
  boxSizing: "border-box", outline: "none",
};
const GALLERY_ITEM: React.CSSProperties = {
  background: "#faf9f6", border: "1px solid #e8e5de", borderRadius: 10, overflow: "hidden",
};
const GALLERY_DEL: React.CSSProperties = {
  width: "100%", padding: "5px", background: "none",
  border: "none", borderTop: "1px solid #f0ede6",
  fontSize: 11.5, color: "#E8372C", cursor: "pointer",
};
const STEP_ROW: React.CSSProperties = {
  background: "#faf9f6", border: "1px solid #e8e5de", borderRadius: 10, padding: "12px 14px",
};
const STEP_NUM: React.CSSProperties = {
  fontSize: 10, fontWeight: 800, letterSpacing: "0.08em",
  background: "#1c1c1a", color: "#fff", borderRadius: 5, padding: "2px 7px",
};
const HL_ROW: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 12,
  background: "#faf9f6", border: "1px solid #e8e5de", borderRadius: 10, padding: "11px 14px",
};
const TINY_DEL: React.CSSProperties = {
  background: "#fff9f8", border: "1px solid #fad5d2",
  borderRadius: 6, width: 26, height: 26, fontSize: 11,
  color: "#E8372C", cursor: "pointer", padding: 0,
  display: "flex", alignItems: "center", justifyContent: "center",
  flexShrink: 0, marginLeft: "auto",
};
const CAT_LABEL_S: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 12,
  padding: "12px 14px", borderRadius: 10, cursor: "pointer",
  border: "1px solid", transition: "all 0.1s",
};
const SAVE_S: React.CSSProperties = {
  background: "#E8372C", border: "none", borderRadius: 9,
  padding: "10px 24px", fontSize: 13.5, fontWeight: 600, color: "#fff",
  cursor: "pointer", boxShadow: "0 2px 6px rgba(232,55,44,0.25)",
};
