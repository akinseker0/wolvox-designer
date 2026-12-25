"use client";
// [MÜŞTERİ 2026-12-25] Servis fotoğrafları yüklenmeden önce telefonda / tarayıcıda küçülür: uzun kenar en çok 1920 piksel,
// JPEG kalite 0,82 (cihaz etiketi ve seri no okunur kalır). Sunucuda ek kurulum gerekmez (paylaşımlı sunucuya uygun).
// Yalnız data-shrink işaretli fotoğraf kutuları; küçültülemeyen dosya (ör. tarayıcının açamadığı HEIC) olduğu gibi gider.
import { useEffect } from "react";

const MAX_SIDE = 1920;
const QUALITY = 0.82;
const SKIP_BELOW = 300 * 1024; // zaten küçük fotoğrafa dokunulmaz

export async function shrinkPhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < SKIP_BELOW || typeof createImageBitmap !== "function") return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); // dik çekilen dik kalır
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); // saydam PNG siyah olmasın
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/jpeg", QUALITY));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: file.lastModified });
  } catch {
    return file;
  }
}

/** Sayfadaki data-shrink fotoğraf kutularını izler; küçültme bitene dek formun gönder düğmeleri kapalı kalır. */
export function PhotoShrink() {
  useEffect(() => {
    const onChange = async (e: Event) => {
      const el = e.target as HTMLInputElement | null;
      if (!el || el.tagName !== "INPUT" || el.type !== "file" || !el.hasAttribute("data-shrink") || !el.files?.length) return;
      const files = [...el.files];
      if (!files.some((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size >= SKIP_BELOW)) return;
      const btns = [...(el.form?.querySelectorAll<HTMLButtonElement>("button:not([type=button])") ?? [])].filter((b) => !b.disabled);
      btns.forEach((b) => { b.disabled = true; });
      el.setAttribute("data-shrinking", "1");
      try {
        const out = await Promise.all(files.map(shrinkPhoto));
        if (out.some((f, i) => f !== files[i]) && typeof DataTransfer !== "undefined") {
          const dt = new DataTransfer();
          out.forEach((f) => dt.items.add(f));
          el.files = dt.files;
        }
      } finally {
        el.removeAttribute("data-shrinking");
        btns.forEach((b) => { b.disabled = false; });
      }
    };
    document.addEventListener("change", onChange, true);
    return () => document.removeEventListener("change", onChange, true);
  }, []);
  return null;
}
