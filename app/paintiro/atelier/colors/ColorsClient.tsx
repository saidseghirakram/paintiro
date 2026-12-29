"use client";

import { useMemo, useRef, useState } from "react";
import AtelierModal, { FieldRow, FormActions } from "../_components/AtelierModal";
import { upsertColor, deleteColor } from "../_actions";

type Color = { code: string; hex: string; family: string; name_en: string; name_fr: string; popular: boolean };

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";

const FAMILIES = ["whites", "beiges", "greys", "blues", "greens", "reds"];
const FAMILY_DOT: Record<string, string> = {
  whites: "#ece8de", beiges: "#d4b896", greys: "#9b9b9b", blues: "#4a7ec4", greens: "#4a9e5a", reds: "#c43a30",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function lightness(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
const onColor = (hex: string) => (lightness(hex) > 0.62 ? "rgba(28,28,26,.7)" : "rgba(255,255,255,.85)");

export default function ColorsClient({ colors }: { colors: Color[] }) {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Color | null>(null);
  const [family, setFamily] = useState("all");
  const [popularOnly, setPopularOnly] = useState(false);
  const [q, setQ] = useState("");

  const needle = q.trim().toLowerCase();
  const filtered = useMemo(
    () => colors.filter((c) =>
      (family === "all" || c.family === family) &&
      (!popularOnly || c.popular) &&
      (!needle || `${c.code} ${c.name_en} ${c.name_fr} ${c.hex}`.toLowerCase().includes(needle))),
    [colors, family, popularOnly, needle],
  );

  const families = useMemo(() => {
    const known = FAMILIES.filter((f) => colors.some((c) => c.family === f));
    const extra = [...new Set(colors.map((c) => c.family))].filter((f) => !FAMILIES.includes(f));
    return [...known, ...extra];
  }, [colors]);

  const ribbon = useMemo(
    () => [...filtered].sort((a, b) => families.indexOf(a.family) - families.indexOf(b.family) || lightness(b.hex) - lightness(a.hex)),
    [filtered, families],
  );
  const groups = families.map((f) => ({ f, rows: filtered.filter((c) => c.family === f) })).filter((g) => g.rows.length);
  const popular = colors.filter((c) => c.popular).length;

  const open = (c: Color | null) => { setEditing(c); setModal(true); };
  async function remove(c: Color) {
    if (!confirm(`Delete color ${c.code} · ${c.name_en}?`)) return;
    const r = await deleteColor(c.code);
    if (!r.ok) window.alert(r.error);
  }

  return (
    <div>
      <style>{CSS}</style>

      <header className="cl-in" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 24 }}>
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#a29e94" }}>Catalog</p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.045em", color: INK }}>
            Colors<sup style={{ fontSize: 22, letterSpacing: "-0.02em", color: RED, marginLeft: 8, verticalAlign: "top", position: "relative", top: 6 }}>{colors.length}</sup>
          </h1>
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "#8f8b82" }}>{families.length} families · {popular} marked popular</p>
        </div>
        <button type="button" className="cl-new" onClick={() => open(null)}>
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          New color
        </button>
      </header>

      {/* Spectrum ribbon */}
      {ribbon.length > 0 && (
        <div className="cl-ribbon cl-in" style={{ animationDelay: "0.05s" }} aria-label="Spectrum of all colors">
          {ribbon.map((c) => (
            <button key={c.code} type="button" className="cl-seg" style={{ background: c.hex, color: onColor(c.hex) }} onClick={() => open(c)} title={`${c.code} · ${c.name_en}`}>
              <span>{c.code}</span>
            </button>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="cl-in" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", margin: "22px 0", animationDelay: "0.1s" }}>
        <label className="cl-search">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="6.5" cy="6.5" r="4.7" stroke="currentColor" strokeWidth="1.5" /><path d="M10 10l3.2 3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, name or hex" />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search">×</button>}
        </label>

        <div className="cl-pills">
          <button type="button" className={family === "all" ? "on" : ""} onClick={() => setFamily("all")}>All <b>{colors.length}</b></button>
          {families.map((f) => (
            <button key={f} type="button" className={family === f ? "on" : ""} onClick={() => setFamily(f)}>
              <i style={{ background: FAMILY_DOT[f] ?? "#bbb" }} />{cap(f)} <b>{colors.filter((c) => c.family === f).length}</b>
            </button>
          ))}
        </div>

        <button type="button" className={`cl-toggle${popularOnly ? " on" : ""}`} onClick={() => setPopularOnly((v) => !v)} aria-pressed={popularOnly}>
          <span>★</span> Popular <b>{popular}</b>
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="cl-empty">
          <div style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: INK }}>No chip matches</div>
          <p style={{ margin: "6px 0 18px", fontSize: 13.5, color: "#9b9b94" }}>Try another search or family.</p>
          <button type="button" className="cl-clear" onClick={() => { setQ(""); setFamily("all"); setPopularOnly(false); }}>Clear filters</button>
        </div>
      ) : (
        groups.map((g, gi) => (
          <section key={g.f} className="cl-group cl-in" style={{ animationDelay: `${0.14 + gi * 0.05}s` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
              <span className="cl-dot" style={{ background: FAMILY_DOT[g.f] ?? "#bbb" }} />
              <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>{cap(g.f)}</h2>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#a29e94" }}>{g.rows.length} {g.rows.length === 1 ? "chip" : "chips"}</span>
            </div>
            <div className="cl-grid">
              {g.rows.map((c) => (
                <article
                  key={c.code}
                  role="button"
                  tabIndex={0}
                  className="cl-chip"
                  onClick={() => open(c)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(c); } }}
                >
                  <div className="cl-swatch" style={{ background: c.hex, color: onColor(c.hex) }}>
                    <span className="cl-hole" />
                    {c.popular && <span className="cl-star">★ Popular</span>}
                    <span className="cl-hex">{c.hex.toUpperCase()}</span>
                    <div className="cl-tools">
                      <span aria-hidden>Edit</span>
                      <button type="button" aria-label={`Delete ${c.code}`} onClick={(e) => { e.stopPropagation(); remove(c); }}>
                        <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2.5 4h9M5.5 4V2.7h3V4M3.7 4l.5 7.3h5.6l.5-7.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    </div>
                  </div>
                  <div className="cl-label">
                    <div className="cl-code">{c.code}</div>
                    <div className="cl-name">{c.name_en}</div>
                    <div className="cl-fr">{c.name_fr}</div>
                  </div>
                </article>
              ))}
              {gi === groups.length - 1 && !needle && (
                <button type="button" className="cl-chip cl-ghost" onClick={() => open(null)}>
                  <span className="plus">+</span>
                  <span className="lbl">New color</span>
                </button>
              )}
            </div>
          </section>
        ))
      )}

      <AtelierModal title={editing ? `Edit — ${editing.code}` : "New color"} open={modal} onClose={() => setModal(false)}>
        <ColorForm editing={editing} onClose={() => setModal(false)} />
      </AtelierModal>
    </div>
  );
}

function ColorForm({ editing, onClose }: { editing: Color | null; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [hex, setHex] = useState(editing?.hex ?? "#ffffff");
  const pickerRef = useRef<HTMLInputElement>(null);

  function fromText(v: string) {
    if (/^#[0-9a-fA-F]{6}$/.test(v)) setHex(v);
    else if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      const [, r, g, b] = v.match(/^#(.)(.)(.)/) ?? [];
      if (r && g && b) setHex(`#${r}${r}${g}${g}${b}${b}`);
    }
  }

  return (
    <form action={async (fd) => {
      if (!editing) fd.set("_new", "1");
      const r = await upsertColor(fd);
      if (r.ok) onClose(); else setError(r.error);
    }}>
      <div
        onClick={() => pickerRef.current?.click()}
        style={{ position: "relative", height: 130, marginBottom: 18, borderRadius: 18, background: hex, border: "1px solid rgba(0,0,0,0.08)", cursor: "pointer", color: onColor(hex), overflow: "hidden" }}
      >
        <span style={{ position: "absolute", top: 10, left: "50%", marginLeft: -6, width: 12, height: 12, borderRadius: "50%", background: "#fff", boxShadow: "inset 0 1px 3px rgba(0,0,0,.25)" }} />
        <span style={{ position: "absolute", left: 18, bottom: 14, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em" }}>{hex.toUpperCase()}</span>
        <span style={{ position: "absolute", right: 16, bottom: 16, fontSize: 11.5, fontWeight: 700, opacity: 0.8 }}>Click to pick</span>
        <input ref={pickerRef} type="color" value={hex} onChange={(e) => setHex(e.target.value)} style={{ position: "absolute", opacity: 0, width: 0, height: 0 }} />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={LABEL}>Hex value</label>
        <input name="hex" value={hex} onChange={(e) => fromText(e.target.value)}
          onBlur={(e) => { if (!/^#[0-9a-fA-F]{6}$/.test(e.target.value)) setHex(editing?.hex ?? "#ffffff"); }}
          style={{ ...INPUT, fontFamily: "monospace", letterSpacing: "0.08em" }} placeholder="#rrggbb" required />
      </div>

      <FieldRow>
        <div>
          <label style={LABEL}>Code <span style={{ color: RED }}>*</span></label>
          <input name="code" defaultValue={editing?.code} required style={INPUT} placeholder="PT-101" />
        </div>
        <div>
          <label style={LABEL}>Family <span style={{ color: RED }}>*</span></label>
          <select name="family" defaultValue={editing?.family ?? ""} required style={{ ...INPUT, appearance: "auto" }}>
            <option value="">— choose —</option>
            {FAMILIES.map((f) => <option key={f} value={f}>{cap(f)}</option>)}
          </select>
        </div>
      </FieldRow>
      <FieldRow>
        <div>
          <label style={LABEL}>Name (EN) <span style={{ color: RED }}>*</span></label>
          <input name="name_en" defaultValue={editing?.name_en} required style={INPUT} />
        </div>
        <div>
          <label style={LABEL}>Name (FR) <span style={{ color: RED }}>*</span></label>
          <input name="name_fr" defaultValue={editing?.name_fr} required style={INPUT} />
        </div>
      </FieldRow>

      <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 13px", background: "#fff", border: "1px solid #dddad3", borderRadius: 9, cursor: "pointer", marginBottom: 4 }}>
        <input type="checkbox" name="popular" defaultChecked={editing?.popular} style={{ accentColor: RED, width: 16, height: 16 }} />
        <span style={{ fontSize: 13.5, color: INK }}>Mark as popular</span>
      </label>

      <FormActions onCancel={onClose} submitLabel={editing ? "Save changes" : "Add color"} error={error} />
    </form>
  );
}

const LABEL: React.CSSProperties = { display: "block", fontSize: 11.5, fontWeight: 600, letterSpacing: "0.04em", color: "#6b6760", textTransform: "uppercase", marginBottom: 5 };
const INPUT: React.CSSProperties = { display: "block", width: "100%", background: "#fff", border: "1px solid #dddad3", borderRadius: 9, padding: "10px 13px", fontSize: 13.5, color: INK, fontFamily: "inherit", outline: "none", boxSizing: "border-box" };

const CSS = `
@keyframes clIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.cl-in { animation: clIn .6s cubic-bezier(.2,.8,.2,1) both; }
.cl-new { display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer; background: ${RED}; color: #fff; font: 700 13.5px 'Inter', sans-serif; padding: 12px 22px; border-radius: 999px; box-shadow: 0 8px 20px rgba(232,55,44,.28); transition: transform .15s, box-shadow .15s; }
.cl-new:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(232,55,44,.34); }

.cl-ribbon { display: flex; height: 104px; border-radius: 28px; overflow: hidden; box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 18px 34px -22px rgba(0,0,0,.35); }
.cl-seg { flex: 1; min-width: 0; border: 0; padding: 0; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; transition: flex .4s cubic-bezier(.2,.8,.2,1); }
.cl-seg span { font: 800 10px 'Inter', sans-serif; letter-spacing: .06em; padding-bottom: 10px; opacity: 0; transform: translateY(4px); transition: opacity .2s, transform .2s; white-space: nowrap; }
.cl-seg:hover { flex: 5; }
.cl-seg:hover span { opacity: 1; transform: none; }

.cl-search { display: flex; align-items: center; gap: 9px; height: 42px; padding: 0 16px; min-width: 250px; background: #fff; border: 1px solid #e7e2d6; border-radius: 999px; color: #a29e94; transition: border-color .15s, box-shadow .15s; }
.cl-search:focus-within { border-color: ${RED}; box-shadow: 0 0 0 4px rgba(232,55,44,.1); color: ${RED}; }
.cl-search input { flex: 1; border: 0; outline: 0; background: transparent; font: 500 13.5px 'Inter', sans-serif; color: ${INK}; }
.cl-search button { border: 0; background: #f0ede6; color: #8f8b82; width: 20px; height: 20px; border-radius: 50%; cursor: pointer; line-height: 1; font-size: 14px; }
.cl-pills { display: flex; gap: 4px; padding: 4px; background: #ebe7dc; border-radius: 999px; flex-wrap: wrap; }
.cl-pills button { display: inline-flex; align-items: center; gap: 7px; border: 0; background: transparent; font: 600 12.5px 'Inter', sans-serif; color: #6b6760; padding: 8px 14px; border-radius: 999px; cursor: pointer; transition: background .15s, color .15s; }
.cl-pills button i { width: 10px; height: 10px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); }
.cl-pills button b { font-weight: 700; color: #a29e94; }
.cl-pills button:hover { color: ${INK}; }
.cl-pills button.on { background: #fff; color: ${INK}; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
.cl-pills button.on b { color: ${RED}; }
.cl-toggle { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 16px; border-radius: 999px; border: 1px solid #e7e2d6; background: #fff; font: 600 12.5px 'Inter', sans-serif; color: #6b6760; cursor: pointer; transition: all .15s; }
.cl-toggle span { color: #d3cdbf; transition: color .15s; }
.cl-toggle b { color: #a29e94; }
.cl-toggle.on { background: ${INK}; border-color: ${INK}; color: #fff; }
.cl-toggle.on span { color: #ffc44d; }
.cl-toggle.on b { color: rgba(255,255,255,.6); }

.cl-group { background: #fff; border: 1px solid #ece8de; border-radius: 28px; padding: 24px 28px 28px; margin-bottom: 18px; }
.cl-dot { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); align-self: center; }
.cl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); gap: 20px 18px; }

.cl-chip { position: relative; display: block; text-align: left; cursor: pointer; border: 0; padding: 0; background: #fff; border-radius: 18px; outline: 0; box-shadow: 0 0 0 1px #ece8de, 0 8px 18px -12px rgba(0,0,0,.25); transition: transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s; }
.cl-chip:hover, .cl-chip:focus-visible { transform: translateY(-7px) rotate(-1.2deg); box-shadow: 0 0 0 1px #e2dccd, 0 24px 30px -16px rgba(0,0,0,.34); }
.cl-chip:focus-visible { box-shadow: 0 0 0 3px ${RED}; }
.cl-swatch { position: relative; height: 138px; border-radius: 18px 18px 0 0; box-shadow: inset 0 -1px 0 rgba(0,0,0,.06); }
.cl-hole { position: absolute; top: 11px; left: 50%; margin-left: -6px; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: inset 0 1px 3px rgba(0,0,0,.28); }
.cl-star { position: absolute; top: 10px; right: 10px; background: #fff; color: ${RED}; font: 800 9px 'Inter', sans-serif; letter-spacing: .06em; text-transform: uppercase; padding: 4px 8px; border-radius: 999px; box-shadow: 0 3px 8px rgba(0,0,0,.14); }
.cl-hex { position: absolute; left: 14px; bottom: 11px; font: 700 11.5px ui-monospace, 'SFMono-Regular', Menlo, monospace; letter-spacing: .06em; }
.cl-tools { position: absolute; right: 10px; bottom: 9px; display: flex; align-items: center; gap: 6px; opacity: 0; transform: translateY(4px); transition: opacity .2s, transform .2s; }
.cl-tools span { background: ${INK}; color: #fff; font: 700 11px 'Inter', sans-serif; padding: 5px 12px; border-radius: 999px; }
.cl-tools button { display: grid; place-items: center; width: 26px; height: 26px; border: 0; border-radius: 50%; background: #fff; color: #6b6760; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.18); transition: all .15s; }
.cl-tools button:hover { background: ${RED}; color: #fff; }
.cl-chip:hover .cl-tools, .cl-chip:focus-visible .cl-tools { opacity: 1; transform: none; }
.cl-label { padding: 12px 14px 15px; }
.cl-code { font: 800 12px ${DISPLAY}; letter-spacing: .08em; color: #a29e94; }
.cl-name { margin-top: 3px; font: 800 15.5px/1.15 ${DISPLAY}; letter-spacing: -0.02em; color: ${INK}; }
.cl-fr { margin-top: 3px; font-size: 11.5px; color: #a29e94; }

.cl-ghost { min-height: 212px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; background: transparent; box-shadow: none; border: 2px dashed #ddd6c5; color: #b8b2a2; }
.cl-ghost .plus { font: 300 48px/1 'Inter', sans-serif; transition: transform .3s; }
.cl-ghost .lbl { font: 700 12.5px 'Inter', sans-serif; letter-spacing: .04em; }
.cl-ghost:hover { border-color: ${RED}; color: ${RED}; background: #fff6f5; box-shadow: none; transform: translateY(-5px); }
.cl-ghost:hover .plus { transform: rotate(90deg); }

.cl-empty { background: #fff; border: 1px solid #ece8de; border-radius: 28px; padding: 64px 24px; text-align: center; }
.cl-clear { border: 0; background: ${INK}; color: #fff; font: 700 13px 'Inter', sans-serif; padding: 11px 22px; border-radius: 999px; cursor: pointer; }

@media (prefers-reduced-motion: reduce) { .cl-in { animation: none; opacity: 1; } .cl-chip, .cl-seg { transition: none; } }
@media (max-width: 800px) { .cl-toggle { margin-left: 0; } .cl-group { padding: 20px 16px 22px; } }
`;
