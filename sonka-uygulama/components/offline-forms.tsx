"use client";
// Normal ekranlar açıkken internet giderse (müşteri isteği, 2026-12-17):
// - `data-offline="<tür>"` işaretli formlar (iş bitirme, tahsilat, not, görev, fotoğraf, yeni müşteri…) her zaman
//   telefondaki sıradan gönderilir. İnternet varsa hemen gider, sonuç aynı formda görünür; yoksa ya da gönderim
//   yarıda koparsa kayıt telefonda kalır, aynı kimlikle sonra gönderilir (sunucu ikinci kez kaydetmez: lib/offline.ts).
//   Yazılanlar ve seçilen fotoğraflar kaybolmaz.
// - İşaretsiz formlar internet yokken gönderilmez; yazılanlar sayfada durur.
// - İnternet gidince sayfada yazılmış bir şey yoksa aynı adresin internetsiz görünümüne geçilir (public/sw.js).
// - İnternet yokken bağlantıya basılınca sayfa telefondaki kopyadan açılır.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { KIND_LABEL, enqueue, qAll, qDel, qPut, sendLive } from "@/lib/offline-store";

export const OFFLINE_FLASH = "sonka.cevrimdisi.mesaj";

/** Formun internetsiz türü; koşul tutmuyorsa (ör. cari formunda "ödeme" seçilmiş) null. */
function kindOf(form: HTMLFormElement, fd: FormData, sub: HTMLElement | null): string | null {
  const kind = form.dataset.offline;
  if (!kind || sub?.hasAttribute("formaction")) return null;
  for (const part of (form.dataset.offlineIf ?? "").split(";").filter(Boolean)) {
    const [k, vs = ""] = part.split("=");
    if (!vs.split("|").includes(String(fd.get(k) ?? ""))) return null;
  }
  return kind;
}

/** Formun altına (ya da üstüne) kısa bir yazı. */
function say(form: HTMLFormElement, text: string, kind: "err" | "ok" = "err") {
  let el = form.querySelector<HTMLElement>(":scope > [data-offline-msg]");
  if (!el) {
    el = document.createElement("div");
    el.setAttribute("data-offline-msg", "");
    el.setAttribute("role", "status");
    form.prepend(el);
  }
  el.className = `flash ${kind} wide`;
  el.style.margin = "0 0 8px";
  el.textContent = text;
  el.scrollIntoView({ block: "nearest", behavior: "smooth" }); // [2026-12-29] telefonda ekran dışında kalmasın
}

async function shellReady() {
  try { return !!navigator.serviceWorker?.controller && !!(await caches.match("/cevrimdisi")); } catch { return false; }
}
const isShell = () => !!document.querySelector("[data-cevrimdisi]");
/** Sunucu işlemine giden form mu (React: "$ACTION_ID_" alanı ya da javascript: adresi)? İnternetsiz ekranın kendi formları değil. */
const isActionForm = (f: HTMLFormElement) =>
  (f.getAttribute("method") ?? "post").toLowerCase() !== "get" &&
  (!!f.querySelector('input[name^="$ACTION_"]') || (f.getAttribute("action") ?? "").startsWith("javascript:"));

export function OfflineForms({ userId, enabled = true }: { userId: string; enabled?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) return;
    // Bu sayfada formda bir şey yazıldı mı (sayfa içi geçişte sayfa değişince sıfırlanır)
    let dirtyAt: string | null = null;
    const isDirty = () => dirtyAt === location.pathname;
    const busy = new WeakSet<HTMLFormElement>();

    /** Aynı ya da verilen adresin telefondaki kopyasını açar (internet yokken servis çalışanı kabuğu verir). */
    const openOffline = async (to?: string) => {
      if (!(await shellReady())) return false;
      if (to) location.assign(to); else location.reload();
      return true;
    };

    const onInput = (e: Event) => { const t = e.target as Element | null; if (t?.closest?.("form") && !isShell()) dirtyAt = location.pathname; };
    const onOffline = () => { if (!isDirty() && !isShell()) void openOffline(); };

    const onClick = (e: MouseEvent) => {
      if (navigator.onLine || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      e.preventDefault();
      e.stopPropagation();
      void openOffline(u.pathname + u.search + u.hash).then((ok) => { if (!ok) location.assign(u.href); });
    };

    const run = async (form: HTMLFormElement, kind: string, fd: FormData, sub: HTMLElement | null) => {
      const fields: Record<string, string> = {};
      const files: File[] = [];
      for (const [k, v] of fd.entries()) {
        if (k.startsWith("$ACTION")) continue;
        if (typeof v !== "string") { if (v.size > 0) files.push(v); continue; }
        if (k in fields) { if (fields[k] !== v) return false; continue; } // aynı adla birden çok değer: bu form sıraya uygun değil
        fields[k] = v;
      }
      const label = KIND_LABEL[kind] ?? "İşlem";
      const summary = form.dataset.offlineSummary || document.title;
      const btn = sub instanceof HTMLButtonElement || sub instanceof HTMLInputElement ? sub : null;
      const was = btn?.disabled;
      if (btn) btn.disabled = true;
      form.setAttribute("aria-busy", "true");
      try {
        const it = await enqueue(userId, kind, summary, fields, undefined, files, true);
        const res = navigator.onLine ? await sendLive(userId, it.clientId) : null;
        if (res?.status === "done") {
          form.reset();
          form.querySelector(":scope > [data-offline-msg]")?.remove();
          dirtyAt = null;
          const url = new URL(res.path || location.pathname + location.search, location.href);
          if (res.message) url.searchParams.set("ok", res.message);
          const to = url.pathname + url.search;
          if (to === location.pathname + location.search) router.refresh(); else router.push(to);
          return true;
        }
        if (res?.status === "failed") {
          await qDel(it.clientId);
          say(form, res.message || "Kaydedilemedi");
          return true;
        }
        // İnternet yok ya da sunucuya ulaşılamadı: kayıt telefonda kalır, sonra gönderilir
        const cur = (await qAll()).find((x) => x.clientId === it.clientId);
        if (cur) await qPut({ ...cur, live: false });
        if (res?.status === "auth") { say(form, `${label} telefonda sırada. Oturumunuz kapanmış; yeniden giriş yapınca gönderilecek.`); return true; }
        form.reset();
        dirtyAt = null;
        const msg = `${label} telefonda sıraya alındı; internet gelince kendiliğinden kaydedilecek.`;
        try { sessionStorage.setItem(OFFLINE_FLASH, msg); } catch { /* */ }
        if (!(await openOffline(form.dataset.offlineNext || location.pathname + location.search))) say(form, msg, "ok");
        return true;
      } finally {
        if (btn) btn.disabled = !!was;
        form.removeAttribute("aria-busy");
      }
    };

    const onSubmit = (e: SubmitEvent) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement) || !isActionForm(form)) return;
      if (form.dataset.offlinePass) { delete form.dataset.offlinePass; return; }
      const sub = (e.submitter as HTMLElement | null) ?? null;
      const fd = new FormData(form, sub ?? undefined);
      const kind = kindOf(form, fd, sub);
      // Formun kendi kontrolü (ör. satışta "Sepet boş"): sunucuya gitmeden söylenir
      if (kind && form.dataset.offlineBlock) {
        e.preventDefault();
        e.stopImmediatePropagation();
        say(form, form.dataset.offlineBlock);
        return;
      }
      // [2026-12-29 prova] aynı adla farklı değerli alanı olan form sıraya uygun değil: internet varken hiç dokunmadan normal gönderilir
      // (önceden yakalanıp yeniden gönderilirken istek gitmiyordu)
      const dupNames = (() => { const seen = new Map<string, string>(); for (const [k, v] of fd.entries()) { if (typeof v !== "string" || k.startsWith("$ACTION")) continue; if (seen.has(k) && seen.get(k) !== v) return true; seen.set(k, v); } return false; })();
      if (!kind || dupNames) {
        if (navigator.onLine) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        say(form, "İnternet yok; bu işlem internet ister. Yazdıklarınız duruyor, internet gelince yeniden basın.");
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (busy.has(form)) return;
      busy.add(form);
      void run(form, kind, fd, sub)
        .then((handled) => {
          // Sıraya uygun olmayan form (aynı adla birden çok alan): internet varsa normal gönderilir
          if (handled) return;
          if (!navigator.onLine) return say(form, "İnternet yok; bu işlem internet ister. Yazdıklarınız duruyor, internet gelince yeniden basın.");
          form.dataset.offlinePass = "1";
          form.requestSubmit(sub as HTMLButtonElement | null ?? undefined);
        })
        .catch(() => say(form, "Kayıt telefona alınamadı. Yazdıklarınız duruyor; yeniden deneyin."))
        .finally(() => busy.delete(form));
    };

    window.addEventListener("submit", onSubmit, true);
    window.addEventListener("click", onClick, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onInput, true);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("click", onClick, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onInput, true);
      window.removeEventListener("offline", onOffline);
    };
  }, [userId, enabled, router]);
  return null;
}
