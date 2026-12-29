import Link from "next/link";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getCatalogItems } from "./_lib/catalog";
import { CHECKS } from "./_lib/checks";
import AtelierMascot from "./_components/AtelierMascot";
import ReachMap from "./_components/ReachMap";

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";
const RED = "#E8372C";
const INK = "#1c1c1a";

async function getData() {
  const [wilayas, colors, articles, counts] = await Promise.all([
    sql`SELECT wilaya, COUNT(*) AS n, COUNT(*) FILTER (WHERE lat IS NULL) AS no_gps FROM distributors GROUP BY wilaya`,
    sql`SELECT code, hex, name_en, popular FROM colors ORDER BY popular DESC, sort_order, code`,
    sql`SELECT id, title_en, tag_en, published_at FROM articles ORDER BY published_at DESC LIMIT 3`,
    sql`SELECT
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM articles) AS articles,
      (SELECT COUNT(*) FROM distributors) AS distributors`,
  ]);
  return { wilayas, colors, articles, counts: counts[0] };
}

export default async function AtelierHome() {
  const [session, items, data] = await Promise.all([getSession(), getCatalogItems(), getData()]);
  const { wilayas, colors, articles, counts } = data;

  const hour = Number(new Date().toLocaleString("en-GB", { timeZone: "Africa/Algiers", hour: "numeric", hour12: false })) % 24;
  const greeting = hour < 5 ? "Still up" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateStr = new Date().toLocaleDateString("en-GB", { timeZone: "Africa/Algiers", weekday: "long", day: "numeric", month: "long" });
  const firstName = session?.name?.split(" ")[0] ?? "Admin";

  const totalChecks = items.length * CHECKS.length;
  const passed = items.reduce((n, p) => n + p.done, 0);
  const failed = totalChecks - passed;
  const pct = totalChecks ? Math.round((passed / totalChecks) * 100) : 0;
  const matrix = [...items].sort((a, b) => a.done - b.done || a.name.localeCompare(b.name));
  const columnDone = CHECKS.map(c => items.filter(p => p.checks[c.key]).length);

  const coverage: Record<number, number> = Object.fromEntries((wilayas as any[]).map(w => [Number(w.wilaya), Number(w.n)]));
  const covered = Object.keys(coverage).length;
  const noGps = (wilayas as any[]).reduce((n, w) => n + Number(w.no_gps), 0);

  const popular = (colors as any[]).filter(c => c.popular).length;
  const fan = (colors as any[]).slice(0, 9);
  const withPhotos = items.filter(p => p.image).length;

  const ledger = [
    { label: "Products",       n: items.length,                  note: `${withPhotos} with photos`,        href: "/paintiro/atelier/products",     dot: RED },
    { label: "Categories",     n: Number(counts.categories),     note: "catalog sections",                 href: "/paintiro/atelier/categories",   dot: "#d98a2b" },
    { label: "Colors",         n: colors.length,                 note: `${popular} marked popular`,        href: "/paintiro/atelier/colors",       dot: "#2f8a4a" },
    { label: "Journal",        n: Number(counts.articles),       note: articles[0] ? `last ${fmt(articles[0].published_at)}` : "nothing yet", href: "/paintiro/atelier/articles", dot: "#3464b4" },
    { label: "Points of sale", n: Number(counts.distributors),   note: `${covered} of 58 wilayas`,         href: "/paintiro/atelier/distributors", dot: "#7a4ab4" },
  ];

  return (
    <div>
      <style>{CSS}</style>

      <section className="at-in" style={HERO}>
        <span aria-hidden style={WATERMARK}>ATELIER</span>
        <AtelierMascot progress={pct / 100} />
        <div style={{ position: "absolute", top: 38, left: 46, pointerEvents: "none", zIndex: 2 }}>
          <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.72)" }}>
            {dateStr}
          </p>
          <h1 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 50, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.035em", color: "#fff" }}>
            {greeting},<br />{firstName}.
          </h1>
        </div>
      </section>

      <section className="at-in at-ledger" style={{ animationDelay: "0.08s" }}>
        {ledger.map(l => (
          <Link key={l.label} href={l.href} className="at-tile">
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8f8b82" }}>
              <span style={{ width: 7, height: 7, borderRadius: 2, background: l.dot }} />
              {l.label}
            </div>
            <div style={{ fontFamily: DISPLAY, fontSize: 58, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.045em", color: INK, margin: "14px 0 8px" }}>
              {l.n}
            </div>
            <div style={{ fontSize: 12, color: "#9b9b94" }}>{l.note}</div>
          </Link>
        ))}
      </section>

      <div className="at-g2">
        {/* Completion matrix */}
        <section className="at-in" style={{ ...CARD, animationDelay: "0.16s" }}>
          <CardHead title="Needs a brush" sub="Every product against every check. Tap a gap to fix it.">
            <span style={{ ...PILL, background: failed ? "#fdeceb" : "#e9f5ec", color: failed ? RED : "#2f8a4a" }}>
              {failed ? `${failed} gaps` : "all painted"}
            </span>
          </CardHead>
          <div className="at-mx">
            <div className="at-mx-grid at-mx-head">
              <span />
              {CHECKS.map(c => <span key={c.key}>{c.label}</span>)}
              <span>Done</span>
            </div>
            {matrix.map(p => (
              <div key={p.id} className="at-mx-grid at-mx-row">
                <Link href={`/paintiro/atelier/products/${p.id}`} className="at-mx-name">
                  <span className="at-mx-thumb" style={{ backgroundImage: p.image ? `url(${p.image})` : undefined }} />
                  <span>{p.name}</span>
                </Link>
                {CHECKS.map(c => {
                  const ok = p.checks[c.key];
                  return (
                    <Link key={c.key} href={`/paintiro/atelier/products/${p.id}?tab=${c.tab}`} className="at-mx-cell" title={`${p.name} · ${c.label}: ${ok ? "done" : "missing, tap to fix"}`}>
                      {ok ? (
                        <span className="at-on">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.4l2.3 2.3 4.7-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </span>
                      ) : <span className="at-off" />}
                    </Link>
                  );
                })}
                <Link href={`/paintiro/atelier/products/${p.id}`} className="at-mx-score">
                  <b style={{ color: p.done === CHECKS.length ? "#2f8a4a" : INK }}>{p.done}/{CHECKS.length}</b>
                  <i><u style={{ width: `${(p.done / CHECKS.length) * 100}%`, background: p.done === CHECKS.length ? "#2f8a4a" : RED }} /></i>
                </Link>
              </div>
            ))}
            <div className="at-mx-grid at-mx-foot">
              <span>Painted</span>
              {columnDone.map((n, i) => (
                <span key={CHECKS[i].key} style={{ color: n === items.length ? "#2f8a4a" : n === 0 ? RED : "#6b6760" }}>{n}/{items.length}</span>
              ))}
              <span style={{ color: INK }}>{pct}%</span>
            </div>
          </div>
        </section>

        <section className="at-in" style={{ ...CARD, border: "none", background: `radial-gradient(120% 120% at 85% 0%, #f2503f 0%, ${RED} 50%, #cf2b21 100%)`, animationDelay: "0.22s" }}>
          <div style={{ padding: "20px 24px 6px" }}>
            <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 19, fontWeight: 800, letterSpacing: "-0.02em", color: "#fff" }}>Reach</h2>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "rgba(255,255,255,0.78)" }}>{covered} of 58 wilayas have a point of sale</p>
          </div>
          <ReachMap counts={coverage} noGps={noGps} />
        </section>
      </div>

      <div className="at-g3">
        <section className="at-in" style={{ ...CARD, animationDelay: "0.28s" }}>
          <CardHead title="Palette" sub={`${colors.length} swatches · hover to fan out`} />
          <div className="at-fan" style={{ position: "relative", height: 170, margin: "14px 24px 22px" }}>
            {fan.map((c, i) => {
              const angle = fan.length > 1 ? -52 + (i * 104) / (fan.length - 1) : 0;
              return (
                <div key={c.code} className="at-sw" title={`${c.code} · ${c.name_en}`} style={{ ["--a" as string]: `${angle}deg`, background: c.hex }}>
                  <span>{c.code}</span>
                </div>
              );
            })}
            <span style={{ position: "absolute", bottom: -6, left: "calc(50% - 6px)", width: 12, height: 12, borderRadius: "50%", background: INK, border: "3px solid #fff", boxSizing: "border-box", boxShadow: "0 0 0 1px #e4e0d6" }} />
          </div>
        </section>

        <section className="at-in" style={{ ...CARD, animationDelay: "0.3s" }}>
          <CardHead title="On the shelf" sub="Tap a tin to edit it">
            <Link href="/paintiro/atelier/products" style={{ fontSize: 12.5, fontWeight: 600, color: RED, textDecoration: "none" }}>Open shelf</Link>
          </CardHead>
          <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "4px 24px 24px" }}>
            {items.map(p => (
              <Link key={p.id} href={`/paintiro/atelier/products/${p.id}`} className="at-tin" style={{ flex: "0 0 140px", textDecoration: "none" }}>
                <div style={{ height: 140, borderRadius: 16, background: "#f4f2ec", backgroundImage: p.image ? `url(${p.image})` : undefined, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
                <div style={{ fontSize: 13, fontWeight: 650 as number, color: INK, marginTop: 10 }}>{p.name}</div>
                <div style={{ fontSize: 10.5, color: "#9b9b94", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 2 }}>{p.finish}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="at-in" style={{ ...CARD, animationDelay: "0.36s" }}>
          <CardHead title="From the journal" sub="Latest stories">
            <Link href="/paintiro/atelier/articles" style={{ fontSize: 12.5, fontWeight: 600, color: RED, textDecoration: "none" }}>Open</Link>
          </CardHead>
          {articles.length === 0 ? (
            <div style={{ padding: "36px 24px", textAlign: "center", color: "#9b9b94", fontSize: 13.5 }}>No articles yet.</div>
          ) : (
            (articles as any[]).map(a => (
              <Link key={a.id} href="/paintiro/atelier/articles" className="at-row" style={{ display: "block", padding: "14px 24px", borderTop: "1px solid #f3f0e8", textDecoration: "none" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5 }}>
                  {a.tag_en && <span style={{ ...CHIP, background: "#eef2fb", color: "#3464b4" }}>{a.tag_en}</span>}
                  <span style={{ fontSize: 11.5, color: "#a29e94" }}>{fmt(a.published_at)}</span>
                </div>
                <div style={{ fontFamily: DISPLAY, fontSize: 16, fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.01em", color: INK }}>{a.title_en}</div>
              </Link>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

function CardHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "20px 24px 14px" }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: DISPLAY, fontSize: 19, fontWeight: 800, letterSpacing: "-0.02em", color: INK }}>{title}</h2>
        {sub && <p style={{ margin: "3px 0 0", fontSize: 12, color: "#9b9b94" }}>{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function fmt(d: unknown) {
  return new Date(d as string).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const HERO: React.CSSProperties = {
  position: "relative", height: 380, borderRadius: 26, overflow: "hidden", marginBottom: 18,
  background: `radial-gradient(120% 140% at 85% 0%, #f2503f 0%, ${RED} 45%, #cf2b21 100%)`,
};
const WATERMARK: React.CSSProperties = {
  position: "absolute", left: 30, bottom: -34, fontFamily: DISPLAY, fontSize: 210, fontWeight: 800,
  letterSpacing: "-0.06em", lineHeight: 1, color: "rgba(255,255,255,0.08)", pointerEvents: "none", userSelect: "none",
};
const CARD: React.CSSProperties = { background: "#fff", border: "1px solid #ece8de", borderRadius: 22, overflow: "hidden" };
const PILL: React.CSSProperties = { fontSize: 11, fontWeight: 700, borderRadius: 999, padding: "5px 11px", whiteSpace: "nowrap" };
const CHIP: React.CSSProperties = { fontSize: 10.5, fontWeight: 700, borderRadius: 6, padding: "3px 8px", background: "#fdeceb", color: RED, letterSpacing: "0.02em" };

const CSS = `
@keyframes atIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.at-in { animation: atIn .65s cubic-bezier(.2,.8,.2,1) both; }
.at-ledger { display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border: 1px solid #ece8de; border-radius: 22px; overflow: hidden; margin-bottom: 18px; }
.at-tile { display: block; padding: 22px 24px 20px; text-decoration: none; transition: background .15s; }
.at-tile + .at-tile { border-left: 1px solid #ece8de; }
.at-g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: stretch; margin-bottom: 18px; }
.at-g3 { display: grid; grid-template-columns: minmax(300px, 1fr) minmax(0, 1.7fr) minmax(300px, 1fr); gap: 18px; align-items: stretch; }
.at-tile:hover, .at-row:hover { background: #faf8f3; }
.at-row .at-go { font-size: 16px; color: #c9c5ba; transition: transform .15s, color .15s; }
.at-row:hover .at-go { transform: translateX(4px); color: ${RED}; }
.at-tin > div:first-child { transition: transform .25s cubic-bezier(.2,.8,.2,1); }
.at-tin:hover > div:first-child { transform: translateY(-4px) rotate(-1.5deg); }
.at-sw {
  position: absolute; left: calc(50% - 26px); bottom: 0; width: 52px; height: 150px; border-radius: 12px 12px 6px 6px;
  transform-origin: 50% 100%; transform: rotate(var(--a)); transition: transform .55s cubic-bezier(.2,.8,.2,1);
  box-shadow: 0 0 0 1px rgba(0,0,0,.08), 0 6px 14px rgba(0,0,0,.08); display: flex; align-items: flex-start; justify-content: center;
}
.at-sw span { margin-top: 8px; font-size: 8.5px; font-weight: 800; letter-spacing: .06em; color: rgba(0,0,0,.45); background: rgba(255,255,255,.7); border-radius: 4px; padding: 1px 4px; }
.at-fan:hover .at-sw { transform: rotate(calc(var(--a) * 1.28)); }

.at-mx { padding: 0 10px 12px; }
.at-mx-grid { display: grid; grid-template-columns: minmax(140px, 1.7fr) repeat(6, minmax(36px, 1fr)) 62px; align-items: center; column-gap: 4px; padding: 0 14px; }
.at-mx-head { padding-bottom: 8px; font-size: 9px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #a29e94; text-align: center; }
.at-mx-row { height: 46px; border-radius: 12px; transition: background .15s; }
.at-mx-row:hover { background: #faf8f3; }
.at-mx-name { display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px; font-weight: 650; color: ${INK}; min-width: 0; height: 100%; }
.at-mx-name span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.at-mx-thumb { width: 30px; height: 30px; border-radius: 9px; background: #f4f2ec center / contain no-repeat; flex-shrink: 0; }
.at-mx-cell { display: grid; place-items: center; height: 100%; text-decoration: none; }
.at-on { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 7px; background: ${RED}; box-shadow: inset 0 -2px 0 rgba(0,0,0,.16); transition: transform .15s; }
.at-off { width: 22px; height: 22px; border-radius: 7px; border: 1.5px dashed #d3cdbf; transition: all .15s; }
.at-mx-cell:hover .at-on { transform: scale(1.15); }
.at-mx-cell:hover .at-off { border-color: ${RED}; border-style: solid; background: #fdeceb; transform: scale(1.12); }
.at-mx-score { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; text-decoration: none; }
.at-mx-score b { font-family: ${DISPLAY}; font-size: 14px; font-weight: 800; letter-spacing: -0.02em; }
.at-mx-score i { display: block; width: 38px; height: 4px; border-radius: 4px; background: #ece8de; overflow: hidden; }
.at-mx-score u { display: block; height: 100%; border-radius: 4px; text-decoration: none; }
.at-mx-foot { margin-top: 6px; padding-top: 12px; border-top: 1px dashed #e4dfd2; text-align: center; font-size: 11.5px; font-weight: 800; font-family: ${DISPLAY}; }
.at-mx-foot span:first-child { text-align: left; font-family: inherit; font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: #a29e94; font-family: 'Inter', sans-serif; }
.at-mx-foot span:last-child { text-align: right; font-size: 14px; }

@media (max-width: 1300px) { .at-g3 { grid-template-columns: 1fr 1fr; } .at-g3 > :nth-child(2) { grid-column: 1 / -1; order: 3; } }
@media (max-width: 1050px) {
  .at-g2, .at-g3 { grid-template-columns: 1fr; }
  .at-ledger { grid-template-columns: repeat(2, 1fr); }
  .at-tile + .at-tile { border-left: 0; border-top: 1px solid #ece8de; }
}
@media (prefers-reduced-motion: reduce) { .at-in { animation: none; opacity: 1; } }
`;
