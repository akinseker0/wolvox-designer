"use client";
// İnternetsiz açılan sayfa (public/sw.js), sunucunun /cevrimdisi için çizdiği kopyadır ama başka bir adresle açılır.
// Adrese göre çizilen parçalar (yan menü, kılavuz bağlantısı, ?ok=/?hata= yazısı) ilk çizimde sunucudaki adresi
// kullanmazsa React "sunucu ile tarayıcı çizimi uyuşmuyor" (#418) hatası verir. Bu kancalar ilk çizimde kopyanın
// adresini (data-ssr), sonra gerçek adresi döner.
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

let hydrated = false;

function ssrUrl(): URL | null {
  if (typeof document === "undefined") return null;
  const v = document.querySelector<HTMLElement>("[data-cevrimdisi][data-ssr]")?.dataset.ssr;
  return v ? new URL(v, location.origin) : null;
}

function useFirstRender() {
  const [first, setFirst] = useState(!hydrated);
  useEffect(() => { hydrated = true; setFirst(false); }, []);
  return first;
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
