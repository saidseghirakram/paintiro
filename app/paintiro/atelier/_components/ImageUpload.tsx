"use client";

import { useId, useRef, useState } from "react";

const RED = "#E8372C";
const INK = "#1c1c1a";

type Uploaded = { url: string; width: number; height: number; bytes: number };

export async function uploadImageFile(file: File): Promise<Uploaded> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/paintiro/atelier/upload", { method: "POST", body: fd });
  const json = (await res.json().catch(() => ({}))) as Partial<Uploaded> & { error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? `Upload failed (${res.status})`);
  return json as Uploaded;
}

export async function uploadImage(file: File): Promise<string> {
  return (await uploadImageFile(file)).url;
}

const kb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const firstImage = (list: FileList | null | undefined) =>
  Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));

/**
 * Drop / click / paste an image file. The file itself is stored in the
 * database; the form only carries its internal address (hidden input `name`).
 */
export function ImageDrop({
  name, value = "", label, height = 200, fit = "contain",
}: { name: string; value?: string; label: string; height?: number; fit?: "contain" | "cover" }) {
  const [url, setUrl] = useState(value);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const take = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true); setError(null);
    try {
      const img = await uploadImageFile(file);
      setUrl(img.url);
      setInfo(`${file.name} · ${img.width}×${img.height}px · ${kb(img.bytes)} (was ${kb(file.size)})`);
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="iu-wrap">
      <style>{CSS}</style>
      <div className="iu-head">
        <label htmlFor={id} className="iu-label">{label}</label>
        <button type="button" className="iu-link" onClick={() => input.current?.click()}>
          {url ? "Replace image" : "Choose image"}
        </button>
      </div>
      <input type="hidden" name={name} value={url} />

      <div
        role="button"
        tabIndex={0}
        className={`iu-zone${over ? " over" : ""}${url ? " has" : ""}`}
        style={{ height }}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(firstImage(e.dataTransfer.files)); }}
        onPaste={(e) => take(firstImage(e.clipboardData.files))}
      >
        <input id={id} ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" hidden onChange={(e) => { take(firstImage(e.target.files)); e.target.value = ""; }} />
        {url ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" style={{ objectFit: fit }} />
            <span className="iu-replace">Click or drop to replace</span>
            <button type="button" className="iu-remove" onClick={(e) => { e.stopPropagation(); setUrl(""); setInfo(null); }}>Remove</button>
          </>
        ) : (
          <span className="iu-empty">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
            <b>Drop an image here</b>
            <small>or click to choose from your computer · PNG, JPG, WebP · up to 12 MB</small>
          </span>
        )}
        {busy && <span className="iu-busy"><i /> Uploading…</span>}
      </div>
      {info && <p className="iu-info">Uploaded {info}. Click Save to apply.</p>}
      {error && <p className="iu-err">{error}</p>}
    </div>
  );
}

/** Multi-file drop target that hands each uploaded URL to `onUploaded`. */
export function GalleryDrop({ onUploaded }: { onUploaded: (url: string) => Promise<void> | void }) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const take = async (files: File[]) => {
    if (!files.length) return;
    setError(null);
    setBusy(files.length);
    for (const f of files) {
      try { await onUploaded(await uploadImage(f)); }
      catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
      setBusy((n) => n - 1);
    }
  };

  return (
    <div className="iu-wrap">
      <style>{CSS}</style>
      <div
        role="button"
        tabIndex={0}
        className={`iu-zone small${over ? " over" : ""}`}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(firstImage(e.dataTransfer.files)); }}
      >
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { take(firstImage(e.target.files)); e.target.value = ""; }} />
        <span className="iu-empty row">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          <b>{busy ? `Uploading ${busy}…` : "Add photos"}</b>
          <small>drop several at once</small>
        </span>
      </div>
      {error && <p className="iu-err">{error}</p>}
    </div>
  );
}

const CSS = `
.iu-wrap { display: flex; flex-direction: column; gap: 8px; }
.iu-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.iu-label { font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #8f8b82; }
.iu-link { border: 0; background: none; padding: 0; cursor: pointer; font: 600 11.5px 'Inter', sans-serif; color: #8f8b82; text-decoration: underline; text-underline-offset: 3px; }
.iu-link:hover { color: ${RED}; }
.iu-info { margin: 0; font-size: 11.5px; color: #2f8a4a; font-weight: 600; }
.iu-zone { position: relative; display: grid; place-items: center; overflow: hidden; border-radius: 14px; border: 2px dashed #ddd6c5; background: repeating-conic-gradient(#f6f4ef 0 25%, #fbfaf7 0 50%) 0 0 / 18px 18px; cursor: pointer; outline: 0; transition: border-color .15s, background-color .15s; }
.iu-zone.small { height: 76px; background: #fbfaf7; }
.iu-zone.has { border-style: solid; border-color: #ece8de; }
.iu-zone:hover, .iu-zone:focus-visible, .iu-zone.over { border-color: ${RED}; }
.iu-zone.over { background-color: #fff3f1; }
.iu-zone img { position: absolute; inset: 10px; width: calc(100% - 20px); height: calc(100% - 20px); }
.iu-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; color: #a29e94; text-align: center; padding: 0 16px; }
.iu-empty.row { flex-direction: row; gap: 8px; }
.iu-empty b { font: 700 13px 'Inter', sans-serif; color: ${INK}; }
.iu-empty small { font-size: 11.5px; }
.iu-zone:hover .iu-empty svg, .iu-zone.over .iu-empty svg { color: ${RED}; }
.iu-replace { position: absolute; left: 10px; bottom: 10px; background: ${INK}; color: #fff; font: 700 11px 'Inter', sans-serif; padding: 5px 11px; border-radius: 999px; opacity: 0; transition: opacity .15s; }
.iu-remove { position: absolute; right: 10px; top: 10px; border: 0; cursor: pointer; background: #fff; color: ${RED}; font: 700 11px 'Inter', sans-serif; padding: 5px 11px; border-radius: 999px; box-shadow: 0 2px 8px rgba(0,0,0,.12); opacity: 0; transition: opacity .15s; }
.iu-zone:hover .iu-replace, .iu-zone:hover .iu-remove, .iu-zone:focus-visible .iu-replace { opacity: 1; }
.iu-busy { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px; background: rgba(255,255,255,.85); font: 700 12.5px 'Inter', sans-serif; color: ${INK}; }
.iu-busy i { width: 16px; height: 16px; border-radius: 50%; border: 2.5px solid #eadfdc; border-top-color: ${RED}; animation: iuSpin .7s linear infinite; }
@keyframes iuSpin { to { transform: rotate(360deg); } }
.iu-err { margin: 0; font-size: 12px; font-weight: 600; color: ${RED}; }
`;
