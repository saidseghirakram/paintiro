"use client";
import { useActionState } from "react";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <div style={WRAP}>
      <div style={SPLIT_LEFT}>
        <div style={LEFT_CONTENT}>
          <div style={{ marginBottom: 48 }}>
            <div style={LOGO_ROW}>
              <span style={RED_DOT} />
              <span style={LOGO_TXT}>PAINTIRO</span>
            </div>
            <p style={TAGLINE}>The color of Algerian spaces.</p>
          </div>

          <div style={PAINT_GRID}>
            {["#E8372C","#c47a2f","#2f8a4a","#3464b4","#7a4ab4","#e8c537","#1c1c1a","#f5f4f1"].map(c => (
              <div key={c} style={{ background: c, borderRadius: 10, aspectRatio: "1", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }} />
            ))}
          </div>

          <p style={LEFT_FOOT}>Restricted to authorized administrators only.</p>
        </div>
      </div>

      <div style={SPLIT_RIGHT}>
        <div style={FORM_CARD}>
          <div style={{ marginBottom: 32 }}>
            <h1 style={FORM_TITLE}>Sign in to Atelier</h1>
            <p style={FORM_SUB}>Manage your PAINTIRO catalog</p>
          </div>

          <form action={action} style={FORM}>
            <div style={FIELD}>
              <label style={LABEL} htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                autoComplete="email" required
                placeholder="admin@paintiro.dz"
                style={INPUT}
              />
            </div>
            <div style={FIELD}>
              <label style={LABEL} htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password"
                autoComplete="current-password" required
                placeholder="••••••••••••"
                style={INPUT}
              />
            </div>

            {state?.error && (
              <div style={ERROR_BOX}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="7" cy="7" r="6" stroke="#E8372C" strokeWidth="1.4"/>
                  <path d="M7 4v3.5" stroke="#E8372C" strokeWidth="1.4" strokeLinecap="round"/>
                  <circle cx="7" cy="10" r="0.75" fill="#E8372C"/>
                </svg>
                {state.error}
              </div>
            )}

            <button type="submit" disabled={pending} style={{ ...SUBMIT, opacity: pending ? 0.7 : 1 }}>
              {pending ? "Signing in…" : "Sign in →"}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        input::placeholder { color: #c8c5be; }
        input:focus { border-color: #E8372C !important; outline: none; box-shadow: 0 0 0 3px rgba(232,55,44,0.12); }
      `}</style>
    </div>
  );
}

const WRAP: React.CSSProperties = {
  display: "flex", minHeight: "100vh",
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  WebkitFontSmoothing: "antialiased",
};
const SPLIT_LEFT: React.CSSProperties = {
  flex: "0 0 420px", background: "#1c1c1a",
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: 48,
};
const LEFT_CONTENT: React.CSSProperties = {
  display: "flex", flexDirection: "column", height: "100%", width: "100%",
};
const LOGO_ROW: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, marginBottom: 14 };
const RED_DOT: React.CSSProperties = { width: 10, height: 10, borderRadius: "50%", background: "#E8372C" };
const LOGO_TXT: React.CSSProperties = { fontSize: 14, fontWeight: 800, letterSpacing: "0.12em", color: "#fff" };
const TAGLINE: React.CSSProperties = { fontSize: 24, fontWeight: 700, color: "#fff", lineHeight: 1.3, letterSpacing: "-0.02em", margin: 0, opacity: 0.9 };
const PAINT_GRID: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: "auto",
};
const LEFT_FOOT: React.CSSProperties = {
  fontSize: 11.5, color: "#555550", marginTop: 32,
  letterSpacing: "0.03em",
};
const SPLIT_RIGHT: React.CSSProperties = {
  flex: 1, background: "#f5f4f1",
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: 48,
};
const FORM_CARD: React.CSSProperties = { width: "100%", maxWidth: 400 };
const FORM_TITLE: React.CSSProperties = {
  fontSize: 26, fontWeight: 800, color: "#1c1c1a",
  letterSpacing: "-0.02em", margin: 0,
};
const FORM_SUB: React.CSSProperties = { fontSize: 14, color: "#9b9b94", marginTop: 6, margin: "6px 0 0" };
const FORM: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 18 };
const FIELD: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 7 };
const LABEL: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, letterSpacing: "0.04em",
  textTransform: "uppercase", color: "#6b6760",
};
const INPUT: React.CSSProperties = {
  background: "#fff", border: "1px solid #dddad3",
  borderRadius: 10, padding: "12px 14px",
  fontSize: 14, color: "#1c1c1a", fontFamily: "inherit",
  transition: "border-color 0.15s, box-shadow 0.15s",
  outline: "none",
};
const ERROR_BOX: React.CSSProperties = {
  display: "flex", alignItems: "flex-start", gap: 9,
  fontSize: 13, color: "#E8372C",
  background: "#fff5f4", border: "1px solid #fad5d2",
  borderRadius: 9, padding: "10px 13px",
};
const SUBMIT: React.CSSProperties = {
  background: "#E8372C", border: "none", borderRadius: 10,
  padding: "13px", fontSize: 14.5, fontWeight: 700,
  color: "#fff", cursor: "pointer", letterSpacing: "0.01em",
  boxShadow: "0 4px 14px rgba(232,55,44,0.35)",
  transition: "opacity 0.15s",
};
