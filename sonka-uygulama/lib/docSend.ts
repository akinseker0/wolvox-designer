// [MÜŞTERİ 8b.11] Belge gönderimi: e-posta ve WhatsApp. Dış servisler bu kopyada bağlı değil:
// gönderim yalnız kaydedilir (DocSendLog), WhatsApp mesajı wa.me ile hazır metin ve imzalı belge bağlantısıyla açılır.
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { authKey } from "./session";
import { shareVersion, shareCurrent, docScope } from "./share-revoke";

export type DocKind = "teklif" | "siparis" | "servis" | "fatura";
const KINDS: DocKind[] = ["teklif", "siparis", "servis", "fatura"];

/** Oturumsuz, süreli, salt-okunur belge (PDF) bağlantısı: /belge/<anahtar>. "Bağlantıları iptal et" önceki anahtarları kapatır. */
export async function docShareToken(kind: DocKind, id: string, days = 30) {
  const v = await shareVersion(docScope(kind, id));
  return new SignJWT({ kind: `belge:${kind}`, id, v }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${days}d`).sign(authKey());
}
export async function readDocShareToken(t: string): Promise<{ kind: DocKind; id: string } | null> {
  try {
    const { payload } = await jwtVerify(t, authKey());
    const k = typeof payload.kind === "string" && payload.kind.startsWith("belge:") ? payload.kind.slice(6) : "";
    if (!KINDS.includes(k as DocKind) || typeof payload.id !== "string") return null;
    return (await shareCurrent(docScope(k, payload.id), payload.v)) ? { kind: k as DocKind, id: payload.id } : null;
  } catch { return null; }
}

export async function logSend(refType: "Quote" | "SalesOrder" | "Waybill" | "WorkOrder" | "Invoice", refId: string, channel: "EPOSTA" | "WHATSAPP", to: string | null, status: "KAYIT" | "GONDERILDI" | "HATA", note: string | null, userId: string) {
  return db.docSendLog.create({ data: { refType, refId, channel, to, status, note, userId } });
}

export const SEND_STATUS: Record<string, string> = { KAYIT: "Kaydedildi (e-posta servisi kapalı, gitmedi)", GONDERILDI: "Gönderildi", HATA: "Hata", ACILDI: "WhatsApp'ta açıldı" };
