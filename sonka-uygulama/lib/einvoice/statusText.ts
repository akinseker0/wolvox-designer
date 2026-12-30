// [2026-12-29] EDM durumu "AŞAMA - SONUÇ" biçiminde İngilizce gelir (PACKAGE - PROCESSING, SEND - SUCCEED…); ekranda Türkçe gösterilir.
// Tanınmayan sözcük olduğu gibi kalır. Daha önce İngilizce kaydedilmiş durumlar da gösterirken çevrilir.
const STAGE: Record<string, string> = { ACCEPTED: "Alıcı kabul etti", PARTIALACCEPTED: "Alıcı kısmen kabul etti", REJECTED: "Alıcı reddetti", CANCELLED: "İptal edildi", CANCELED: "İptal edildi", PROCESSING: "İşleniyor", UNKNOWN: "Bilinmiyor", LOAD: "Yükleme", PACKAGE: "Paketleme", SIGN: "İmzalama", SEND: "Gönderim", RECEIVE: "Alıcıya ulaştı", ENVELOPE: "Zarf", ARCHIVE: "Arşiv", REPORT: "Rapor" };
const RESULT: Record<string, string> = {
  SUCCEED: "başarılı", SUCCESS: "başarılı", PROCESSING: "işleniyor", WAIT: "bekliyor", WAITING: "bekliyor", FAIL: "hatalı", FAILED: "hatalı", ERROR: "hatalı",
  WAIT_GIB_RESPONSE: "GİB yanıtı bekleniyor", WAIT_APPLICATION_RESPONSE: "alıcının yanıtı bekleniyor", WAIT_SYSTEM_RESPONSE: "sistem yanıtı bekleniyor",
  ACCEPTED: "kabul edildi", REJECTED: "reddedildi", CANCELLED: "iptal edildi", CANCELED: "iptal edildi",
};
const word = (w: string) => RESULT[w] ?? STAGE[w] ?? w;

/** "PACKAGE - PROCESSING" → "Paketleme: işleniyor"; Türkçe ya da tanınmayan metin aynen döner. */
export function einvStatusTr(s: string | null | undefined): string {
  const t = (s ?? "").trim();
  const m = t.match(/^([A-Z_]+)\s*-\s*([A-Z_]+)$/);
  if (m) {
    // [2026-12-30] "REJECTED - SUCCEED" "reddedildi: başarılı" değil "Alıcı reddetti"; "UNKNOWN - UNKNOWN" → "Bilinmiyor"
    if (/^(ACCEPTED|PARTIALACCEPTED|REJECTED|CANCELL?ED)$/.test(m[1]) && /^SUCCE/.test(m[2])) return STAGE[m[1]];
    if (m[1] === m[2]) return STAGE[m[1]] ?? word(m[1]);
    return `${STAGE[m[1]] ?? m[1]}: ${word(m[2])}`;
  }
  if (/^[A-Z_]+$/.test(t)) { const w = word(t); return w === t ? t : w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1); }
  return t;
}
