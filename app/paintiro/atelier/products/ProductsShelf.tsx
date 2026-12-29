"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CHECKS, kindLabel, type CatalogItem } from "../_lib/checks";

type Category = { slug: string; title: string };
const NONE = "__none";

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";
const TOTAL = CHECKS.length;

export default function ProductsShelf({ items, categories }: { items: CatalogItem[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all"); // selected website category slug, "all" or NONE
  const [gapsOnly, setGapsOnly] = useState(false);

  // Same grouping as the public site: one shelf per website category, plus products shown nowhere.
  const kinds = useMemo(() => {
    const list = categories.map((c) => ({ key: c.slug, label: c.title, n: items.filter((p) => p.categories.includes(c.slug)).length }));
    const orphans = items.filter((p) => p.categories.length === 0).length;
    return orphans ? [...list, { key: NONE, label: "Not on the website", n: orphans }] : list;
  }, [items, categories]);
  const inGroup = (p: CatalogItem, key: string) => (key === NONE ? p.categories.length === 0 : p.categories.includes(key));
  const titleOf = (slug: string) => categories.find((c) => c.slug === slug)?.title ?? slug;

  const needle = q.trim().toLowerCase();
  const filtered = items.filter((p) =>
    (kind === "all" || inGroup(p, kind)) &&
    (!gapsOnly || p.done < TOTAL) &&
    (!needle || `${p.name} ${p.finish} ${p.kind} ${p.categories.join(" ")}`.toLowerCase().includes(needle)),
  );
  const groups = kinds
    .filter((k) => kind === "all" || k.key === kind)
    .map((k) => ({ ...k, rows: filtered.filter((p) => inGroup(p, k.key)) }))
    .filter((g) => g.rows.length > 0);

  const painted = items.filter((p) => p.done === TOTAL).length;
  const gaps = items.filter((p) => p.done < TOTAL).length;
  const unfiltered = !needle && kind === "all" && !gapsOnly;
  let index = 0;

  return (
    <div>
      <style>{CSS}</style>

      <header className="ps-in" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 26 }}>
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#a29e94" }}>Catalog</p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.045em", color: INK }}>
            Products<sup style={{ fontSize: 22, letterSpacing: "-0.02em", color: RED, marginLeft: 8, verticalAlign: "top", position: "relative", top: 6 }}>{items.length}</sup>
          </h1>
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "#8f8b82" }}>
            {painted} fully painted{gaps ? ` · ${gaps} still need a brush` : ""}
          </p>
        </div>
        <Link href="/paintiro/atelier/products/new" className="ps-new">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          New product
        </Link>
      </header>

      <div className="ps-in" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 22, animationDelay: "0.06s" }}>
        <label className="ps-search">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="6.5" cy="6.5" r="4.7" stroke="currentColor" strokeWidth="1.5" /><path d="M10 10l3.2 3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the shelf" />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search">×</button>}
        </label>

        <div className="ps-pills">
          <button type="button" className={kind === "all" ? "on" : ""} onClick={() => setKind("all")}>All <b>{items.length}</b></button>
          {kinds.map((k) => (
            <button key={k.key} type="button" className={kind === k.key ? "on" : ""} onClick={() => setKind(k.key)}>
              {k.label} <b>{k.n}</b>
            </button>
          ))}
        </div>

        <button type="button" className={`ps-toggle ${gapsOnly ? "on" : ""}`} onClick={() => setGapsOnly((v) => !v)} aria-pressed={gapsOnly}>
          <span className="dot" /> Needs work <b>{gaps}</b>
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="ps-panel" style={{ padding: "64px 24px", textAlign: "center" }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: INK }}>No tin on this shelf</div>
          <p style={{ margin: "6px 0 18px", fontSize: 13.5, color: "#9b9b94" }}>Nothing matches your search and filters.</p>
          <button type="button" className="ps-clear" onClick={() => { setQ(""); setKind("all"); setGapsOnly(false); }}>Clear filters</button>
        </div>
      ) : (
        groups.map((g, gi) => (
          <section key={g.key} className={`ps-panel${g.key === NONE ? " ps-none" : ""}`}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "22px 30px 0" }}>
              <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>{g.label}</h2>
              {g.key === NONE && <span style={{ fontSize: 12, fontWeight: 700, color: RED }}>Tick a category in Core info to show these on the site</span>}
              <span style={{ fontSize: 12, fontWeight: 700, color: "#a29e94" }}>{g.rows.length} {g.rows.length === 1 ? "tin" : "tins"}</span>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "#a29e94" }}>
                {g.rows.filter((p) => p.done === TOTAL).length}/{g.rows.length} painted
              </span>
            </div>

            <div className="ps-row">
              {g.rows.map((p) => {
                const i = index++;
                return (
                  <Link key={`${g.key}-${p.id}`} href={`/paintiro/atelier/products/${p.id}`} className="ps-tile ps-in" style={{ ["--i" as string]: Math.min(i, 12) }}>
                    <div className="ps-stage">
                      {p.badge && <span className="ps-badge">{p.badge.replace(/([A-Z])/g, " $1").trim()}</span>}
                      <Ring done={p.done} />
                      <span className="ps-edit">Edit</span>
                      {p.image ? (
                        <div className="ps-img" style={{ backgroundImage: `url(${p.image})` }} />
                      ) : (
                        <div className="ps-nophoto">No photo</div>
                      )}
                    </div>
                    <div className="ps-label">
                      <div className="ps-name">{p.name}</div>
                      <div className="ps-sub">{[kindLabel(p.kind), p.finish, p.sizes.join(" / ")].filter(Boolean).join(" · ")}</div>
                      <div className="ps-cats">{p.categories.length ? p.categories.map((c) => <span key={c}>{titleOf(c)}</span>) : <span className="none">Not on the website</span>}</div>
                      <div className="ps-dots" aria-hidden>
                        {CHECKS.map((c) => <i key={c.key} className={p.checks[c.key] ? "ok" : ""} title={`${c.label}: ${p.checks[c.key] ? "done" : "missing"}`} />)}
                      </div>
                    </div>
                  </Link>
                );
              })}

              {unfiltered && gi === groups.length - 1 && (
                <Link href="/paintiro/atelier/products/new" className="ps-tile ps-in" style={{ ["--i" as string]: Math.min(index, 12) }}>
                  <div className="ps-stage">
                    <div className="ps-ghost"><span>+</span></div>
                  </div>
                  <div className="ps-label">
                    <div className="ps-name" style={{ color: "#a29e94" }}>New product</div>
                    <div className="ps-sub">Add a tin to the shelf</div>
                  </div>
                </Link>
              )}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function Ring({ done }: { done: number }) {
  const r = 12;
  const c = 2 * Math.PI * r;
  const full = done === TOTAL;
  return (
    <svg className="ps-ring" width="36" height="36" viewBox="0 0 34 34">
      <title>{`${done} of ${TOTAL} checks painted`}</title>
      {full ? (
        <>
          <circle cx="17" cy="17" r="15" fill="#2f8a4a" />
          <path d="M10.5 17.4l4.3 4.3 8.2-9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="17" cy="17" r="15" fill="#fff" />
          <circle cx="17" cy="17" r={r} fill="none" stroke="#ece8de" strokeWidth="3" />
          <circle cx="17" cy="17" r={r} fill="none" stroke={RED} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(c * done) / TOTAL} ${c}`} transform="rotate(-90 17 17)" />
          <text x="17" y="21" textAnchor="middle" fontSize="11" fontWeight="800" fill={INK} fontFamily={DISPLAY}>{done}</text>
        </>
      )}
    </svg>
  );
}

const CSS = `
@keyframes psIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.ps-in { animation: psIn .6s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i, 0) * 40ms); }
.ps-new { display: inline-flex; align-items: center; gap: 8px; background: ${RED}; color: #fff; text-decoration: none; font-size: 13.5px; font-weight: 700; padding: 12px 22px; border-radius: 999px; box-shadow: 0 8px 20px rgba(232,55,44,.28); transition: transform .15s, box-shadow .15s; }
.ps-new:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(232,55,44,.34); }

.ps-search { display: flex; align-items: center; gap: 9px; height: 42px; padding: 0 16px; min-width: 260px; background: #fff; border: 1px solid #e7e2d6; border-radius: 999px; color: #a29e94; transition: border-color .15s, box-shadow .15s; }
.ps-search:focus-within { border-color: ${RED}; box-shadow: 0 0 0 4px rgba(232,55,44,.1); color: ${RED}; }
.ps-search input { flex: 1; border: 0; outline: 0; background: transparent; font: 500 13.5px 'Inter', sans-serif; color: ${INK}; }
.ps-search button { border: 0; background: #f0ede6; color: #8f8b82; width: 20px; height: 20px; border-radius: 50%; cursor: pointer; line-height: 1; font-size: 14px; }

.ps-pills { display: flex; gap: 4px; padding: 4px; background: #ebe7dc; border-radius: 999px; }
.ps-pills button { border: 0; background: transparent; font: 600 12.5px 'Inter', sans-serif; color: #6b6760; padding: 8px 14px; border-radius: 999px; cursor: pointer; transition: background .15s, color .15s; }
.ps-pills button b { margin-left: 4px; font-weight: 700; color: #a29e94; }
.ps-pills button:hover { color: ${INK}; }
.ps-pills button.on { background: #fff; color: ${INK}; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
.ps-pills button.on b { color: ${RED}; }

.ps-toggle { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 16px; border-radius: 999px; border: 1px solid #e7e2d6; background: #fff; font: 600 12.5px 'Inter', sans-serif; color: #6b6760; cursor: pointer; transition: all .15s; }
.ps-toggle .dot { width: 8px; height: 8px; border-radius: 50%; background: #d3cdbf; transition: background .15s; }
.ps-toggle b { color: #a29e94; }
.ps-toggle.on { background: ${INK}; border-color: ${INK}; color: #fff; }
.ps-toggle.on .dot { background: ${RED}; }
.ps-toggle.on b { color: rgba(255,255,255,.6); }

.ps-panel { background: #fff; border: 1px solid #ece8de; border-radius: 28px; margin-bottom: 20px; overflow: hidden; }
.ps-clear { border: 0; background: ${INK}; color: #fff; font: 700 13px 'Inter', sans-serif; padding: 11px 22px; border-radius: 999px; cursor: pointer; }

.ps-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); padding: 0; margin-top: 6px;
  background: repeating-linear-gradient(to bottom, transparent 0, transparent 250px, #efe9da 250px, #d3caB4 263px, rgba(70,45,10,.10) 263px, transparent 275px, transparent 378px); }
.ps-tile { position: relative; display: block; text-decoration: none; color: inherit; }
.ps-stage { position: relative; height: 250px; display: flex; align-items: flex-end; justify-content: center; padding: 14px 26px 0; box-sizing: border-box; }
.ps-stage::before { content: ""; position: absolute; left: 18%; right: 18%; bottom: -3px; height: 14px; background: radial-gradient(closest-side, rgba(0,0,0,.24), transparent); transition: transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s; z-index: 0; }
.ps-img { position: relative; z-index: 1; width: 100%; height: 200px; background: center bottom / contain no-repeat; transform-origin: 50% 100%; filter: drop-shadow(0 8px 6px rgba(0,0,0,.1)); transition: transform .4s cubic-bezier(.2,.8,.2,1), filter .4s; }
.ps-tile:hover .ps-img { transform: translateY(-12px) rotate(-3deg) scale(1.05); filter: drop-shadow(0 24px 14px rgba(0,0,0,.16)); }
.ps-tile:hover .ps-stage::before { transform: scaleX(.78); opacity: .55; }
.ps-nophoto { position: relative; z-index: 1; width: 130px; height: 150px; margin-bottom: 4px; border: 2px dashed #d9d3c4; border-radius: 18px; display: grid; place-items: center; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #bdb7a8; }
.ps-ghost { position: relative; z-index: 1; width: 130px; height: 150px; margin-bottom: 4px; border: 2px dashed #e0d9c8; border-radius: 22px; display: grid; place-items: center; transition: all .25s; }
.ps-ghost span { font: 300 44px/1 'Inter', sans-serif; color: #cfc8b6; transition: color .2s, transform .25s; }
.ps-tile:hover .ps-ghost { border-color: ${RED}; background: #fff6f5; transform: translateY(-8px) rotate(-2deg); }
.ps-tile:hover .ps-ghost span { color: ${RED}; transform: rotate(90deg); }
.ps-badge { position: absolute; z-index: 2; top: 14px; left: 22px; background: ${RED}; color: #fff; font-size: 9px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; padding: 4px 9px; border-radius: 5px; transform: rotate(-4deg); box-shadow: 0 4px 10px rgba(232,55,44,.3); }
.ps-ring { position: absolute; z-index: 2; top: 10px; right: 20px; filter: drop-shadow(0 2px 4px rgba(0,0,0,.12)); }
.ps-edit { position: absolute; z-index: 2; top: 18px; left: 50%; transform: translate(-50%, 6px); background: ${INK}; color: #fff; font-size: 11px; font-weight: 700; padding: 5px 13px; border-radius: 999px; opacity: 0; transition: opacity .2s, transform .2s; pointer-events: none; }
.ps-tile:hover .ps-edit { opacity: 1; transform: translate(-50%, 0); }
.ps-label { height: 128px; box-sizing: border-box; padding: 32px 10px 0; text-align: center; }
.ps-name { font-family: ${DISPLAY}; font-size: 17px; font-weight: 800; letter-spacing: -0.02em; color: ${INK}; transition: color .15s; }
.ps-tile:hover .ps-name { color: ${RED}; }
.ps-sub { margin-top: 4px; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: #a29e94; }
.ps-cats { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-top: 7px; }
.ps-cats span { font-size: 10.5px; font-weight: 700; color: #6f6b62; background: #f3f0e8; border-radius: 999px; padding: 2px 8px; }
.ps-cats span.none { color: ${RED}; background: #fdeceb; }
.ps-none { outline: 2px dashed #f3b8b3; outline-offset: -2px; }
.ps-dots { display: flex; justify-content: center; gap: 4px; margin-top: 12px; }
.ps-dots i { width: 14px; height: 5px; border-radius: 3px; background: #e7e2d6; }
.ps-dots i.ok { background: ${RED}; }

@media (prefers-reduced-motion: reduce) { .ps-in { animation: none; opacity: 1; } .ps-img, .ps-ghost { transition: none; } }
@media (max-width: 800px) { .ps-toggle { margin-left: 0; } }
`;
