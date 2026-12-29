"use client";
import { createContext, useContext, useEffect, useRef, useState, useTransition, type MutableRefObject } from "react";
import { useSearchParams } from "next/navigation";

/**
 * [2026-12-29] Hata verince yazılanlar silinmesin.
 * Düz <form action={…}> sunucu ?hata= ile geri döndürünce sayfa baştan kuruluyor, yazılanlar ve eklenen satırlar
 * kayboluyordu. KeepForm gönderimi kendisi yapar:
 *  - aynı sayfada kalan bir hata olursa adres değişmez, kutulara dokunulmaz; hata formun sonunda,
 *    basılan düğmenin yanında görünür (sunucu tarafı: lib/action.ts fail(), "sonka_keep" çerezi);
 *  - başarılıysa eskisi gibi yönlendirilir; sayfa değişmezse form temizlenir (aynı kaydı ikinci kez girmeyi önler).
 * JavaScript yüklenmeden basılırsa düz form gibi çalışır.
 */
type Act = (fd: FormData) => unknown;
type Next = { fn: Act; name?: string; value?: string };
type Ctx = { pending: boolean; next: MutableRefObject<Next | null> };
const KEEP = "sonka_keep", KEEP_ERR = "sonka_keep_hata";
const readCookie = (k: string) => { const m = document.cookie.match(new RegExp(`(?:^|; )${k}=([^;]*)`)); if (!m) return null; try { return decodeURIComponent(m[1]); } catch { return m[1]; } };
const clearCookie = (k: string) => { document.cookie = `${k}=; path=/; max-age=0`; };
const isRedirect = (e: unknown) => !!e && typeof e === "object" && "digest" in e && typeof (e as { digest: unknown }).digest === "string" && /^NEXT_(REDIRECT|NOT_FOUND|HTTP_ERROR)/.test((e as { digest: string }).digest);
/** Gönderilen sunucu işleminin kimliği: React, işlev bağlı forma / düğmeye "$ACTION_ID_…" adlı alan koyar. */
const actionId = (fd: FormData) => { for (const k of fd.keys()) if (k.startsWith("$ACTION_ID_")) return k.slice(11); return null; };

const KeepCtx = createContext<Ctx | null>(null);
/** Submit düğmesi için: KeepForm içindeyse bekleme durumu ve düğmenin kendi formAction'ı. */
export const useKeepForm = () => useContext(KeepCtx);

type Props = Omit<React.FormHTMLAttributes<HTMLFormElement>, "action"> & { action: Act };

export function KeepForm({ action, onSubmit, children, ...rest }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const next = useRef<Next | null>(null);
  const [pending, start] = useTransition();
  const sent = useRef(false);
  const sp = useSearchParams();
  const [tick, setTick] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const errRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!sent.current || pending) return;
    sent.current = false;
    if (!err && !sp.get("hata")) ref.current?.reset();
  }, [sp, pending, tick, err]);
  useEffect(() => { if (err) errRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [err]);
  return (
    <form
      {...rest}
      ref={ref}
      action={action as (fd: FormData) => void}
      onSubmit={(e) => {
        onSubmit?.(e);
        if (e.defaultPrevented) { next.current = null; return; }
        e.preventDefault();
        if (pending) return;
        const sub = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const fd = new FormData(e.currentTarget, sub ?? undefined);
        const own = next.current; next.current = null;
        if (own?.name) { for (const k of [...fd.keys()]) if (k.startsWith("$ACTION_")) fd.delete(k); fd.set(own.name, own.value ?? ""); }
        const id = (sub?.name?.startsWith("$ACTION_ID_") ? sub.name.slice(11) : null) ?? actionId(new FormData(e.currentTarget));
        const fn = own?.fn ?? action;
        sent.current = true; setErr(null);
        clearCookie(KEEP_ERR);
        if (id) document.cookie = `${KEEP}=${id}; path=/; max-age=20; samesite=lax`;
        start(async () => {
          try { await fn(fd); }
          catch (x) {
            if (isRedirect(x)) return; // başarı ya da başka sayfaya yönlendirme: Next.js kendisi yürütür
            const m = readCookie(KEEP_ERR);
            setErr(m ?? "İşlem yapılamadı. Bilgileri kontrol edip tekrar deneyin.");
          } finally { clearCookie(KEEP); clearCookie(KEEP_ERR); setTick((t) => t + 1); }
        });
      }}
    >
      <KeepCtx.Provider value={{ pending, next }}>{children}</KeepCtx.Provider>
      {err ? <div ref={errRef} className="flash err keep-err" role="alert">{err}</div> : null}
    </form>
  );
}
