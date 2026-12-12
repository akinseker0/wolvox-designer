import "server-only";
import { db } from "./db";

/** IBAN'ı dörder hane gruplar */
export const fmtIban = (v: string) => v.replace(/\s+/g, "").toUpperCase().replace(/(.{4})/g, "$1 ").trim();

/** "Belgelerde göster" işaretli, IBAN'ı olan hesaplar (teklifte banka bilgisi). 16-ayarlar.md satır 34. */
export async function docBanks(): Promise<string[]> {
  const rows = await db.bankAccount.findMany({ where: { showOnDocs: true, iban: { not: null } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  return rows.filter((b) => b.iban?.trim()).map((b) => [b.name, b.accountHolder, b.currency !== "TRY" ? b.currency : null, `IBAN ${fmtIban(b.iban!)}`].filter(Boolean).join(" · "));
}

/** Varsayılan TL hesabın IBAN'ı (alacak mesajı ve fatura). Varsayılan yoksa belgelerde gösterilen ilk TL hesabı. */
export async function defaultTlIban(): Promise<string | null> {
  const rows = await db.bankAccount.findMany({ where: { currency: "TRY", iban: { not: null } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  const b = rows.find((x) => x.isDefault && x.iban?.trim()) ?? rows.find((x) => x.showOnDocs && x.iban?.trim());
  return b ? fmtIban(b.iban!) : null;
}

/** Şablonu doldurur; `drop` içindeki değişken boşsa geçtiği satır çıkarılır (ör. IBAN yoksa IBAN satırı). */
export function fillDropEmpty(text: string, vars: Record<string, string>, drop: string[] = ["iban"]): string {
  return text.split("\n").filter((line) => !drop.some((k) => !vars[k] && line.includes(`{${k}}`)))
    .map((line) => Object.entries(vars).reduce((t, [k, v]) => t.split(`{${k}}`).join(v), line)).join("\n");
}
