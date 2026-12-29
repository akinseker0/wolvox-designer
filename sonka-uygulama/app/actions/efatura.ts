"use server";
// e-Fatura / e-Arşiv: yeniden gönder, durum sorgula, bağlantı testi, gelen faturaları çek, gelen faturaya KABUL / RED.
// Kesim app/actions/invoices.ts'teki issueInvoice'tadır. Entegratör kodu lib/einvoice/.
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr } from "@/lib/format";
import { audit } from "@/lib/audit";
import { einvState, einvProvider, deliver, archiveEinv, viaIntegrator, PROVIDER_FROM } from "@/lib/einvoice/manager";
import { EInvoiceError, safeMsg, type EinvKind } from "@/lib/einvoice/types";

const plain = (e: unknown) => (e instanceof EInvoiceError ? e.message : e instanceof Error && e.name === "UserError" ? e.message : "Entegratörle bağlantıda beklenmeyen bir hata oldu");

/** Gönderilemeyen faturayı aynı ETTN ile yeniden gönderir (önce entegratöre durumunu sorar, gitmişse yeniden yollamaz). */
export async function resendInvoice(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  const id = str(fd, "id");
  const r = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id } });
    if (!inv || inv.status !== "SENT" || inv.direction !== "GIDEN") throw new UserError("Bu fatura gönderilemez");
    if (inv.einvStatus === "GONDERILDI") throw new UserError("Bu fatura zaten gönderildi");
    if (inv.einvProvider === "HARICI") throw new UserError("Bu fatura başka yerde kesildi; entegratöre gönderilmez");
    if (!viaIntegrator(inv.einvProvider)) throw new UserError("Bu fatura deneme kesimiyle kesildi; entegratöre gönderilmez");
    const d = await deliver(inv.id, { retry: true });
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: d.ok ? `e-Fatura yeniden gönderildi · ${d.invoiceNo ?? ""}` : "e-Fatura yeniden gönderilemedi", customerId: inv.customerId });
    return d;
  });
  if (!r.ok) return fail(`Gönderilemedi: ${r.message}`, `/fatura/${id}`);
  return done(`Gönderildi${r.invoiceNo ? `: ${r.invoiceNo}` : ""}`, `/fatura/${id}`);
}

/** Entegratöre faturanın GİB / alıcı durumunu sorar; sonucu faturaya yazar. */
export async function refreshInvoiceStatus(fd: FormData) {
  await requirePerm("invoice.issue"); // entegratöre istek atar; yalnız fatura kesen
  const id = str(fd, "id");
  const msg = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id } });
    if (!inv?.uuid || !viaIntegrator(inv.einvProvider)) throw new UserError("Bu fatura entegratöre gönderilmedi");
    try {
      const p = await einvProvider({ provider: inv.einvProvider as "BIRFATURA" | "EDM", testMode: inv.environment !== "LIVE" });
      const q = await p.status(inv.uuid, (inv.kind ?? "EARSIV") as EinvKind);
      const data: { einvGibStatus: string; invoiceNo?: string; einvStatus?: string; errorMessage?: null; einvSentAt?: Date } = { einvGibStatus: safeMsg(q.text, 200) };
      if (q.invoiceNo && !inv.invoiceNo) data.invoiceNo = q.invoiceNo;
      // Gönderim yanıtı kaybolmuş ama fatura entegratöre ulaşmışsa: gönderildi say.
      if (inv.einvStatus !== "GONDERILDI" && (q.state === "OK" || q.state === "WAIT")) Object.assign(data, { einvStatus: "GONDERILDI", errorMessage: null, einvSentAt: new Date() });
      await db.invoice.update({ where: { id }, data });
      if (q.state === "OK") await archiveEinv(id, true); // son, imzalı hâl
      return `Durum: ${q.text || { OK: "Başarılı", WAIT: "İşleniyor", FAIL: "Başarısız", UNKNOWN: "Bilinmiyor" }[q.state]}`;
    } catch (e) { throw new UserError(`Durum sorulamadı: ${plain(e)}`); }
  });
  return done(msg, `/fatura/${id}`);
}

/** Ayarlar > e-Fatura / e-Arşiv: kayıtlı bilgilerle entegratöre bağlanır, kontörü söyler. Fatura göndermez. */
export async function testEinvoice() {
  const me = await requirePerm("settings.integrations");
  const msg = await attempt(async () => {
    const st = await einvState();
    try {
      const p = await einvProvider();
      const r = await p.testConnection();
      await audit(me, "UPDATE", "IntegrationSetting", { entityId: "EFATURA", label: `e-Fatura bağlantı testi başarılı (${p.label})` });
      const low = r.credits != null && st.lowCredit > 0 && r.credits < st.lowCredit ? " Kontör uyarı sınırının altında." : "";
      return `${r.message}${r.credits != null ? ` Kalan kontör: ${r.credits}.` : ""}${low}`;
    } catch (e) { throw new UserError(`Bağlanılamadı: ${plain(e)}`); }
  });
  return done(msg);
}

/** e-Fatura ile gelen alış faturalarıı tarih aralığıyla entegratörden çeker; yenileri listeye ekler (cari ve stoğa işlemez). */
export async function fetchIncoming(fd: FormData) {
  const me = await requirePerm("invoice.issue", "purchase.manage"); // entegratörden gelen faturaları çeker
  const bas = str(fd, "bas"), bit = str(fd, "bit");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bas) || !/^\d{4}-\d{2}-\d{2}$/.test(bit)) return fail("Tarih aralığını seçin");
  const from = new Date(`${bas}T00:00:00+03:00`), to = new Date(`${bit}T23:59:59+03:00`);
  if (to < from) return fail("Bitiş başlangıçtan önce olamaz");
  if (to.getTime() - from.getTime() > 92 * 864e5) return fail("En çok 3 aylık aralık çekilebilir");
  const msg = await attempt(async () => {
    const st = await einvState();
    if (st.mode !== "AKTIF") throw new UserError("e-Fatura ile gelenler yalnız \"Entegratöre gönder\" modunda çekilir (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
    let list;
    try { list = await (await einvProvider()).listIncoming(from, to); } catch (e) { throw new UserError(`${PROVIDER_FROM[st.provider]} çekilemedi: ${plain(e)}`); }
    let added = 0;
    for (const d of list) {
      if (!d.uuid) continue;
      const have = await db.invoice.findFirst({ where: { uuid: d.uuid, direction: "GELEN" }, select: { id: true } });
      const base = { einvGibStatus: d.status ? safeMsg(d.status, 200) : null };
      if (have) { await db.invoice.update({ where: { id: have.id }, data: base }); continue; }
      await db.invoice.create({ data: {
        direction: "GELEN", kind: "EFATURA", type: d.typeCode === "IADE" ? "IADE" : "SATIS", status: "SENT", uuid: d.uuid, invoiceNo: d.invoiceNo,
        buyerName: d.senderName, buyerTaxNo: d.senderVkn, issuedAt: d.issueDate, scenario: d.profile?.startsWith("TICARI") ? "TICARI" : d.profile?.startsWith("TEMEL") ? "TEMEL" : null,
        lines: [], totals: { total: d.payable ?? 0 }, environment: st.env, einvProvider: st.provider, ...base,
      } });
      added++;
    }
    await audit(me, "UPDATE", "Invoice", { label: `e-Fatura ile gelen alış faturaları çekildi (${added} yeni)` });
    return `${list.length} fatura bulundu, ${added} yeni eklendi`;
  });
  return done(msg);
}

/** Gelen ticari faturaya KABUL ya da RED (8 gün içinde; süre dolunca kabul sayılır). RED'de açıklama zorunlu. */
export async function answerIncoming(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  const id = str(fd, "id"), answer = str(fd, "answer");
  if (answer !== "KABUL" && answer !== "RED") return fail("Yanıt seçin");
  const reason = optStr(fd, "reason");
  if (answer === "RED" && !reason) return fail("Ret açıklamasını yazın");
  const msg = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id } });
    if (!inv || inv.direction !== "GELEN" || !inv.uuid) throw new UserError("Gelen fatura bulunamadı");
    if (inv.scenario !== "TICARI") throw new UserError("Yalnız ticari faturaya kabul / ret verilir");
    if (inv.responseStatus) throw new UserError(`Bu faturaya zaten ${inv.responseStatus} yanıtı verildi`);
    const age = inv.issuedAt ? (Date.now() - inv.issuedAt.getTime()) / 864e5 : 0;
    if (age > 8) throw new UserError("8 günlük yanıt süresi geçti; fatura kabul edilmiş sayılır");
    try {
      const p = await einvProvider({ provider: (inv.einvProvider as "BIRFATURA" | "EDM") ?? undefined, testMode: inv.environment !== "LIVE" });
      await p.answer(inv.uuid, answer === "KABUL", reason, inv.invoiceNo);
    } catch (e) { throw new UserError(`Yanıt gönderilemedi: ${plain(e)}`); }
    await db.invoice.update({ where: { id }, data: { responseStatus: answer, responseNote: reason, respondedAt: new Date() } });
    await audit(me, "UPDATE", "Invoice", { entityId: id, label: `Gelen fatura ${answer} · ${inv.invoiceNo ?? ""}` });
    return answer === "KABUL" ? "Fatura kabul edildi" : "Fatura reddedildi";
  });
  return done(msg);
}
