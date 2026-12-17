"use client";
// İnternetsiz açılan sayfa (public/sw.js), sunucunun /cevrimdisi için çizdiği kopyadır ama başka bir adresle açılır.
// Adrese göre çizilen parçalar (yan menü, kılavuz bağlantısı, ?ok=/?hata= yazısı) ilk çizimde sunucudaki adresi
// kullanmazsa React "sunucu ile tarayıcı çizimi uyuşmuyor" (#418) hatası verir. Bu kancalar ilk çizimde kopyanın
// adresini (data-ssr), sonra gerçek adresi döner. "İlk çizim" React'in kendi bilgisinden alınır
// (useSyncExternalStore sunucu değeri yalnız ilk çizimde kullanılır); böylece sonradan çizilen parçalar da doğru çalışır.
import { useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function ssrUrl(): URL | null {
  if (typeof document === "undefined") return null;
  const v = document.querySelector<HTMLElement>("[data-cevrimdisi][data-ssr]")?.dataset.ssr;
  return v ? new URL(v, location.origin) : null;
}

const noSub = () => () => {};
/** Sunucudan gelen HTML'e bağlanırken (ilk çizim) true, sonra false. */
function useFirstRender() {
  return useSyncExternalStore(noSub, () => false, () => true);
}

export function useRenderPathname(): string {
  const real = usePathname() || "/";
  const first = useFirstRender();
  return (first && ssrUrl()?.pathname) || real;
}

export function useRenderSearchParams(): URLSearchParams {
  const real = useSearchParams();
  const first = useFirstRender();
  const u = first ? ssrUrl() : null;
  return u ? u.searchParams : new URLSearchParams(real.toString());
}
