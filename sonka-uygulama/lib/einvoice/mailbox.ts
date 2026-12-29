import "server-only";
import { getSettings, setSetting } from "@/lib/settings";
import { EInvoiceError } from "./types";

// [2026-12-29] Alıcının birden çok posta kutusu (PK) olabilir (EDM test firmasında 11 tane). Sonka ilkini alıyordu.
// Tek kutuda sorulmaz. Birden çoksa seçilen kutu vergi numarasına göre hatırlanır; hatırlanan listede yoksa yeniden sorulur.
// Liste ve seçim ayar tablosunda durur (veritabanı adımı gerekmez).
/** Seçim gerekiyor: sorgu hatası sayılmaz, önbelleğe düşülmez. */
export class MailboxChoiceError extends EInvoiceError {}

export type MailboxDoc = "fatura" | "irsaliye";
const listKey = (d: MailboxDoc, vkn: string) => `gib.kutular.${d}.${vkn}`;
const pickKey = (d: MailboxDoc, vkn: string) => `gib.kutuSecim.${d}.${vkn}`;
const DOC = { fatura: "e-Fatura", irsaliye: "e-İrsaliye" } as const;

/** Son sorgudaki kutular ve geçerli seçim (listede yoksa null). */
export async function mailboxOptions(d: MailboxDoc, vkn: string): Promise<{ list: string[]; picked: string | null }> {
  const v = vkn.replace(/\D/g, "");
  if (!v) return { list: [], picked: null };
  const s = await getSettings([listKey(d, v), pickKey(d, v)]);
  const list = Array.isArray(s[listKey(d, v)]) ? (s[listKey(d, v)] as unknown[]).filter((x): x is string => typeof x === "string") : [];
  const p = typeof s[pickKey(d, v)] === "string" ? (s[pickKey(d, v)] as string) : null;
  return { list, picked: p && list.includes(p) ? p : null };
}

/** Entegratörün verdiği kutulardan gönderilecek olanı seçer. Birden çok kutu var ve seçim yoksa hata (kullanıcı seçer). */
export async function pickMailbox(d: MailboxDoc, vkn: string, aliases: string[], chosen?: string | null): Promise<string | null> {
  const v = vkn.replace(/\D/g, "");
  const list = [...new Set(aliases.filter(Boolean))];
  // tek kutuda sorulmaz; önceki çok kutulu liste silinir ki sayfada seçim çıkmasın
  if (list.length <= 1) { if ((await mailboxOptions(d, v)).list.length) await setSetting(listKey(d, v), []); return list[0] ?? null; }
  await setSetting(listKey(d, v), list);
  const c = (chosen ?? "").trim();
  if (c && list.includes(c)) { await setSetting(pickKey(d, v), c); return c; }
  const prev = (await mailboxOptions(d, v)).picked;
  if (prev) return prev;
  throw new MailboxChoiceError(`Alıcının ${list.length} ${DOC[d]} posta kutusu var. Hangisine gideceğini seçip yeniden deneyin.`);
}

/** Kesimden sonra: liste birden çoksa ve geçerli seçim yoksa true (sayfa seçim kutusunu gösterir). */
export async function mailboxNeedsChoice(d: MailboxDoc, vkn: string | null | undefined): Promise<boolean> {
  const o = await mailboxOptions(d, vkn ?? "");
  return o.list.length > 1 && !o.picked;
}
