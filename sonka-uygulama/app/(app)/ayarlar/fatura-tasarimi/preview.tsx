"use client";
// Fatura tasarımı: formdaki her değişiklikte sağdaki PDF önizlemesini (kaydetmeden) yeniler.
import { useEffect, useRef } from "react";

export function PreviewFrame({ form, base }: { form: string; base: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const f = document.getElementById(form) as HTMLFormElement | null;
    if (!f) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const q = new URLSearchParams();
        for (const [k, v] of new FormData(f).entries()) if (typeof v === "string" && !k.startsWith("$")) q.append(k, v);
        if (frame.current) frame.current.src = `${base}?${q.toString()}#toolbar=0`;
      }, 500);
    };
    f.addEventListener("input", refresh);
    f.addEventListener("change", refresh);
    refresh();
    return () => { clearTimeout(t); f.removeEventListener("input", refresh); f.removeEventListener("change", refresh); };
  }, [form, base]);
  return <iframe ref={frame} title="Fatura önizlemesi" style={{ width: "100%", height: 900, border: "1px solid var(--line, #ddd)", background: "#fff" }} />;
}
