"use server";
// [MÜŞTERİ İSTEĞİ 2026-12-22] Ana sayfadaki "Bir şey sor" kutusu (lib/sor/)
import { requireUser, requirePerm } from "@/lib/auth";
import { done, fail } from "@/lib/action";
import { allow } from "@/lib/rateLimit";
import { sor, yzDene, type SorSonuc } from "@/lib/sor";

export async function sorAction(soru: unknown, secilen?: unknown): Promise<SorSonuc> {
  const u = await requireUser();
  return sor(u, typeof soru === "string" ? soru : "", typeof secilen === "string" ? secilen : null);
}

/** Ayarlar > Entegrasyonlar > Yapay zeka: "Servisleri dene" */
export async function yzDeneAction() {
  const me = await requirePerm("settings.integrations");
  if (!(await allow(`yz:test:${me.id}`, 10, 600_000))) return fail("Çok sık denendi");
  return done(await yzDene(me));
}
