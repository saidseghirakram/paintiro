"use client";
import React, { useEffect } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
};

export default function AtelierModal({ title, open, onClose, children, wide }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) {
      document.addEventListener("keydown", handler);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div style={OVERLAY} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ ...MODAL, maxWidth: wide ? 780 : 560 }}>
        <div style={HEADER}>
          <h2 style={TITLE}>{title}</h2>
          <button onClick={onClose} style={CLOSE} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="#9b9b94" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div style={BODY}>{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label, name, type = "text", value, required, hint, options, rows: textRows, readOnly,
}: {
  label: string; name: string; type?: string; value?: string; required?: boolean; readOnly?: boolean;
  hint?: string; options?: { value: string; label: string }[]; rows?: number;
}) {
  const sharedStyle: React.CSSProperties = {
    background: "#fff", border: "1px solid #dddad3",
    borderRadius: 9, padding: "10px 13px",
    color: "#1c1c1a", fontSize: 13.5, outline: "none", width: "100%",
    fontFamily: "inherit", boxSizing: "border-box",
    transition: "border-color 0.15s",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={LABEL_STYLE}>
        {label}{required && <span style={{ color: "#E8372C", marginLeft: 2 }}>*</span>}
      </label>
      {type === "select" && options ? (
        <select name={name} defaultValue={value ?? ""} required={required} style={{ ...sharedStyle, appearance: "auto" }}>
          <option value="">— choose —</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea
          name={name} defaultValue={value} required={required}
          rows={textRows ?? 4}
          style={{ ...sharedStyle, resize: "vertical", lineHeight: 1.6 }}
        />
      ) : type === "color" ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <input type="color" name={`${name}_picker`} defaultValue={value || "#ffffff"}
            style={{ ...sharedStyle, width: 46, height: 42, padding: 4, cursor: "pointer", flex: "0 0 auto" }} />
          <input type="text" name={name} defaultValue={value}
            style={{ ...sharedStyle, flex: 1 }} placeholder="#rrggbb" />
        </div>
      ) : (
        <input type={type} name={name} defaultValue={value} required={required} readOnly={readOnly}
          style={readOnly ? { ...sharedStyle, background: "#f5f4f1", color: "#8f8b82", cursor: "not-allowed" } : sharedStyle} />
      )}
      {hint && <span style={{ fontSize: 11.5, color: "#b0aca3" }}>{hint}</span>}
    </div>
  );
}

export function FieldRow({ children, cols = 2 }: { children: React.ReactNode; cols?: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16 }}>
      {children}
    </div>
  );
}

export function FormActions({ onCancel, submitLabel = "Save changes", error }: { onCancel: () => void; submitLabel?: string; error?: string | null }) {
  const { pending } = useFormStatus();
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, paddingTop: 10, borderTop: "1px solid #f0ede6", marginTop: 4 }}>
      {error && <span role="alert" style={{ marginRight: "auto", fontSize: 12.5, fontWeight: 600, color: "#E8372C" }}>{error}</span>}
      <button type="button" onClick={onCancel} style={CANCEL}>Cancel</button>
      <button type="submit" disabled={pending} style={{ ...SUBMIT, opacity: pending ? 0.7 : 1, cursor: pending ? "wait" : "pointer" }}>{pending ? "Saving…" : submitLabel}</button>
    </div>
  );
}

const OVERLAY: React.CSSProperties = {
  position: "fixed", inset: 0, zIndex: 200,
  background: "rgba(10, 10, 8, 0.28)",
  display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
};
const MODAL: React.CSSProperties = {
  width: "100%", background: "#faf9f6",
  border: "1px solid #e0ddd6", borderRadius: 18,
  display: "flex", flexDirection: "column",
  maxHeight: "90vh", boxShadow: "0 24px 64px rgba(0,0,0,0.14)",
};
const HEADER: React.CSSProperties = {
  display: "flex", alignItems: "center", justifyContent: "space-between",
  padding: "20px 26px 18px",
  borderBottom: "1px solid #eeebe4",
};
const TITLE: React.CSSProperties = {
  fontSize: 16, fontWeight: 700, color: "#1c1c1a", margin: 0,
};
const CLOSE: React.CSSProperties = {
  background: "#f2f0eb", border: "none", borderRadius: 8,
  width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", padding: 0,
};
const BODY: React.CSSProperties = {
  padding: "24px 26px 26px", overflowY: "auto",
  display: "flex", flexDirection: "column", gap: 18,
};
const LABEL_STYLE: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, letterSpacing: "0.04em",
  color: "#6b6760", textTransform: "uppercase",
};
const CANCEL: React.CSSProperties = {
  background: "#fff", border: "1px solid #dddad3",
  borderRadius: 9, padding: "9px 22px",
  fontSize: 13.5, fontWeight: 500, color: "#6b6760", cursor: "pointer",
};
const SUBMIT: React.CSSProperties = {
  background: "#E8372C", border: "none",
  borderRadius: 9, padding: "9px 26px",
  fontSize: 13.5, fontWeight: 600, color: "#fff", cursor: "pointer",
  boxShadow: "0 2px 8px rgba(232,55,44,0.3)",
};
