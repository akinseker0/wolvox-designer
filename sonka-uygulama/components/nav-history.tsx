"use client";
// [MÜŞTERİ 2026-12-25] Menü düğmesinin yanında programın kendi geri / ileri düğmeleri. Tarayıcının geçmişini kullanır
// (filtreli listeye dönünce adres ve filtre korunur), ama yalnız bu sekmede Sonka içinde açılan sayfalar arasında gezer:
// girişten sonraki ilk sayfada geri, en son sayfada ileri pasiftir; giriş sayfasına ya da Sonka dışına çıkmaz.
// Her geçmiş kaydına sıra numarası (__sk) yazılır; Next.js geçmişi değiştirdiğinde numara korunur.
// [MÜŞTERİ 2026-12-25] Kaydedilmemiş formdan çıkarken uyarı: kayıt formuna (sunucu işlemi / POST) yazılmışsa sayfadan
// çıkmadan önce "Sayfada kal / Kaydetmeden çık" sorulur. Geri / ileri düğmeleri, sayfa içi bağlantılar, Ctrl K, tarayıcının
// geri / ileri düğmesi ve sekmeyi kapatma / yenileme (tarayıcının kendi sorusu) için. Arama / filtre formları (GET), arama
// pencereleri (dialog), üst çubuk ve menü sayılmaz; form gönderilince ve sayfa değişince sıfırlanır.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const KEY = "sonka_gecmis";
type St = { pos: number; max: number };
const read = (): St | null => { try { const v = JSON.parse(sessionStorage.getItem(KEY) || "null"); return v && Number.isInteger(v.pos) ? v : null; } catch { return null; } };
const save = (s: St) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const idxOf = (state: unknown) => { const v = (state as { __sk?: unknown } | null)?.__sk; return Number.isInteger(v) ? (v as number) : null; };

// ── kaydedilmemiş değişiklik
const dirty = new Set<HTMLFormElement>();
const isGet = (f: HTMLFormElement) => (f.getAttribute("method") ?? "").toLowerCase() === "get" || (!f.getAttribute("method") && !f.querySelector('input[name^="$ACTION_"]') && !(f.getAttribute("action") ?? "").startsWith("javascript:"));
const isDirty = () => { for (const f of dirty) if (!f.isConnected) dirty.delete(f); return dirty.size > 0; };
let ask: ((leave: () => void) => void) | null = null;
/** Kaydedilmemiş değişiklik varsa sorar; çıkılacaksa true. Kodla sayfa değiştiren yerler (ör. Ctrl K) kullanır. */
export function confirmLeave(): Promise<boolean> {
  if (!isDirty() || !ask) return Promise.resolve(true);
  return new Promise((res) => { let done = false; ask!(() => { done = true; dirty.clear(); res(true); }); pendingCancel = () => { if (!done) res(false); }; });
}
let pendingCancel: (() => void) | null = null;
function guard(leave: () => void) {
  if (!isDirty() || !ask) { leave(); return; }
  ask(() => { dirty.clear(); leave(); });
}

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
  const sameUrl = (url?: string | URL | null) => url == null || new URL(String(url), location.href).href === location.href;
  h.pushState = function (data: unknown, unused: string, url?: string | URL | null) {
    if (!sameUrl(url)) dirty.clear();
    st = { pos: st.pos + 1, max: st.pos + 1 };
    push({ ...((data as object) ?? {}), __sk: st.pos }, unused, url);
    emit();
  };
  h.replaceState = function (data: unknown, unused: string, url?: string | URL | null) {
    if (!sameUrl(url)) dirty.clear();
    replace({ ...((data as object) ?? {}), __sk: st.pos }, unused, url);
  };
  // Tarayıcının geri / ileri düğmesi: bu dinleyici Next.js'inkinden önce kurulur (alt bileşenin etkisi önce çalışır).
  // Kaydedilmemiş değişiklik varsa sayfa değişmeden önceki kayda dönülür ve sorulur.
  let restoring = false;
  window.addEventListener("popstate", (e) => {
    const i = idxOf(e.state);
    if (restoring) { restoring = false; e.stopImmediatePropagation(); return; }
    if (i != null && i !== st.pos && isDirty() && ask) {
      e.stopImmediatePropagation();
      const delta = st.pos - i;
      restoring = true;
      h.go(delta);
      ask(() => { dirty.clear(); h.go(-delta); });
      return;
    }
    dirty.clear();
    if (i != null) st = { pos: i, max: Math.max(st.max, i) };
    emit();
  });
  // Yazılanlar: yalnız kullanıcının yazdığı / seçtiği, kayıt formlarındaki alanlar
  const mark = (e: Event) => {
    if (!e.isTrusted) return;
    const t = e.target as Element | null;
    if (!t?.closest || t.closest("dialog, .app-header, .app-sidebar, [data-no-guard]")) return;
    if (t instanceof HTMLInputElement && t.type === "checkbox" && t.name === "ids") return; // listede satır seçimi
    const f = (t as HTMLInputElement).form ?? t.closest("form");
    if (f && !isGet(f)) dirty.add(f);
  };
  document.addEventListener("input", mark, true);
  document.addEventListener("change", mark, true);
  window.addEventListener("submit", (e) => {
    const f = e.target as HTMLFormElement;
    if (!isGet(f)) { dirty.clear(); return; } // kayıt gönderildi
    // arama / filtre formu sayfayı değiştirir: başka formda yazılan varsa sor
    if (isDirty() && ask && !e.defaultPrevented) {
      const sub = (e as SubmitEvent).submitter ?? null;
      e.preventDefault(); e.stopImmediatePropagation();
      ask(() => { dirty.clear(); f.requestSubmit(sub as HTMLElement | null ?? undefined); });
    }
  }, true);
  // Sayfa içi bağlantılar (Next.js Link ve düz bağlantılar)
  window.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !isDirty() || !ask) return;
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("dialog")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    if (/\/(disa-aktar|pdf)\b|-pdf\//.test(u.pathname)) return; // indirme
    e.preventDefault(); e.stopImmediatePropagation();
    ask(() => { dirty.clear(); a.click(); });
  }, true);
  // Sekmeyi kapatma / yenileme / tam sayfa geçiş: tarayıcının kendi sorusu
  window.addEventListener("beforeunload", (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ""; } });
  emit();
}

export function NavHistory() {
  const [s, setS] = useState<St>({ pos: 0, max: 0 });
  const [leaveFn, setLeaveFn] = useState<(() => void) | null>(null);
  useEffect(() => {
    ask = (leave) => { delete document.documentElement.dataset.mnav; setLeaveFn(() => leave); };
    install();
    const f = () => setS({ ...st });
    listeners.add(f); f();
    return () => { listeners.delete(f); ask = null; };
  }, []);
  const stay = () => { setLeaveFn(null); pendingCancel?.(); pendingCancel = null; };
  const go = () => { const f = leaveFn; setLeaveFn(null); pendingCancel = null; f?.(); };
  const canBack = s.pos > 0, canFwd = s.pos < s.max;
  return (
    <span className="nav-hist">
      <button type="button" className="hb" title="Geri" aria-label="Geri" disabled={!canBack} onClick={() => canBack && guard(() => window.history.back())}><ChevronLeft size={18} /></button>
      <button type="button" className="hb" title="İleri" aria-label="İleri" disabled={!canFwd} onClick={() => canFwd && guard(() => window.history.forward())}><ChevronRight size={18} /></button>
      {leaveFn ? createPortal(
        <div className="modal-back leave-guard" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) stay(); }} onKeyDown={(e) => { if (e.key === "Escape") stay(); }}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="leave-q">
            <h3 id="leave-q">Kaydedilmemiş değişiklikler var. Sayfadan çıkılsın mı?</h3>
            <div className="actions" style={{ marginTop: 14 }}>
              <button type="button" className="primary" autoFocus onClick={stay}>Sayfada kal</button>
              <button type="button" className="danger" onClick={go}>Kaydetmeden çık</button>
            </div>
          </div>
        </div>, document.body
      ) : null}
    </span>
  );
}
