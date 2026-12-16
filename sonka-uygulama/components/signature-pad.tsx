"use client";
// [MÜŞTERİ 10b.17] Müşteri imzası: parmakla ya da fareyle çizilir, PNG olarak gizli alana yazılır (yeni paket yok).
import { useEffect, useRef, useState } from "react";

export function SignaturePad({ name = "signature", height = 160, onChange }: { name?: string; height?: number; onChange?: (dataUrl: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [val, setVal] = useState("");
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const c = ref.current!;
    const fit = () => {
      const r = c.getBoundingClientRect();
      c.width = Math.max(200, Math.round(r.width));
      c.height = height;
      const g = c.getContext("2d")!;
      g.lineWidth = 2.2; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#111";
      dirty.current = false; setVal(""); onChange?.("");
    };
    fit();
    // ekran döndüğünde boyut değişir; çizim silinir (yeniden imzalanır)
    const ro = new ResizeObserver(() => { if (Math.abs(c.getBoundingClientRect().width - c.width) > 4) fit(); });
    ro.observe(c);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height]);

  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    ref.current!.setPointerCapture(e.pointerId);
    drawing.current = true;
    const g = ref.current!.getContext("2d")!; const [x, y] = pos(e);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.1, y + 0.1); g.stroke();
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const g = ref.current!.getContext("2d")!; const [x, y] = pos(e);
    g.lineTo(x, y); g.stroke(); dirty.current = true;
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (dirty.current) { const v = ref.current!.toDataURL("image/png"); setVal(v); onChange?.(v); }
  };
  const clear = () => {
    const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    dirty.current = false; setVal(""); onChange?.("");
  };
  return (
    <div className="sigpad">
      <canvas ref={ref} style={{ width: "100%", height, touchAction: "none", border: "1px dashed var(--line, #bbb)", borderRadius: 8, background: "#fff", display: "block" }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} aria-label="İmza alanı" />
      <input type="hidden" name={name} value={val} />
      <div className="small muted" style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span>{val ? "İmza alındı" : "Bu alana imzalayın"}</span>
        <button type="button" className="sm" onClick={clear}>Temizle</button>
      </div>
    </div>
  );
}
