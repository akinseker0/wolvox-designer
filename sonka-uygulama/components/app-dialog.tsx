"use client";
// [2026-12-21] Uygulamanın kendi soru / onay penceresi (tarayıcının prompt() ve confirm() pencereleri yerine).
// Kullanım: const [dialog, ask] = useAppDialog(); ... const ad = await ask.prompt({ title, label, value }); {dialog}
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Req =
  | { kind: "confirm"; title: string; text?: ReactNode; ok: string; danger?: boolean; resolve: (v: boolean) => void }
  | { kind: "prompt"; title: string; label: string; value: string; ok: string; maxLength?: number; resolve: (v: string | null) => void };

export type Ask = {
  confirm: (o: { title: string; text?: ReactNode; ok?: string; danger?: boolean }) => Promise<boolean>;
  prompt: (o: { title: string; label: string; value?: string; ok?: string; maxLength?: number }) => Promise<string | null>;
};

export function useAppDialog(): [ReactNode, Ask] {
  const [req, setReq] = useState<Req | null>(null);
  const [val, setVal] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (req && !d.open) { d.showModal(); if (req.kind === "prompt") setTimeout(() => { input.current?.focus(); input.current?.select(); }, 0); }
    if (!req && d.open) d.close();
  }, [req]);
  const finish = useCallback((ok: boolean) => {
    setReq((r) => {
      if (r?.kind === "confirm") r.resolve(ok);
      else if (r?.kind === "prompt") r.resolve(ok ? val.trim() || null : null);
      return null;
    });
  }, [val]);
  const ask: Ask = {
    confirm: (o) => new Promise((resolve) => setReq({ kind: "confirm", title: o.title, text: o.text, ok: o.ok ?? "Tamam", danger: o.danger, resolve })),
    prompt: (o) => new Promise((resolve) => { setVal(o.value ?? ""); setReq({ kind: "prompt", title: o.title, label: o.label, value: o.value ?? "", ok: o.ok ?? "Tamam", maxLength: o.maxLength, resolve }); }),
  };
  const node = (
    <dialog ref={ref} className="app-dialog" onCancel={(e) => { e.preventDefault(); finish(false); }} aria-labelledby="app-dialog-title"
      style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 18, minWidth: 320, maxWidth: 480, background: "var(--panel, #fff)", color: "var(--text, #222)" }}>
      {req ? (
        <form method="dialog" onSubmit={(e) => { e.preventDefault(); finish(true); }}>
          <h3 id="app-dialog-title" style={{ margin: "0 0 10px", fontSize: 16 }}>{req.title}</h3>
          {req.kind === "confirm" && req.text ? <div className="small" style={{ marginBottom: 12 }}>{req.text}</div> : null}
          {req.kind === "prompt" ? (
            <label className="f" style={{ display: "block", marginBottom: 12 }}>{req.label}
              <input ref={input} value={val} maxLength={req.maxLength ?? 60} onChange={(e) => setVal(e.target.value)} required style={{ width: "100%" }} />
            </label>
          ) : null}
          <div className="actions" style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn" onClick={() => finish(false)}>Vazgeç</button>
            <button type="submit" className={req.kind === "confirm" && req.danger ? "danger" : "primary"}>{req.ok}</button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
  return [node, ask];
}
