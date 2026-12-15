// [MÜŞTERİ 8b.11] Belge gönderimi: e-posta ve WhatsApp. Dış servisler bu kopyada bağlı değil:
// gönderim yalnız kaydedilir (DocSendLog), WhatsApp mesajı wa.me ile hazır metin ve imzalı belge bağlantısıyla açılır.
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { authKey } from "./session";

export type DocKind = "teklif" | "siparis" | "servis" | "fatura";
const KINDS: DocKind[] = ["teklif", "siparis", "servis", "fatura"];

/** Oturumsuz, süreli, salt-okunur belge (PDF) bağlantısı: /belge/<anahtar> */
export async function docShareToken(kind: DocKind, id: string, days = 30) {
  return new SignJWT({ kind: `belge:${kind}`, id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${days}d`).sign(authKey());
}
export async function readDocShareToken(t: string): Promise<{ kind: DocKind; id: string } | null> {
  try {
    const { payload } = await jwtVerify(t, authKey());
    const k = typeof payload.kind === "string" && payload.kind.startsWith("belge:") ? payload.kind.slice(6) : "";
    return KINDS.includes(k as DocKind) && typeof payload.id === "string" ? { kind: k as DocKind, id: payload.id } : null;
  } catch { return null; }
}

export async function logSend(refType: "Quote" | "SalesOrder" | "Waybill" | "WorkOrder" | "Invoice", refId: string, channel: "EPOSTA" | "WHATSAPP", to: string | null, status: "KAYIT" | "GONDERILDI" | "HATA", note: string | null, userId: string) {
  return db.docSendLog.create({ data: { refType, refId, channel, to, status, note, userId } });
}

export const SEND_STATUS: Record<string, string> = { KAYIT: "Kaydedildi (e-posta servisi kapalı, gitmedi)", GONDERILDI: "Gönderildi", HATA: "Hata", ACILDI: "WhatsApp'ta açıldı" };
