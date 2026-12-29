"use client";
import React from "react";

type Col<T> = {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
  width?: number | string;
};

type Props<T extends { id: string | number }> = {
  columns: Col<T>[];
  rows: T[];
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  emptyLabel?: string;
};

export default function AtelierTable<T extends { id: string | number }>({
  columns, rows, onEdit, onDelete, emptyLabel = "No items yet.",
}: Props<T>) {
  return (
    <div style={WRAP}>
      <table style={TABLE}>
        <thead>
          <tr style={{ background: "#faf9f6" }}>
            {columns.map(c => (
              <th key={c.key as string} style={{ ...TH, width: c.width }}>
                {c.label}
              </th>
            ))}
            {(onEdit || onDelete) && (
              <th style={{ ...TH, width: 110, textAlign: "right" }}>Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} style={EMPTY}>{emptyLabel}</td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr key={row.id} style={{ ...TR, background: i % 2 === 0 ? "#fff" : "#fdfcfa" }}>
              {columns.map(c => (
                <td key={c.key as string} style={TD}>
                  {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key as string] ?? "")}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td style={{ ...TD, textAlign: "right" }}>
                  <div style={ACTS}>
                    {onEdit && (
                      <button onClick={() => onEdit(row)} style={BTN_EDIT}>Edit</button>
                    )}
                    {onDelete && (
                      <button onClick={() => onDelete(row)} style={BTN_DEL}>Delete</button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const WRAP: React.CSSProperties = {
  background: "#fff", border: "1px solid #e8e5de",
  borderRadius: 14, overflow: "hidden",
  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
};
const TABLE: React.CSSProperties = { width: "100%", borderCollapse: "collapse" };
const TH: React.CSSProperties = {
  padding: "11px 16px", textAlign: "left",
  fontSize: 11, fontWeight: 700, letterSpacing: "0.07em",
  color: "#b0aca3", textTransform: "uppercase",
  borderBottom: "1px solid #eeebe4",
};
const TR: React.CSSProperties = { borderBottom: "1px solid #f2f0eb" };
const TD: React.CSSProperties = {
  padding: "13px 16px", fontSize: 13.5, color: "#3a3a36", verticalAlign: "middle",
};
const ACTS: React.CSSProperties = { display: "flex", gap: 6, justifyContent: "flex-end" };
const BTN_EDIT: React.CSSProperties = {
  background: "#fff", border: "1px solid #e0ddd6",
  borderRadius: 7, padding: "5px 14px",
  fontSize: 12, fontWeight: 500, color: "#6b6760", cursor: "pointer",
  transition: "border-color 0.1s",
};
const BTN_DEL: React.CSSProperties = {
  background: "#fff9f8", border: "1px solid #fad5d2",
  borderRadius: 7, padding: "5px 14px",
  fontSize: 12, fontWeight: 500, color: "#E8372C", cursor: "pointer",
};
const EMPTY: React.CSSProperties = {
  padding: "52px 16px", textAlign: "center",
  color: "#c0bdb5", fontSize: 13.5,
};
