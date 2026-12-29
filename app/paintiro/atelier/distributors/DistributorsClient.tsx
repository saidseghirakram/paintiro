"use client";

import { useMemo, useState } from "react";
import AtelierModal, { Field, FieldRow, FormActions } from "../_components/AtelierModal";
import { upsertDistributor, deleteDistributor } from "../_actions";
import { ALGERIA_VIEWBOX, WILAYAS as GEO } from "@/lib/algeria-map";
import { WILAYAS as NAMES } from "@/lib/wilayas";
import { PARENT, regionOf } from "../_lib/regions";

type Distributor = {
  id: string; wilaya: number; name: string; city: string;
  address: string; phone?: string | null; type: string; lat?: number | null; lng?: number | null;
};
type Sel = { code: number; scope: "region" | "exact" } | null;

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";
const pad = (n: number) => String(n).padStart(2, "0");

const TYPES = [
  { key: "distributor", label: "Distributor", color: "#3464b4" },
  { key: "store",       label: "Store",       color: "#2f8a4a" },
  { key: "showroom",    label: "Showroom",    color: "#c47a2f" },
] as const;
const TYPE_OPTS = TYPES.map((t) => ({ value: t.key, label: t.label }));
const WILAYA_OPTS = Object.entries(NAMES).map(([k, v]) => ({ value: k, label: `${pad(Number(k))} · ${v}` }));

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function TypeIcon({ type, size = 16 }: { type: string; size?: number }) {
  const p = { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (type === "store") return <svg {...p}><path d="M2 6.2L3.2 2.5h9.6L14 6.2M2 6.2c0 1 .8 1.7 1.7 1.7S5.4 7.2 5.4 6.2c0 1 .8 1.7 1.8 1.7S9 7.2 9 6.2c0 1 .8 1.7 1.8 1.7s1.7-.7 1.7-1.7M3 8.6V13.5h10V8.6M6.5 13.5v-3h3v3" /></svg>;
  if (type === "showroom") return <svg {...p}><path d="M8 1.8l1.7 3.7 4 .5-3 2.7.8 4L8 10.7 4.5 12.7l.8-4-3-2.7 4-.5L8 1.8z" /></svg>;
  return <svg {...p}><path d="M2 5l6-3 6 3v6l-6 3-6-3V5zM2 5l6 3 6-3M8 8v6" /></svg>;
}

export default function DistributorsClient({ distributors }: { distributors: Distributor[] }) {
  const [modal, setModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Distributor | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [type, setType] = useState<string>("all");
  const [q, setQ] = useState("");

  const exact = useMemo(() => {
    const m = new Map<number, number>();
    distributors.forEach((d) => m.set(d.wilaya, (m.get(d.wilaya) ?? 0) + 1));
    return m;
  }, [distributors]);

  const regions = useMemo(() => {
    const total = new Map<number, number>();
    const kids = new Map<number, string[]>();
    exact.forEach((n, code) => {
      const r = regionOf(code);
      total.set(r, (total.get(r) ?? 0) + n);
      if (PARENT[code]) kids.set(r, [...(kids.get(r) ?? []), NAMES[code]]);
    });
    return GEO.map((g) => ({ ...g, name: NAMES[g.code] ?? g.name, n: total.get(g.code) ?? 0, kids: kids.get(g.code) ?? [] }));
  }, [exact]);

  const covered = exact.size;
  const needle = q.trim().toLowerCase();
  const list = distributors.filter((d) =>
    (!sel || (sel.scope === "region" ? regionOf(d.wilaya) === sel.code : d.wilaya === sel.code)) &&
    (type === "all" || d.type === type) &&
    (!needle || `${d.name} ${d.city} ${d.address}`.toLowerCase().includes(needle)),
  );

  const hovered = regions.find((r) => r.code === hover) ?? null;
  const selRegion = sel ? regionOf(sel.code) : null;
  const selKids = sel?.scope === "region" ? regions.find((r) => r.code === sel.code)?.kids ?? [] : [];
  const noGps = distributors.filter((d) => d.lat == null).length;

  const toggle = (next: NonNullable<Sel>) => setSel((cur) => (cur && cur.code === next.code && cur.scope === next.scope ? null : next));
  const open = (d: Distributor | null) => { setFormError(null); setEditing(d); setModal(true); };

  async function handleDelete(d: Distributor) {
    if (!confirm(`Delete "${d.name}"?`)) return;
    const r = await deleteDistributor(d.id);
    if (!r.ok) window.alert(r.error);
  }

  return (
    <div>
      <style>{CSS}</style>

      <header className="ds-in" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 26, flexWrap: "wrap" }}>
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#a29e94" }}>Network</p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.045em", color: INK }}>
            Distributors<sup style={{ fontSize: 22, letterSpacing: "-0.02em", color: RED, marginLeft: 8, verticalAlign: "top", position: "relative", top: 6 }}>{distributors.length}</sup>
          </h1>
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "#8f8b82" }}>{covered} of 58 wilayas covered{noGps ? ` · ${noGps} without GPS` : ""}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {TYPES.map((t) => (
            <span key={t.key} className="ds-stat" style={{ ["--c" as string]: t.color }}>
              <TypeIcon type={t.key} size={15} />
              <b>{distributors.filter((d) => d.type === t.key).length}</b> {t.label}s
            </span>
          ))}
          <button type="button" className="ds-new" onClick={() => open(null)}>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            Add distributor
          </button>
        </div>
      </header>

      <div className="ds-main">
        {/* Atlas */}
        <section className="ds-atlas ds-in" style={{ animationDelay: "0.06s" }}>
          <div style={{ padding: "22px 26px 0", position: "relative", zIndex: 2 }}>
            <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 19, fontWeight: 800, letterSpacing: "-0.02em", color: "#fff" }}>Atlas</h2>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "rgba(255,255,255,.55)" }}>Click a wilaya to see its locations</p>
          </div>

          <div style={{ position: "relative", padding: "0 26px 24px" }}>
            <svg viewBox={ALGERIA_VIEWBOX.join(" ")} role="img" aria-label="Map of Algeria" style={{ display: "block", width: "100%", height: "auto", maxHeight: 600, margin: "0 auto" }}>
              {regions.map((r) => (
                <path
                  key={r.code}
                  d={r.d}
                  className={`am-r ${r.n ? "am-on" : "am-off"}`}
                  style={{ ["--d" as string]: `${(r.cx / 1000) * 0.8 + (r.cy / 993) * 0.3}s`, fillOpacity: r.n ? (r.n === 1 ? 0.82 : r.n === 2 ? 0.92 : 1) : undefined }}
                  onMouseEnter={() => setHover(r.code)}
                  onMouseLeave={() => setHover((h) => (h === r.code ? null : h))}
                  onClick={() => toggle({ code: r.code, scope: "region" })}
                />
              ))}
              {hovered && hovered.code !== selRegion && <path d={hovered.d} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth={1.8} strokeLinejoin="round" pointerEvents="none" />}
              {selRegion && <path d={regions.find((r) => r.code === selRegion)!.d} fill="none" stroke="#fff" strokeWidth={2.8} strokeLinejoin="round" pointerEvents="none" />}
              {regions.filter((r) => r.n).map((r) => (
                <g key={r.code} pointerEvents="none">
                  {r.code === selRegion && <circle className="am-ring" cx={r.cx} cy={r.cy} r={10} />}
                  <circle cx={r.cx} cy={r.cy} r={9.5} fill="#fff" />
                  <text x={r.cx} y={r.cy + 3.6} textAnchor="middle" fontSize="11" fontWeight="800" fill={RED} fontFamily={DISPLAY}>{r.n}</text>
                </g>
              ))}
            </svg>

            <div style={{ position: "absolute", left: 26, bottom: 24, maxWidth: 240, color: "#fff", pointerEvents: "none" }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 19, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
                {hovered ? `${pad(hovered.code)} · ${hovered.name}` : sel ? `${pad(sel.code)} · ${NAMES[sel.code]}` : "Algeria"}
              </div>
              <div style={{ fontSize: 12, marginTop: 4, color: "rgba(255,255,255,.65)", lineHeight: 1.4 }}>
                {hovered
                  ? hovered.n ? `${hovered.n} location${hovered.n > 1 ? "s" : ""}${hovered.kids.length ? ` · incl. ${hovered.kids.join(", ")}` : ""}` : "No location yet"
                  : "58 wilayas"}
              </div>
            </div>
            <div style={{ position: "absolute", right: 26, bottom: 24, textAlign: "right", fontSize: 11.5, lineHeight: 1.8, color: "rgba(255,255,255,.7)", pointerEvents: "none" }}>
              <div><span className="am-key" style={{ background: RED }} />has locations</div>
              <div><span className="am-key" style={{ background: "#34332f" }} />none yet</div>
            </div>
          </div>
        </section>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          {/* 58 wilaya board */}
          <section className="ds-card ds-in" style={{ animationDelay: "0.12s" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "20px 24px 14px" }}>
              <div>
                <h2 className="ds-h2">The 58 wilayas</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "#9b9b94" }}>{covered} covered · 49–58 are the newest</p>
              </div>
              {sel && <button type="button" className="ds-link" onClick={() => setSel(null)}>Clear</button>}
            </div>
            <div className="ds-board">
              {Array.from({ length: 58 }, (_, i) => i + 1).map((n) => {
                const c = exact.get(n) ?? 0;
                const on = sel?.code === n;
                return (
                  <button
                    key={n}
                    type="button"
                    title={`${pad(n)} · ${NAMES[n]}${c ? ` — ${c} location${c > 1 ? "s" : ""}` : ""}`}
                    className={`ds-tile${c ? " has" : ""}${on ? " on" : ""}${n > 48 ? " new" : ""}`}
                    onClick={() => toggle({ code: n, scope: "exact" })}
                  >
                    {pad(n)}
                    {c > 1 && <i>{c}</i>}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Locations */}
          <section className="ds-card ds-in" style={{ animationDelay: "0.18s", display: "flex", flexDirection: "column", minHeight: 0 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, padding: "20px 24px 12px" }}>
              <div style={{ minWidth: 0 }}>
                <h2 className="ds-h2">{sel ? `${pad(sel.code)} · ${NAMES[sel.code]}` : "All locations"}</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "#9b9b94" }}>
                  {list.length} location{list.length === 1 ? "" : "s"}{selKids.length ? ` · incl. ${selKids.join(", ")}` : ""}
                </p>
              </div>
              {sel && (
                <button type="button" className="ds-add" onClick={() => open(null)}>+ Add here</button>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: "0 24px 14px" }}>
              <div className="ds-seg">
                <button type="button" className={type === "all" ? "on" : ""} onClick={() => setType("all")}>All</button>
                {TYPES.map((t) => (
                  <button key={t.key} type="button" className={type === t.key ? "on" : ""} onClick={() => setType(t.key)}>{t.label}</button>
                ))}
              </div>
              <input className="ds-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, city, address" />
            </div>

            <div className="ds-list">
              {list.length === 0 && (
                <div style={{ padding: "40px 24px", textAlign: "center", color: "#a29e94", fontSize: 13.5 }}>
                  {sel ? "Nothing here yet." : "No locations match."}
                  {sel && <div style={{ marginTop: 12 }}><button type="button" className="ds-add" onClick={() => open(null)}>+ Add the first one</button></div>}
                </div>
              )}
              {list.map((d) => {
                const t = TYPES.find((x) => x.key === d.type);
                return (
                  <div key={d.id} className="ds-row">
                    <span className="ds-ico" style={{ ["--c" as string]: t?.color ?? "#9b9b94" }}><TypeIcon type={d.type} /></span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="ds-name">{d.name}</span>
                        {d.lat != null && <span className="ds-gps" title="GPS set" />}
                      </div>
                      <div className="ds-meta">{NAMES[d.wilaya] ?? d.wilaya} · {d.city} · {d.address}</div>
                      {d.phone && <div className="ds-meta" style={{ color: "#6b6760" }}>{d.phone}</div>}
                    </div>
                    <div className="ds-actions">
                      <button type="button" onClick={() => open(d)} aria-label={`Edit ${d.name}`}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 12l.6-2.8 7-7a1.2 1.2 0 011.7 0l.5.5a1.2 1.2 0 010 1.7l-7 7L2 12z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
                      </button>
                      <button type="button" className="del" onClick={() => handleDelete(d)} aria-label={`Delete ${d.name}`}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 4h9M5.5 4V2.7h3V4M3.7 4l.5 7.3h5.6l.5-7.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <AtelierModal title={editing ? `Edit — ${editing.name}` : "New distributor"} open={modal} onClose={() => setModal(false)} wide>
        <form
          action={async (fd) => {
            if (editing) fd.set("id", editing.id);
            // Names repeat ("Point de vente PAINTIRO"), so a new id gets a unique suffix.
            else fd.set("id", `${slug(String(fd.get("name") ?? ""))}-${fd.get("wilaya")}-${Date.now().toString(36)}`);
            const r = await upsertDistributor(fd);
            if (r.ok) setModal(false); else setFormError(r.error);
          }}
        >
          <FieldRow>
            <Field label="Wilaya" name="wilaya" type="select" value={String(editing?.wilaya ?? sel?.code ?? "")} options={WILAYA_OPTS} required />
            <Field label="Type" name="type" type="select" value={editing?.type} options={TYPE_OPTS} required />
          </FieldRow>
          <FieldRow>
            <Field label="Name" name="name" value={editing?.name} required />
            <Field label="City" name="city" value={editing?.city} required />
          </FieldRow>
          <Field label="Full address" name="address" value={editing?.address} required />
          <Field label="Phone number" name="phone" value={editing?.phone ?? ""} hint="+213 555 123 456" />
          <FieldRow>
            <Field label="Latitude" name="lat" type="number" value={editing?.lat != null ? String(editing.lat) : ""} hint="36.737232" />
            <Field label="Longitude" name="lng" type="number" value={editing?.lng != null ? String(editing.lng) : ""} hint="3.086472" />
          </FieldRow>
          <FormActions onCancel={() => setModal(false)} submitLabel={editing ? "Save changes" : "Add distributor"} error={formError} />
        </form>
      </AtelierModal>
    </div>
  );
}

const CSS = `
@keyframes dsIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes amIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes amPulse { 0% { transform: scale(1); opacity: .8; } 100% { transform: scale(2.8); opacity: 0; } }
.ds-in { animation: dsIn .6s cubic-bezier(.2,.8,.2,1) both; }
.ds-new { display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer; background: ${RED}; color: #fff; font: 700 13.5px 'Inter', sans-serif; padding: 12px 22px; border-radius: 999px; box-shadow: 0 8px 20px rgba(232,55,44,.28); transition: transform .15s, box-shadow .15s; }
.ds-new:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(232,55,44,.34); }
.ds-stat { display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 14px; border-radius: 999px; background: #fff; border: 1px solid #ece8de; font-size: 12.5px; color: #6b6760; }
.ds-stat svg { color: var(--c); }
.ds-stat b { font-family: ${DISPLAY}; font-size: 16px; font-weight: 800; color: ${INK}; }

.ds-main { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 18px; align-items: start; }
.ds-atlas { position: sticky; top: 20px; overflow: hidden; border-radius: 28px; background: radial-gradient(120% 90% at 20% 0%, #2c2c29 0%, #1c1c1a 55%, #151513 100%); }
.ds-card { background: #fff; border: 1px solid #ece8de; border-radius: 24px; overflow: hidden; }
.ds-h2 { margin: 0; font-family: ${DISPLAY}; font-size: 19px; font-weight: 800; letter-spacing: -0.02em; color: ${INK}; }
.ds-link, .ds-add { border: 0; background: none; font: 700 12.5px 'Inter', sans-serif; color: ${RED}; cursor: pointer; padding: 0; }
.ds-add { background: #fdeceb; padding: 8px 14px; border-radius: 999px; white-space: nowrap; transition: background .15s; }
.ds-add:hover { background: #fbd9d5; }

.am-r { stroke: #1c1c1a; stroke-width: 1.4; stroke-linejoin: round; cursor: pointer; opacity: 0; animation: amIn .6s ease both; animation-delay: var(--d, 0s); transition: fill .15s; }
.am-on { fill: ${RED}; }
.am-off { fill: #34332f; }
.am-on:hover { fill: #ff5a4d; }
.am-off:hover { fill: #4a4944; }
.am-ring { fill: none; stroke: #fff; stroke-width: 1.6; transform-box: fill-box; transform-origin: center; animation: amPulse 2s ease-out infinite; }
.am-key { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 7px; }

.ds-board { display: grid; grid-template-columns: repeat(10, 1fr); gap: 5px; padding: 0 24px 22px; }
.ds-tile { position: relative; aspect-ratio: 1; border: 0; border-radius: 9px; background: #f1eee6; color: #aaa595; font: 700 10.5px 'Inter', sans-serif; cursor: pointer; transition: transform .12s, background .15s, color .15s; }
.ds-tile.new { background: repeating-linear-gradient(135deg, #f1eee6 0 4px, #eae6dc 4px 8px); }
.ds-tile.has { background: ${RED}; color: #fff; }
.ds-tile:hover { transform: scale(1.14); z-index: 2; }
.ds-tile.on { box-shadow: 0 0 0 2.5px #fff, 0 0 0 4.5px ${INK}; transform: scale(1.08); z-index: 3; }
.ds-tile i { position: absolute; top: -5px; right: -5px; min-width: 15px; height: 15px; padding: 0 3px; border-radius: 8px; background: ${INK}; color: #fff; font: 800 9px/15px 'Inter', sans-serif; font-style: normal; }

.ds-seg { display: inline-flex; gap: 3px; padding: 3px; background: #f1eee6; border-radius: 999px; }
.ds-seg button { border: 0; background: transparent; font: 600 12px 'Inter', sans-serif; color: #6b6760; padding: 6px 13px; border-radius: 999px; cursor: pointer; }
.ds-seg button.on { background: #fff; color: ${INK}; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
.ds-q { flex: 1; min-width: 150px; height: 34px; padding: 0 14px; border: 1px solid #e7e2d6; border-radius: 999px; font: 500 12.5px 'Inter', sans-serif; outline: 0; color: ${INK}; background: #fff; }
.ds-q:focus { border-color: ${RED}; box-shadow: 0 0 0 4px rgba(232,55,44,.1); }

.ds-list { max-height: 440px; overflow-y: auto; border-top: 1px solid #f3f0e8; }
.ds-row { display: flex; align-items: flex-start; gap: 13px; padding: 14px 24px; border-bottom: 1px solid #f6f3ec; transition: background .15s; }
.ds-row:last-child { border-bottom: 0; }
.ds-row:hover { background: #faf8f3; }
.ds-ico { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; flex-shrink: 0; color: var(--c); background: color-mix(in srgb, var(--c) 12%, #fff); }
.ds-name { font-size: 14px; font-weight: 700; color: ${INK}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ds-gps { width: 7px; height: 7px; border-radius: 50%; background: #2f8a4a; flex-shrink: 0; }
.ds-meta { margin-top: 3px; font-size: 12px; color: #9b9b94; line-height: 1.4; }
.ds-actions { display: flex; gap: 6px; opacity: 0; transition: opacity .15s; }
.ds-row:hover .ds-actions, .ds-row:focus-within .ds-actions { opacity: 1; }
.ds-actions button { display: grid; place-items: center; width: 30px; height: 30px; border: 1px solid #e7e2d6; border-radius: 9px; background: #fff; color: #6b6760; cursor: pointer; transition: all .15s; }
.ds-actions button:hover { border-color: ${INK}; color: ${INK}; }
.ds-actions button.del:hover { border-color: ${RED}; color: ${RED}; background: #fff6f5; }

@media (max-width: 1100px) { .ds-main { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .ds-in { animation: none; opacity: 1; } .am-r { animation: none; opacity: 1; } .am-ring { animation: none; opacity: 0; } }
`;
