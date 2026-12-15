"use server";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { attempt, done, UserError } from "@/lib/action";
import { str, num } from "@/lib/format";
import { audit } from "@/lib/audit";
import { TAX_KIND } from "@/lib/taxCodes";

const BACK = "/ayarlar/fatura-tanimlari";

/** Fatura tanımı ekler / günceller (KDV oranı, tevkifat kodu, istisna kodu). Kod türünde tektir. */
export async function saveTaxCode(fd: FormData) {
  const me = await requirePerm("settings.general");
  await attempt(async () => {
    const kind = str(fd, "kind");
    if (!TAX_KIND[kind]) throw new UserError("Tanım türünü seçin");
    let code = str(fd, "code").trim();
    let name = str(fd, "name").trim();
    let rate: number | null = null;
    if (kind === "KDV") {
      rate = num(fd, "rate");
      if (!(rate >= 0 && rate <= 100) || Number.isNaN(rate)) throw new UserError("KDV oranı 0 ile 100 arasında olmalı");
      rate = Math.round(rate * 100) / 100;
      code = String(rate);
      name = name || `KDV %${rate}`;
    } else {
      if (!/^[0-9A-Za-z]{2,10}$/.test(code)) throw new UserError("Kod 2-10 harf / rakam olmalı (GİB kod listesindeki kod)");
      if (!name) throw new UserError("Açıklamayı yazın");
      if (kind === "TEVKIFAT") {
        const p = num(fd, "num"), q = num(fd, "den") || 10;
        if (!(p > 0 && p <= q)) throw new UserError("Tevkifat oranı pay / payda olarak yazılır (ör. 7 / 10)");
        rate = Math.round((p / q) * 10000) / 10000;
      }
    }
    if (name.length > 200) throw new UserError("Açıklama en çok 200 karakter");
    const r = await db.taxCode.upsert({ where: { kind_code: { kind, code } }, update: { name, rate, active: true }, create: { kind, code, name, rate } });
    await audit(me, "UPDATE", "TaxCode", { entityId: r.id, label: `${TAX_KIND[kind]} ${code} · ${name}` });
  });
  return done("Tanım kaydedildi", BACK);
}

export async function toggleTaxCode(fd: FormData) {
  const me = await requirePerm("settings.general");
  await attempt(async () => {
    const t = await db.taxCode.findUnique({ where: { id: str(fd, "id") } });
    if (!t) throw new UserError("Tanım bulunamadı");
    if (t.kind === "KDV" && t.active && (await db.taxCode.count({ where: { kind: "KDV", active: true } })) <= 1) throw new UserError("En az bir KDV oranı açık kalmalı");
    await db.taxCode.update({ where: { id: t.id }, data: { active: !t.active } });
    await audit(me, "UPDATE", "TaxCode", { entityId: t.id, label: `${TAX_KIND[t.kind]} ${t.code} ${t.active ? "kapatıldı" : "açıldı"}` });
  });
  return done("Kaydedildi", BACK);
}
