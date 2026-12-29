"use client";

import { useMemo, useState } from "react";
import { ALGERIA_VIEWBOX, WILAYAS as GEO } from "@/lib/algeria-map";
import { WILAYAS as NAMES } from "@/lib/wilayas";
import { PARENT } from "../_lib/regions";

const pad = (n: number) => String(n).padStart(2, "0");

export default function ReachMap({ counts, noGps }: { counts: Record<number, number>; noGps: number }) {
  const [hover, setHover] = useState<number | null>(null);

  const regions = useMemo(() => {
    const total = new Map<number, number>();
    const inside = new Map<number, string[]>();
    for (const [key, n] of Object.entries(counts)) {
      const code = Number(key);
      const region = PARENT[code] ?? code;
      total.set(region, (total.get(region) ?? 0) + n);
      if (PARENT[code]) inside.set(region, [...(inside.get(region) ?? []), NAMES[code]]);
    }
    return GEO.map((g) => ({ ...g, name: NAMES[g.code] ?? g.name, n: total.get(g.code) ?? 0, children: inside.get(g.code) ?? [] }));
  }, [counts]);

  const active = regions.find((r) => r.code === hover) ?? null;
  const plural = (n: number) => `${n} point${n > 1 ? "s" : ""} of sale`;

  return (
    <div style={{ position: "relative", padding: "0 24px 20px" }}>
      <style>{CSS}</style>

      <svg viewBox={ALGERIA_VIEWBOX.join(" ")} role="img" aria-label="Map of Algeria showing wilayas with a point of sale" style={{ display: "block", width: "100%", height: "auto", maxHeight: 580, margin: "0 auto" }}>
        {regions.map((r) => (
          <path
            key={r.code}
            d={r.d}
            className={`rm-r ${r.n ? "rm-on" : "rm-off"}`}
            style={{ ["--d" as string]: `${(r.cx / 1000) * 0.9 + (r.cy / 993) * 0.35}s`, fillOpacity: r.n ? (r.n === 1 ? 0.84 : r.n === 2 ? 0.93 : 1) : undefined }}
            onMouseEnter={() => setHover(r.code)}
            onMouseLeave={() => setHover((h) => (h === r.code ? null : h))}
          />
        ))}

        {active && <path d={active.d} fill="none" stroke="#1c1c1a" strokeWidth={2.2} strokeLinejoin="round" pointerEvents="none" />}

        {regions.filter((r) => r.n).map((r, i) => (
          <g key={r.code} pointerEvents="none">
            <circle className="rm-ring" cx={r.cx} cy={r.cy} r={5} style={{ animationDelay: `${(i % 7) * 0.33}s` }} />
            <circle cx={r.cx} cy={r.cy} r={4.2} fill="#E8372C" stroke="#fff" strokeWidth={1.6} />
          </g>
        ))}
      </svg>

      <div style={{ position: "absolute", left: 24, bottom: 20, maxWidth: 230, color: "#fff", pointerEvents: "none" }}>
        <div style={{ fontFamily: "'Bricolage Grotesque','Inter',sans-serif", fontSize: 17, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
          {active ? `${pad(active.code)} · ${active.name}` : "Algeria"}
        </div>
        <div style={{ fontSize: 11.5, marginTop: 4, opacity: 0.85, lineHeight: 1.35 }}>
          {active
            ? active.n
              ? `${plural(active.n)}${active.children.length ? ` · incl. ${active.children.join(", ")}` : ""}`
              : "No point of sale yet"
            : "Hover a wilaya"}
        </div>
      </div>

      <div style={{ position: "absolute", right: 24, bottom: 20, textAlign: "right", color: "#fff", fontSize: 11.5, lineHeight: 1.7, pointerEvents: "none" }}>
        <div><span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: "#fff", marginRight: 7 }} />point of sale</div>
        <div><span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: "rgba(255,255,255,0.22)", marginRight: 7 }} />not covered yet</div>
        {noGps > 0 && <div style={{ opacity: 0.8 }}>{noGps} missing GPS</div>}
      </div>
    </div>
  );
}

const CSS = `
@keyframes rmIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes rmPulse { 0% { transform: scale(1); opacity: .75; } 100% { transform: scale(3.4); opacity: 0; } }
.rm-r { stroke: #d42d23; stroke-width: 1.3; stroke-linejoin: round; cursor: pointer; opacity: 0; animation: rmIn .6s ease both; animation-delay: var(--d, 0s); transition: fill .15s; }
.rm-on { fill: #fff; }
.rm-off { fill: rgba(255,255,255,.14); }
.rm-on:hover { fill: #ffe4e1; }
.rm-off:hover { fill: rgba(255,255,255,.34); }
.rm-ring { fill: none; stroke: #E8372C; stroke-width: 1.6; transform-box: fill-box; transform-origin: center; animation: rmPulse 2.4s ease-out infinite; }
@media (prefers-reduced-motion: reduce) { .rm-r { animation: none; opacity: 1; } .rm-ring { animation: none; opacity: 0; } }
`;
