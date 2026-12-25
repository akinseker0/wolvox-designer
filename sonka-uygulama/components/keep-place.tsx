"use client";
// [MÜŞTERİ 2026-12-25] "Kaydet deyince sayfanın başına atıyor": kayıt formu (sunucu işlemi) aynı sayfaya dönünce ekran basılan
// yerde kalır; açık bölümler (Diğer vb.) açık kalır, liste içi kaydırma korunur. Başka sayfaya gidilirse o sayfa başından açılır.
// Geri / ileri ile dönülen sayfa da önceki konumuna gelir. Tek yerden, her sayfada çalışır (app/(app)/layout.tsx).
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type Snap = { y: number; open: string[]; scrolls: [number, number, number][]; anchor?: { id: string; top: number } };
type Pending = Snap & { path: string; at: number; closeKey?: string; btnY?: number; nav?: { href?: string; top: number } };
const PENDING = "sonka_yer", BACK = "sonka_yer_gecmis";
const FLASH = ["ok", "hata", "uyari"];

/** Adres, ok / hata / uyarı mesajları olmadan */
export function placePath(href = location.href) {
  const u = new URL(href, location.href);
  for (const k of FLASH) u.searchParams.delete(k);
  u.searchParams.sort();
  return u.pathname + (u.searchParams.toString() ? `?${u.searchParams}` : "");
}
/** Açık bölümün anahtarı: başlık metni + aynı başlıklılar içindeki sırası */
function detailsKeys() {
  const seen = new Map<string, number>();
  return [...document.querySelectorAll<HTMLDetailsElement>("main details")].map((d) => {
    const t = (d.querySelector(":scope > summary")?.textContent ?? "").trim().slice(0, 80);
    const i = seen.get(t) ?? 0; seen.set(t, i + 1);
    return { d, key: `${t}#${i}` };
  });
}
const scrollers = () => [...document.querySelectorAll<HTMLElement>("main .tbl-wrap, main .tscroll, main [data-keep-scroll]")];

function snap(from?: Element | null): Snap {
  const s: Snap = {
    y: window.scrollY,
    open: detailsKeys().filter((x) => x.d.open).map((x) => x.key),
    scrolls: scrollers().map((el, i) => [i, el.scrollLeft, el.scrollTop] as [number, number, number]).filter(([, l, t]) => l || t),
  };
  const host = from?.closest("[id]");
  if (host && host.id && host.closest("main")) s.anchor = { id: host.id, top: host.getBoundingClientRect().top };
  return s;
}

let userMoved = false;
let quietUntil = 0; // geri / ileri ve yerine koyma sırasında ara kaydırmalar geçmişe yazılmasın
function apply(s: Snap, closeKey?: string, nav?: Pending["nav"]) {
  const want = new Set(s.open);
  for (const { d, key } of detailsKeys()) if (want.has(key) && key !== closeKey) d.open = true;
  const sc = scrollers();
  for (const [i, l, t] of s.scrolls) if (sc[i]) { sc[i].scrollLeft = l; sc[i].scrollTop = t; }
  const go = () => {
    if (userMoved) return;
    // aynı sayfada sekme / sayfa / süzgeç: basılan bağlantı yeni sayfada da varsa ekrandaki aynı yüksekliğe gelir
    const link = nav?.href ? [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")].find((x) => placePath(x.href) === nav.href) : null;
    const a = link ? null : s.anchor ? document.getElementById(s.anchor.id) : null;
    const y = link ? window.scrollY + link.getBoundingClientRect().top - nav!.top : a ? window.scrollY + a.getBoundingClientRect().top - s.anchor!.top : s.y;
    if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
  };
  // Next.js gezinmeden sonra başa kaydırır, sayfa da parça parça dolabilir: birkaç kez dene (kullanıcı kaydırınca bırak)
  userMoved = false;
  quietUntil = Date.now() + 1200;
  go(); requestAnimationFrame(() => { go(); requestAnimationFrame(go); });
  for (const ms of [60, 150, 300, 600, 1000]) setTimeout(go, ms);
  setTimeout(() => { const k = sk(); if (k) writeBack(k, snap()); }, 1300); // geldiği yer, ileri tuşu için
}

const readJson = <T,>(store: Storage, k: string): T | null => { try { return JSON.parse(store.getItem(k) || "null"); } catch { return null; } };
const sk = () => { const v = (window.history.state as { __sk?: unknown } | null)?.__sk; return Number.isInteger(v) ? String(v) : null; };

function writeBack(k: string, v: Snap) {
  const m = readJson<Record<string, Snap>>(sessionStorage, BACK) ?? {};
  delete m[k]; m[k] = v;
  const keys = Object.keys(m); if (keys.length > 60) delete m[keys[0]];
  try { sessionStorage.setItem(BACK, JSON.stringify(m)); } catch {}
}

let installed = false;
let popped = false;
function install() {
  if (installed) return;
  installed = true;
  const stop = () => { userMoved = true; };
  for (const ev of ["wheel", "touchmove", "keydown"]) window.addEventListener(ev, stop, { passive: true, capture: true });
  // [MÜŞTERİ 2026-12-25] "tablardan, satırlara basıyorum en üste atıyor": aynı sayfada kalan bağlantı (sekme, sayfalama,
  // sıralama, dönem, süzgeç, satırdan süzme) ekranı yerinde bırakır. Başka sayfaya giden bağlantı o sayfayı başından,
  // #bölüm bağlantısı o bölümü açar.
  const save = (p: Pending) => { try { sessionStorage.setItem(PENDING, JSON.stringify(p)); } catch {} };
  window.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || !a.closest("main") || a.closest("dialog") || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const raw = a.getAttribute("href") ?? "";
    if (raw.startsWith("#") || raw.includes("#")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname) return;
    const to = placePath(u.href);
    if (to === placePath()) return;
    save({ ...snap(a), path: to, at: Date.now(), nav: { href: to, top: a.getBoundingClientRect().top } });
  }, true);
  // Kayıt formu gönderilirken yeri yaz
  window.addEventListener("submit", (e) => {
    const f = e.target as HTMLFormElement;
    const get = (f.getAttribute("method") ?? "").toLowerCase() === "get";
    if (f.closest("dialog")) return;
    if (get) { // süzgeç formu: aynı sayfaya dönüyorsa yer korunur
      const sub = (e as SubmitEvent).submitter as HTMLElement | null;
      const u = new URL(f.getAttribute("action") || location.pathname, location.href);
      if (u.origin !== location.origin || u.pathname !== location.pathname || !f.closest("main")) return;
      const q = new URLSearchParams();
      try { for (const [k, v] of new FormData(f, sub ?? undefined)) if (typeof v === "string") q.append(k, v); } catch { return; }
      u.search = q.toString();
      save({ ...snap(sub ?? f), path: placePath(u.href), at: Date.now(), nav: { top: (sub ?? f).getBoundingClientRect().top } });
      return;
    } // (React sunucu işlemi formunda olayı kendisi durdurur; bu yüzden yakalama aşamasında)
    const sub = (e as SubmitEvent).submitter ?? f;
    // basılan düğmeyi içeren açılır kutu (Ertele, Düzelt…) başarıda kapanır; bölüm (card) olanlar açık kalır
    const pop = f.closest("details");
    const keys = detailsKeys();
    const closeKey = pop && !pop.classList.contains("card") ? keys.find((x) => x.d === pop)?.key : undefined;
    const p: Pending = { ...snap(sub), path: placePath(), at: Date.now(), closeKey, btnY: sub.getBoundingClientRect().top };
    save(p);
  }, true);
  // Başka sayfaya geçmeden önce bu sayfanın yerini sakla (geri ile dönünce)
  const h = window.history;
  const push = h.pushState.bind(h);
  h.pushState = function (data: unknown, unused: string, url?: string | URL | null) {
    const k = sk();
    if (k) writeBack(k, snap());
    push(data, unused, url);
  };
  window.addEventListener("popstate", () => { popped = true; quietUntil = Date.now() + 1500; });
  // Geçmişteki her sayfanın son yeri (ileri tuşu için de): kaydırma durunca yazılır
  let t: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener("scroll", () => {
    clearTimeout(t);
    t = setTimeout(() => { if (Date.now() < quietUntil) return; const k = sk(); if (k) writeBack(k, snap()); }, 200);
  }, { passive: true });
  // Mesajsız dönüşte adres değişmez: sayfa başa kayınca yine yerine getir
  window.addEventListener("scroll", () => {
    if (window.scrollY > 4 || userMoved) return;
    const p = readJson<Pending>(sessionStorage, PENDING);
    if (!p || !p.path || p.nav || Date.now() - p.at > 20000 || p.path !== placePath() || p.y < 40) return;
    restore(p);
  }, { passive: true });
}

function restore(p: Pending) {
  const err = new URLSearchParams(location.search).has("hata");
  apply(p, err ? undefined : p.closeKey, p.nav);
  // mesaj kutusu konumu için btnY bir süre kalır; yeniden uygulanmasın diye yol boşaltılır
  try { sessionStorage.setItem(PENDING, JSON.stringify({ ...p, path: "" })); } catch {}
}

// Modül yüklenir yüklenmez kurulur: internetsiz form dinleyicisi (components/offline-forms.tsx) olayı durdurmadan önce yer yazılsın
if (typeof window !== "undefined") install();

/** Basılan düğmenin ekrandaki yüksekliği (mesaj kutusu onu örtmesin diye), son gönderimden */
export function lastPressY(): number | null {
  const p = readJson<Pending>(sessionStorage, PENDING);
  return p && Date.now() - p.at < 20000 ? p.btnY ?? null : null;
}

export function KeepPlace() {
  const path = usePathname();
  const sp = useSearchParams();
  useEffect(() => { install(); }, []);
  useEffect(() => {
    if (popped) {
      popped = false;
      const k = sk(); const m = readJson<Record<string, Snap>>(sessionStorage, BACK);
      if (k && m?.[k]) apply(m[k]);
      return;
    }
    const p = readJson<Pending>(sessionStorage, PENDING);
    if (!p || Date.now() - p.at > 20000) return;
    if (!p.path || p.path !== placePath()) return; // başka sayfaya gidildi: başından açılır
    restore(p);
  }, [path, sp]);
  return null;
}
