"use client";
// [MÜŞTERİ 2026-12-25] Menü düğmesinin yanında programın kendi geri / ileri düğmeleri. Tarayıcının geçmişini kullanır
// (filtreli listeye dönünce adres ve filtre korunur), ama yalnız bu sekmede Sonka içinde açılan sayfalar arasında gezer:
// girişten sonraki ilk sayfada geri, en son sayfada ileri pasiftir; giriş sayfasına ya da Sonka dışına çıkmaz.
// Her geçmiş kaydına sıra numarası (__sk) yazılır; Next.js geçmişi değiştirdiğinde numara korunur.
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const KEY = "sonka_gecmis";
type St = { pos: number; max: number };
const read = (): St | null => { try { const v = JSON.parse(sessionStorage.getItem(KEY) || "null"); return v && Number.isInteger(v.pos) ? v : null; } catch { return null; } };
const save = (s: St) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const idxOf = (state: unknown) => { const v = (state as { __sk?: unknown } | null)?.__sk; return Number.isInteger(v) ? (v as number) : null; };

let st: St = { pos: 0, max: 0 };
let installed = false;
const listeners = new Set<() => void>();
const emit = () => { save(st); listeners.forEach((f) => f()); };

function install() {
  if (installed) return;
  installed = true;
  const h = window.history;
  const cur = idxOf(h.state);
  const prev = read();
  if (cur != null) st = { pos: cur, max: Math.max(cur, prev?.max ?? cur) }; // yenileme ya da geri gelinen kayıt
  else {
    // yeni kayıt: tam sayfa yüklemesiyle Sonka içinden gelindiyse sıra sürer; girişten ya da dışarıdan gelindiyse başlangıç
    let inside = false;
    try { const r = new URL(document.referrer); inside = r.origin === location.origin && !r.pathname.startsWith("/login"); } catch {}
    st = inside && prev ? { pos: prev.pos + 1, max: prev.pos + 1 } : { pos: 0, max: 0 };
    h.replaceState({ ...(h.state ?? {}), __sk: st.pos }, "", location.href);
  }
  const push = h.pushState.bind(h), replace = h.replaceState.bind(h);
  h.pushState = function (data: unknown, unused: string, url?: string | URL | null) {
    st = { pos: st.pos + 1, max: st.pos + 1 };
    push({ ...((data as object) ?? {}), __sk: st.pos }, unused, url);
    emit();
  };
  h.replaceState = function (data: unknown, unused: string, url?: string | URL | null) {
    replace({ ...((data as object) ?? {}), __sk: st.pos }, unused, url);
  };
  window.addEventListener("popstate", (e) => {
    const i = idxOf(e.state);
    if (i != null) st = { pos: i, max: Math.max(st.max, i) };
    emit();
  });
  emit();
}

export function NavHistory() {
  const [s, setS] = useState<St>({ pos: 0, max: 0 });
  useEffect(() => {
    install();
    const f = () => setS({ ...st });
    listeners.add(f); f();
    return () => { listeners.delete(f); };
  }, []);
  const canBack = s.pos > 0, canFwd = s.pos < s.max;
  return (
    <span className="nav-hist">
      <button type="button" className="hb" title="Geri" aria-label="Geri" disabled={!canBack} onClick={() => canBack && window.history.back()}><ChevronLeft size={18} /></button>
      <button type="button" className="hb" title="İleri" aria-label="İleri" disabled={!canFwd} onClick={() => canFwd && window.history.forward()}><ChevronRight size={18} /></button>
    </span>
  );
}
