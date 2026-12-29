"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "../_actions";

type Counts = Partial<Record<"products" | "categories" | "colors" | "articles" | "distributors", number>>;

const DISPLAY = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";

const GROUPS: { label?: string; items: { href: string; label: string; icon: () => React.ReactElement; count?: keyof Counts; exact?: boolean }[] }[] = [
  { items: [{ href: "/paintiro/atelier", label: "Overview", icon: IcoHome, exact: true }] },
  {
    label: "Catalog",
    items: [
      { href: "/paintiro/atelier/products",   label: "Products",   icon: IcoProducts,   count: "products" },
      { href: "/paintiro/atelier/categories", label: "Categories", icon: IcoCategories, count: "categories" },
      { href: "/paintiro/atelier/colors",     label: "Colors",     icon: IcoColors,     count: "colors" },
    ],
  },
  {
    label: "Reach",
    items: [
      { href: "/paintiro/atelier/articles",     label: "Journal",      icon: IcoJournal, count: "articles" },
      { href: "/paintiro/atelier/distributors", label: "Distributors", icon: IcoPin,     count: "distributors" },
    ],
  },
];

export default function AtelierNav({ adminName, counts }: { adminName: string; counts: Counts }) {
  const path = usePathname();

  return (
    <aside className="dock">
      <style>{CSS}</style>

      <div className="dock-brand">
        <span className="dock-logo" aria-hidden>P</span>
        <div>
          <div className="dock-word">PAINTIRO</div>
          <div className="dock-sub"><i /> Atelier</div>
        </div>
      </div>

      <nav className="dock-nav">
        {GROUPS.map((g, gi) => (
          <div key={gi} className="dock-group">
            {g.label && <p className="dock-label">{g.label}</p>}
            {g.items.map(({ href, label, icon: Icon, count, exact }) => {
              const active = exact ? path === href : path.startsWith(href);
              const n = count ? counts[count] : undefined;
              return (
                <Link key={href} href={href} className={`dock-item${active ? " on" : ""}`} aria-current={active ? "page" : undefined}>
                  <span className="dock-ico"><Icon /></span>
                  <span className="dock-text">{label}</span>
                  {n != null && <span className="dock-n">{n}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="dock-foot">
        <a href="/" target="_blank" rel="noreferrer" className="dock-site">
          Open website
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2h6v6M10 2L2.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
        <div className="dock-me">
          <span className="dock-ava">{adminName.slice(0, 1).toUpperCase()}</span>
          <div className="dock-who">
            <b>{adminName}</b>
            <span>Administrator</span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="dock-out" title="Sign out" aria-label="Sign out">
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M6 7.5h7M10.5 5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 2H3a1 1 0 00-1 1v9a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

const ico = { width: 18, height: 18, viewBox: "0 0 18 18", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function IcoHome() { return <svg {...ico}><path d="M2.5 8.2L9 2.8l6.5 5.4M4 7.3V15h3.7v-4.3h2.6V15H14V7.3" /></svg>; }
function IcoProducts() { return <svg {...ico}><path d="M3 6.2c0-1 2.7-1.9 6-1.9s6 .9 6 1.9v6.1c0 1-2.7 1.9-6 1.9s-6-.9-6-1.9V6.2z" /><path d="M3 6.2c0 1 2.7 1.9 6 1.9s6-.9 6-1.9M9 8.1v6.1" /></svg>; }
function IcoCategories() { return <svg {...ico}><rect x="2.5" y="2.5" width="5.2" height="5.2" rx="1.4" /><rect x="10.3" y="2.5" width="5.2" height="5.2" rx="1.4" /><rect x="2.5" y="10.3" width="5.2" height="5.2" rx="1.4" /><rect x="10.3" y="10.3" width="5.2" height="5.2" rx="1.4" /></svg>; }
function IcoColors() { return <svg {...ico}><path d="M9 2.2C6 5.6 4 8.2 4 10.6a5 5 0 0010 0c0-2.4-2-5-5-8.4z" /><path d="M7 11.4a2.2 2.2 0 002 1.6" /></svg>; }
function IcoJournal() { return <svg {...ico}><path d="M4 2.8h7.2L14.5 6v9.2H4V2.8z" /><path d="M11 2.8V6h3.5M6.5 9h5M6.5 11.8h3.2" /></svg>; }
function IcoPin() { return <svg {...ico}><path d="M9 15.8s5-4.3 5-8.2a5 5 0 00-10 0c0 3.9 5 8.2 5 8.2z" /><circle cx="9" cy="7.6" r="1.8" /></svg>; }

const CSS = `
.dock { position: fixed; z-index: 100; top: 14px; left: 14px; bottom: 14px; width: 236px; display: flex; flex-direction: column; padding: 18px 12px 12px; border-radius: 28px; color: #fff; overflow: hidden;
  background: radial-gradient(90% 40% at 0% 0%, rgba(232,55,44,.26) 0%, transparent 70%), #171715;
  box-shadow: 0 24px 50px -20px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.05); }
.dock-brand { display: flex; align-items: center; gap: 12px; padding: 4px 8px 22px; }
.dock-logo { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 13px; background: #E8372C; color: #fff; font: 800 24px/1 ${DISPLAY}; transform: rotate(-6deg); box-shadow: 0 8px 18px rgba(232,55,44,.45), inset 0 -3px 0 rgba(0,0,0,.18); }
.dock-word { font: 800 15px/1 ${DISPLAY}; letter-spacing: .1em; }
.dock-sub { display: flex; align-items: center; gap: 6px; margin-top: 5px; font-size: 10.5px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: rgba(255,255,255,.45); }
.dock-sub i { width: 6px; height: 6px; border-radius: 50%; background: #3ddc84; box-shadow: 0 0 0 3px rgba(61,220,132,.18); }

.dock-nav { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 18px; }
.dock-label { margin: 0 0 6px; padding: 0 12px; font-size: 10px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: rgba(255,255,255,.32); }
.dock-item { position: relative; display: flex; align-items: center; gap: 12px; height: 44px; padding: 0 12px; margin-bottom: 2px; border-radius: 15px; text-decoration: none; color: rgba(255,255,255,.62); font-size: 13.5px; font-weight: 600; transition: background .18s, color .18s; }
.dock-ico { display: grid; place-items: center; transition: transform .2s cubic-bezier(.2,.8,.2,1); }
.dock-text { flex: 1; }
.dock-n { min-width: 24px; padding: 3px 7px; border-radius: 999px; background: rgba(255,255,255,.08); font: 700 11px/1.2 ${DISPLAY}; text-align: center; color: rgba(255,255,255,.55); transition: background .18s, color .18s; }
.dock-item:hover { background: rgba(255,255,255,.07); color: #fff; }
.dock-item:hover .dock-ico { transform: translateX(2px) scale(1.08); }
.dock-item.on { background: #E8372C; color: #fff; box-shadow: 0 10px 22px -8px rgba(232,55,44,.7), inset 0 -2px 0 rgba(0,0,0,.14); }
.dock-item.on .dock-n { background: rgba(255,255,255,.22); color: #fff; }

.dock-foot { display: flex; flex-direction: column; gap: 10px; padding-top: 12px; }
.dock-site { display: flex; align-items: center; justify-content: space-between; height: 38px; padding: 0 14px; border-radius: 13px; border: 1px dashed rgba(255,255,255,.16); text-decoration: none; color: rgba(255,255,255,.55); font-size: 12px; font-weight: 600; transition: all .18s; }
.dock-site:hover { border-color: rgba(255,255,255,.4); color: #fff; }
.dock-me { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 8px; border-radius: 18px; background: rgba(255,255,255,.06); }
.dock-ava { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 12px; background: #fff; color: #171715; font: 800 15px/1 ${DISPLAY}; flex-shrink: 0; }
.dock-who { flex: 1; min-width: 0; line-height: 1.25; }
.dock-who b { display: block; font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dock-who span { font-size: 10.5px; color: rgba(255,255,255,.42); }
.dock-out { display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 11px; background: transparent; color: rgba(255,255,255,.5); cursor: pointer; transition: all .18s; }
.dock-out:hover { background: rgba(232,55,44,.2); color: #ff7a6e; }
`;
