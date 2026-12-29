"use server";
// [MÜŞTERİ İSTEĞİ 2026-12-22] Her sayfadaki "Bir şey sor" kutusu (lib/sor/)
import { requireUser, requirePerm } from "@/lib/auth";
import { done, fail } from "@/lib/action";
import { allow } from "@/lib/rateLimit";
import { oneriKonulari, sor, yzDene, type SorSonuc } from "@/lib/sor";
import type { OneriKonu } from "@/lib/sor/cekirdek";

export async function sorAction(soru: unknown, secilen?: unknown, onceki?: unknown): Promise<SorSonuc> {
  const u = await requireUser();
  return sor(u, typeof soru === "string" ? soru : "", yazi(secilen), yazi(onceki));
}
const yazi = (v: unknown) => (typeof v === "string" && v.length <= 200 ? v : null);

/** Yazarken gösterilen öneriler: pencere ilk açılınca bir kez istenir */
export async function sorKonulari(): Promise<OneriKonu[]> {
  return oneriKonulari(await requireUser());
}

/** Ayarlar > Entegrasyonlar > Yapay zeka: "Servisleri dene" */
export async function yzDeneAction() {
  const me = await requirePerm("settings.integrations");
  if (!(await allow(`yz:test:${me.id}`, 10, 600_000))) return fail("Çok sık denendi");
  return done(await yzDene(me));
}
