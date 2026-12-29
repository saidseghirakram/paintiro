"use client";

import { useMemo, useState } from "react";
import AtelierModal, { Field, FieldRow, FormActions } from "../_components/AtelierModal";
import { upsertArticle, deleteArticle } from "../_actions";
import { ImageDrop } from "../_components/ImageUpload";

type Article = {
  id: number; slug: string; cover_url?: string | null; published_at: string | Date;
  tag_en?: string | null; tag_fr?: string | null; title_en: string; title_fr: string;
  body_en?: string | null; body_fr?: string | null;
};

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";

// [tint, accent] used when an article has no cover image
const TONES: [string, string][] = [
  ["#fdebe8", "#E8372C"], ["#fbf0dc", "#d98a2b"], ["#e5f3e8", "#2f8a4a"],
  ["#e4edfa", "#3464b4"], ["#f0e8f7", "#7a4ab4"], ["#f7eee2", "#b5651d"],
];

const fmt = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const toInput = (d: string | Date) => new Date(d).toISOString().slice(0, 16);
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const readTime = (body?: string | null) => {
  const words = (body ?? "").trim().split(/\s+/).filter(Boolean).length;
  return words ? `${Math.max(1, Math.round(words / 200))} min read` : "No body yet";
};

function Cover({ a, i, className, children }: { a: Article; i: number; className: string; children?: React.ReactNode }) {
  const [tint, accent] = TONES[i % TONES.length];
  return (
    <div className={className} style={{ ["--tint" as string]: tint, ["--accent" as string]: accent, backgroundImage: a.cover_url ? `url(${a.cover_url})` : undefined }}>
      {!a.cover_url && <span className="jn-glyph" aria-hidden>{a.title_en.trim().charAt(0).toUpperCase()}</span>}
      {children}
    </div>
  );
}

export default function ArticlesClient({ articles }: { articles: Article[] }) {
  const [modal, setModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Article | null>(null);
  const [tag, setTag] = useState("all");
  const [q, setQ] = useState("");

  const tags = useMemo(() => [...new Set(articles.map((a) => a.tag_en).filter(Boolean) as string[])], [articles]);
  const needle = q.trim().toLowerCase();
  const list = articles.filter((a) =>
    (tag === "all" || a.tag_en === tag) &&
    (!needle || `${a.title_en} ${a.title_fr} ${a.slug} ${a.tag_en ?? ""}`.toLowerCase().includes(needle)),
  );
  const [lead, ...rest] = list;
  const side = rest.slice(0, 2);
  const archive = rest.slice(2);

  const open = (a: Article | null) => { setFormError(null); setEditing(a); setModal(true); };
  async function remove(a: Article) {
    if (!confirm(`Delete "${a.title_en}"?`)) return;
    const r = await deleteArticle(a.id);
    if (!r.ok) window.alert(r.error);
  }
  const idx = (a: Article) => articles.findIndex((x) => x.id === a.id);

  return (
    <div>
      <style>{CSS}</style>

      <header className="jn-in" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 24 }}>
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#a29e94" }}>Stories</p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.045em", color: INK }}>
            Journal<sup style={{ fontSize: 22, letterSpacing: "-0.02em", color: RED, marginLeft: 8, verticalAlign: "top", position: "relative", top: 6 }}>{articles.length}</sup>
          </h1>
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "#8f8b82" }}>
            {articles.length ? `Latest: ${fmt(articles[0].published_at)}` : "Nothing published yet"}
          </p>
        </div>
        <button type="button" className="jn-new" onClick={() => open(null)}>
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          New article
        </button>
      </header>

      <div className="jn-in" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 22, animationDelay: "0.06s" }}>
        <label className="jn-search">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="6.5" cy="6.5" r="4.7" stroke="currentColor" strokeWidth="1.5" /><path d="M10 10l3.2 3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories" />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search">×</button>}
        </label>
        {tags.length > 0 && (
          <div className="jn-pills">
            <button type="button" className={tag === "all" ? "on" : ""} onClick={() => setTag("all")}>All <b>{articles.length}</b></button>
            {tags.map((t) => (
              <button key={t} type="button" className={tag === t ? "on" : ""} onClick={() => setTag(t)}>{t} <b>{articles.filter((a) => a.tag_en === t).length}</b></button>
            ))}
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="jn-empty">
          <div style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: INK }}>
            {articles.length ? "No story matches" : "The journal is empty"}
          </div>
          <p style={{ margin: "6px 0 18px", fontSize: 13.5, color: "#9b9b94" }}>
            {articles.length ? "Try another search or tag." : "Write the first story and it will headline this page."}
          </p>
          <button type="button" className="jn-dark" onClick={() => (articles.length ? (setQ(""), setTag("all")) : open(null))}>
            {articles.length ? "Clear filters" : "Write an article"}
          </button>
        </div>
      ) : (
        <>
          {/* Cover story + side stories */}
          <section className={`jn-hero${side.length ? "" : " solo"}`}>
            <article role="button" tabIndex={0} className="jn-lead jn-in" style={{ animationDelay: "0.1s" }} onClick={() => open(lead)} onKeyDown={(e) => { if (e.key === "Enter") open(lead); }}>
              <Cover a={lead} i={idx(lead)} className="jn-lead-bg" />
              <div className="jn-shade" />
              <span className="jn-flag">Cover story</span>
              <span className="jn-edit">Edit</span>
              <button type="button" className="jn-trash" aria-label="Delete" onClick={(e) => { e.stopPropagation(); remove(lead); }}><Trash /></button>
              <div className="jn-lead-body">
                {lead.tag_en && <span className="jn-tag">{lead.tag_en}</span>}
                <h2>{lead.title_en}</h2>
                <p className="jn-fr">{lead.title_fr}</p>
                <div className="jn-meta">{fmt(lead.published_at)} · {readTime(lead.body_en)}</div>
              </div>
            </article>

            {side.length > 0 && (
              <div className="jn-side">
                {side.map((a, n) => (
                  <article key={a.id} role="button" tabIndex={0} className="jn-card jn-in" style={{ animationDelay: `${0.16 + n * 0.06}s` }} onClick={() => open(a)} onKeyDown={(e) => { if (e.key === "Enter") open(a); }}>
                    <Cover a={a} i={idx(a)} className="jn-thumb" />
                    <div className="jn-card-body">
                      {a.tag_en && <span className="jn-tag dark">{a.tag_en}</span>}
                      <h3>{a.title_en}</h3>
                      <p>{a.title_fr}</p>
                      <div className="jn-meta dark">{fmt(a.published_at)} · {readTime(a.body_en)}</div>
                    </div>
                    <span className="jn-edit sm">Edit</span>
                    <button type="button" className="jn-trash sm" aria-label="Delete" onClick={(e) => { e.stopPropagation(); remove(a); }}><Trash /></button>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Archive */}
          {archive.length > 0 && (
            <section className="jn-toc jn-in" style={{ animationDelay: "0.24s" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "22px 28px 8px" }}>
                <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>Archive</h2>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#a29e94" }}>{archive.length} {archive.length === 1 ? "story" : "stories"}</span>
              </div>
              {archive.map((a, n) => (
                <div key={a.id} role="button" tabIndex={0} className="jn-row" onClick={() => open(a)} onKeyDown={(e) => { if (e.key === "Enter") open(a); }}>
                  <span className="jn-num">{String(n + 4).padStart(2, "0")}</span>
                  <Cover a={a} i={idx(a)} className="jn-mini" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="jn-row-title">{a.title_en}</div>
                    <div className="jn-row-sub">{a.title_fr}</div>
                  </div>
                  {a.tag_en && <span className="jn-tag dark">{a.tag_en}</span>}
                  <div className="jn-status" aria-label="Completeness">
                    <i className={a.body_en ? "ok" : ""} title="EN body">EN</i>
                    <i className={a.body_fr ? "ok" : ""} title="FR body">FR</i>
                    <i className={a.cover_url ? "ok" : ""} title="Cover image">IMG</i>
                  </div>
                  <span className="jn-date">{fmt(a.published_at)}</span>
                  <button type="button" className="jn-del" aria-label={`Delete ${a.title_en}`} onClick={(e) => { e.stopPropagation(); remove(a); }}><Trash /></button>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      <AtelierModal title={editing ? `Edit — ${editing.title_en}` : "New article"} open={modal} onClose={() => setModal(false)} wide>
        <form
          action={async (fd) => {
            if (!String(fd.get("slug") ?? "").trim()) fd.set("slug", slugify(String(fd.get("title_en") ?? "")));
            const r = await upsertArticle(fd);
            if (r.ok) setModal(false); else setFormError(r.error);
          }}
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <FieldRow>
            <Field label="Slug" name="slug" value={editing?.slug} required={!!editing} hint="Leave empty to generate from the title" />
            <Field label="Published at" name="published_at" type="datetime-local" value={editing?.published_at ? toInput(editing.published_at) : toInput(new Date())} />
          </FieldRow>
          <FieldRow>
            <Field label="Tag (EN)" name="tag_en" value={editing?.tag_en ?? ""} hint="TREND, TUTORIAL…" />
            <Field label="Tag (FR)" name="tag_fr" value={editing?.tag_fr ?? ""} />
          </FieldRow>
          <ImageDrop name="cover_url" value={editing?.cover_url ?? ""} label="Cover image" height={190} fit="cover" />
          <FieldRow>
            <Field label="Title (EN)" name="title_en" value={editing?.title_en} required />
            <Field label="Title (FR)" name="title_fr" value={editing?.title_fr} required />
          </FieldRow>
          <Field label="Body (EN) — Markdown" name="body_en" type="textarea" value={editing?.body_en ?? ""} rows={8} />
          <Field label="Body (FR) — Markdown" name="body_fr" type="textarea" value={editing?.body_fr ?? ""} rows={8} />
          <FormActions onCancel={() => setModal(false)} submitLabel={editing ? "Save changes" : "Publish article"} error={formError} />
        </form>
      </AtelierModal>
    </div>
  );
}

function Trash() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 4h9M5.5 4V2.7h3V4M3.7 4l.5 7.3h5.6l.5-7.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

const CSS = `
@keyframes jnIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.jn-in { animation: jnIn .6s cubic-bezier(.2,.8,.2,1) both; }
.jn-new { display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer; background: ${RED}; color: #fff; font: 700 13.5px 'Inter', sans-serif; padding: 12px 22px; border-radius: 999px; box-shadow: 0 8px 20px rgba(232,55,44,.28); transition: transform .15s, box-shadow .15s; }
.jn-new:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(232,55,44,.34); }
.jn-dark { border: 0; background: ${INK}; color: #fff; font: 700 13px 'Inter', sans-serif; padding: 11px 22px; border-radius: 999px; cursor: pointer; }

.jn-search { display: flex; align-items: center; gap: 9px; height: 42px; padding: 0 16px; min-width: 250px; background: #fff; border: 1px solid #e7e2d6; border-radius: 999px; color: #a29e94; transition: border-color .15s, box-shadow .15s; }
.jn-search:focus-within { border-color: ${RED}; box-shadow: 0 0 0 4px rgba(232,55,44,.1); color: ${RED}; }
.jn-search input { flex: 1; border: 0; outline: 0; background: transparent; font: 500 13.5px 'Inter', sans-serif; color: ${INK}; }
.jn-search button { border: 0; background: #f0ede6; color: #8f8b82; width: 20px; height: 20px; border-radius: 50%; cursor: pointer; line-height: 1; font-size: 14px; }
.jn-pills { display: flex; gap: 4px; padding: 4px; background: #ebe7dc; border-radius: 999px; flex-wrap: wrap; }
.jn-pills button { border: 0; background: transparent; font: 600 12.5px 'Inter', sans-serif; color: #6b6760; padding: 8px 14px; border-radius: 999px; cursor: pointer; transition: background .15s, color .15s; }
.jn-pills button b { margin-left: 4px; font-weight: 700; color: #a29e94; }
.jn-pills button:hover { color: ${INK}; }
.jn-pills button.on { background: #fff; color: ${INK}; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
.jn-pills button.on b { color: ${RED}; }

.jn-hero { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 18px; margin-bottom: 18px; }
.jn-hero.solo { grid-template-columns: 1fr; }
.jn-lead { position: relative; min-height: 460px; border-radius: 32px; overflow: hidden; cursor: pointer; outline: 0; display: flex; align-items: flex-end; box-shadow: 0 24px 40px -26px rgba(0,0,0,.45); transition: transform .35s cubic-bezier(.2,.8,.2,1); }
.jn-lead:hover, .jn-lead:focus-visible { transform: translateY(-5px); }
.jn-lead:focus-visible { box-shadow: 0 0 0 3px ${RED}; }
.jn-lead-bg { position: absolute; inset: 0; background: var(--tint) center / cover no-repeat; transition: transform .8s cubic-bezier(.2,.8,.2,1); }
.jn-lead:hover .jn-lead-bg { transform: scale(1.05); }
.jn-glyph { position: absolute; right: -2%; top: -14%; font: 800 520px/1 ${DISPLAY}; letter-spacing: -0.08em; color: var(--accent); opacity: .16; pointer-events: none; user-select: none; }
.jn-shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(18,18,16,.86) 0%, rgba(18,18,16,.5) 38%, rgba(18,18,16,0) 70%); }
.jn-flag { position: absolute; top: 22px; left: 24px; z-index: 2; background: #fff; color: ${RED}; font: 800 10px 'Inter', sans-serif; letter-spacing: .12em; text-transform: uppercase; padding: 6px 12px; border-radius: 999px; }
.jn-lead-body { position: relative; z-index: 2; padding: 0 34px 32px; max-width: 86%; color: #fff; }
.jn-lead-body h2 { margin: 14px 0 0; font-family: ${DISPLAY}; font-size: 46px; font-weight: 800; line-height: 1; letter-spacing: -0.04em; }
.jn-fr { margin: 10px 0 0; font-size: 15px; color: rgba(255,255,255,.7); }
.jn-meta { margin-top: 16px; font-size: 12px; font-weight: 600; letter-spacing: .04em; color: rgba(255,255,255,.65); }
.jn-meta.dark { margin-top: 10px; color: #a29e94; }
.jn-tag { display: inline-block; background: ${RED}; color: #fff; font: 800 10px 'Inter', sans-serif; letter-spacing: .1em; text-transform: uppercase; padding: 5px 11px; border-radius: 6px; }
.jn-tag.dark { background: #f1eee6; color: #6b6760; flex-shrink: 0; }

.jn-edit { position: absolute; z-index: 3; top: 22px; right: 70px; background: ${INK}; color: #fff; font: 700 11px 'Inter', sans-serif; padding: 6px 14px; border-radius: 999px; opacity: 0; transform: translateY(-4px); transition: opacity .2s, transform .2s; pointer-events: none; }
.jn-edit.sm { top: 14px; right: 54px; padding: 5px 12px; }
.jn-trash { position: absolute; z-index: 3; top: 18px; right: 22px; display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 50%; background: #fff; color: #6b6760; cursor: pointer; box-shadow: 0 3px 10px rgba(0,0,0,.2); opacity: 0; transform: translateY(-4px); transition: opacity .2s, transform .2s, background .15s, color .15s; }
.jn-trash.sm { top: 12px; right: 14px; width: 30px; height: 30px; }
.jn-trash:hover { background: ${RED}; color: #fff; }
.jn-lead:hover .jn-edit, .jn-lead:hover .jn-trash, .jn-lead:focus-visible .jn-edit, .jn-lead:focus-visible .jn-trash,
.jn-card:hover .jn-edit, .jn-card:hover .jn-trash, .jn-card:focus-visible .jn-edit, .jn-card:focus-visible .jn-trash { opacity: 1; transform: none; }

.jn-side { display: grid; grid-template-rows: 1fr 1fr; gap: 18px; }
.jn-card { position: relative; display: flex; gap: 18px; align-items: stretch; padding: 14px; background: #fff; border: 1px solid #ece8de; border-radius: 28px; cursor: pointer; outline: 0; transition: transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s; }
.jn-card:hover, .jn-card:focus-visible { transform: translateY(-4px); box-shadow: 0 22px 34px -24px rgba(0,0,0,.35); }
.jn-card:focus-visible { box-shadow: 0 0 0 3px ${RED}; }
.jn-thumb { position: relative; overflow: hidden; flex: 0 0 38%; border-radius: 20px; background: var(--tint) center / cover no-repeat; }
.jn-thumb .jn-glyph { font-size: 220px; right: -8%; top: -18%; }
.jn-card-body { min-width: 0; align-self: center; padding-right: 8px; }
.jn-card-body h3 { margin: 12px 0 0; font: 800 21px/1.08 ${DISPLAY}; letter-spacing: -0.03em; color: ${INK}; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.jn-card-body p { margin: 6px 0 0; font-size: 12.5px; color: #a29e94; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.jn-toc { background: #fff; border: 1px solid #ece8de; border-radius: 28px; overflow: hidden; padding-bottom: 8px; }
.jn-row { display: flex; align-items: center; gap: 16px; padding: 14px 28px; cursor: pointer; outline: 0; border-top: 1px solid #f4f1ea; transition: background .15s; }
.jn-row:hover, .jn-row:focus-visible { background: #faf8f3; }
.jn-num { width: 38px; font: 800 24px ${DISPLAY}; letter-spacing: -0.04em; color: #ddd7c8; transition: color .2s; }
.jn-row:hover .jn-num { color: ${RED}; }
.jn-mini { position: relative; overflow: hidden; width: 58px; height: 44px; flex-shrink: 0; border-radius: 12px; background: var(--tint) center / cover no-repeat; }
.jn-mini .jn-glyph { font-size: 80px; right: -4px; top: -16px; }
.jn-row-title { font: 800 16px/1.2 ${DISPLAY}; letter-spacing: -0.02em; color: ${INK}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jn-row-sub { margin-top: 3px; font-size: 12px; color: #a29e94; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jn-status { display: flex; gap: 4px; }
.jn-status i { font: 800 9px 'Inter', sans-serif; font-style: normal; letter-spacing: .05em; padding: 4px 7px; border-radius: 6px; background: #f1eee6; color: #bdb7a8; }
.jn-status i.ok { background: #fdeceb; color: ${RED}; }
.jn-date { width: 92px; text-align: right; font-size: 12px; font-weight: 600; color: #a29e94; flex-shrink: 0; }
.jn-del { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid #e7e2d6; border-radius: 10px; background: #fff; color: #8f8b82; cursor: pointer; opacity: 0; transition: all .15s; }
.jn-row:hover .jn-del, .jn-row:focus-visible .jn-del { opacity: 1; }
.jn-del:hover { border-color: ${RED}; color: ${RED}; background: #fff6f5; }

.jn-empty { background: #fff; border: 1px solid #ece8de; border-radius: 28px; padding: 64px 24px; text-align: center; }

@media (max-width: 1100px) { .jn-hero { grid-template-columns: 1fr; } .jn-side { grid-template-rows: none; } .jn-lead-body h2 { font-size: 36px; } }
@media (max-width: 760px) { .jn-status, .jn-date { display: none; } .jn-card { flex-direction: column; } .jn-thumb { flex-basis: 140px; } }
@media (prefers-reduced-motion: reduce) { .jn-in { animation: none; opacity: 1; } .jn-lead, .jn-card, .jn-lead-bg { transition: none; } }
`;
