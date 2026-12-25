"use client";
import { confirmLeave } from "@/components/nav-history";
// Ctrl K / Cmd K komut penceresi (00-genel.md "Genel arama"): boşken Hızlı işlemler, Modüller, Kısayollar;
// yazınca Müşteriler, Servisler, Sayfalar ve işlemler. Ok tuşları + Enter ile seçim, Esc kapatır.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type PaletteItem = { href: string; label: string; sub?: string };
type Group = { title: string; items: PaletteItem[] };

const SHORTCUTS: [string, string][] = [["Ctrl K", "Bu pencereyi aç"], ["↑ ↓", "Sonuçlar arasında gez"], ["Enter", "Seçileni aç"], ["Esc", "Kapat"]];

export function CommandPalette({ quick, modules }: { quick: PaletteItem[]; modules: PaletteItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Group[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
    };
    const o = () => setOpen(true);
    window.addEventListener("keydown", h);
    window.addEventListener("sonka:palette", o);
    return () => { window.removeEventListener("keydown", h); window.removeEventListener("sonka:palette", o); };
  }, []);
  useEffect(() => { if (open) { setQ(""); setRes(null); setSel(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);

  useEffect(() => {
    const t = q.trim();
    if (t.length < 2) { setRes(null); setLoading(false); return; }
    const my = ++seq.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/ara?q=${encodeURIComponent(t)}`, { cache: "no-store" });
        const j = (await r.json()) as { customers: PaletteItem[]; workOrders: PaletteItem[]; pages: PaletteItem[] };
        if (my !== seq.current) return;
        setRes([{ title: "Müşteriler", items: j.customers ?? [] }, { title: "Servisler", items: j.workOrders ?? [] }, { title: "Sayfalar ve işlemler", items: j.pages ?? [] }]);
        setSel(0);
      } catch { if (my === seq.current) setRes([]); }
      finally { if (my === seq.current) setLoading(false); }
    }, 200);
    return () => clearTimeout(timer);
  }, [q]);

  const groups: Group[] = useMemo(() => {
    const t = q.trim();
    const detail = t.length >= 2 ? [{ title: "Detaylı arama", items: [{ href: `/ara?q=${encodeURIComponent(t)}`, label: `"${t}" için tüm sonuçlar` }] }] : [];
    if (t.length < 2) return [{ title: "Hızlı işlemler", items: quick }, { title: "Modüller", items: modules }];
    return [...(res ?? []).filter((g) => g.items.length), ...detail];
  }, [q, res, quick, modules]);
  const flat = groups.flatMap((g) => g.items);

  const go = (it?: PaletteItem) => { if (!it) return; setOpen(false); void confirmLeave().then((ok) => { if (ok) router.push(it.href); }); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, flat.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); go(flat[sel]); }
  };
  useEffect(() => { document.getElementById(`cp-${sel}`)?.scrollIntoView({ block: "nearest" }); }, [sel]);

  if (!open) return null;
  let i = -1;
  return (
    <div className="cp-back" onMouseDown={() => setOpen(false)}>
      <div className="cp" role="dialog" aria-modal="true" aria-label="Komut penceresi" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <input ref={input} className="cp-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Müşteri, servis, telefon veya sayfa ara…" aria-label="Ara" />
        <div className="cp-list">
          {loading && !res ? <div className="cp-empty">Aranıyor…</div> : null}
          {q.trim().length >= 2 && res && !res.some((g) => g.items.length) ? <div className="cp-empty">Sonuç yok.</div> : null}
          {groups.map((g) => (
            <div key={g.title}>
              <div className="cp-h">{g.title}</div>
              {g.items.map((it) => {
                i++;
                const idx = i;
                return (
                  <button type="button" key={g.title + it.href} id={`cp-${idx}`} className={`cp-row ${idx === sel ? "on" : ""}`} onMouseEnter={() => setSel(idx)} onClick={() => go(it)}>
                    <span>{it.label}</span>{it.sub ? <small>{it.sub}</small> : null}
                  </button>
                );
              })}
            </div>
          ))}
          {q.trim().length < 2 ? (
            <div>
              <div className="cp-h">Kısayollar</div>
              {SHORTCUTS.map(([k, v]) => <div key={k} className="cp-kb"><kbd>{k}</kbd> {v}</div>)}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
