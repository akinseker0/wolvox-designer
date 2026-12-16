// Paylaşım bağlantısı (ekstre, belge PDF'i) erken iptali: her kayıt için bir sürüm tutulur (Ayarlar tablosunda,
// anahtar "paylasim-surum:<kapsam>"). Bağlantı oluşturulduğu andaki sürümü taşır; iptal sürümü bir artırır ve
// önceki bütün bağlantılar süreleri dolmadan kapanır. Sayfada sonradan gösterilen yeni bağlantı yeni sürümle çalışır.
import "server-only";
import { getSetting, setSetting } from "./settings";

const key = (scope: string) => `paylasim-surum:${scope}`;
export const statementScope = (customerId: string) => `ekstre:${customerId}`;
export const docScope = (kind: string, id: string) => `belge:${kind}:${id}`;

export async function shareVersion(scope: string) {
  return Number(await getSetting(key(scope), 0)) || 0;
}
export async function revokeShares(scope: string) {
  await setSetting(key(scope), (await shareVersion(scope)) + 1);
}
/** Eski (sürümsüz) bağlantı 0 sürümü sayılır: hiç iptal edilmemişse geçerli. */
export async function shareCurrent(scope: string, v: unknown) {
  return (typeof v === "number" ? v : 0) === (await shareVersion(scope));
}
