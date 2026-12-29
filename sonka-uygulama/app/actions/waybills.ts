"use server";
// [MÜŞTERİ 9] İrsaliye ve sevkiyat. Kesilen irsaliye stoğu hemen hareket ettirir (refType Waybill); satırlar sonradan değişmez,
// yanlışsa iptal edilip yeniden kesilir. Sevk bilgisi (araç, sürücü, kargo) ve teslim kaydı sonradan girilebilir.
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, n, parseDate, normPhone } from "@/lib/format";
import { audit } from "@/lib/audit";
import { applyStock } from "@/lib/ledger";
import { takeDocNo } from "@/lib/doc-counter";
import { bumpOrderLines } from "@/lib/order";
import { parseCodes, moveSerials, serialBalances } from "@/lib/stockExtra";
import { saveUpload, removeUpload } from "@/lib/upload";
import { randomUUID } from "node:crypto";
import { PROVIDER_TO } from "@/lib/einvoice/manager";
import { mailboxOptions, mailboxNeedsChoice } from "@/lib/einvoice/mailbox";
import { despatchState, despatchProvider, resolveDespatchAlias, despatchCheck, deliverDespatch, archiveDespatch } from "@/lib/einvoice/despatchManager";
import { tcknValid } from "@/lib/einvoice/despatch";
import { EInvoiceError, safeMsg } from "@/lib/einvoice/types";
import { thisYear } from "@/lib/doc-counter";
import { uniqueTestNo } from "@/lib/einvoice/testNo";
import { CURRENCIES } from "@/lib/fx";
import { logSend } from "@/lib/docSend";
import { WAYBILL_COUNTER, WAYBILL_STOCK, WAYBILL_TYPE, DELIVERY_METHOD, isWaybillType, orderToWaybillLines, projectToWaybillLines, type WaybillType } from "@/lib/waybill";

type Tx = Prisma.TransactionClient;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const opt = (fd: FormData, k: string, max = 200) => str(fd, k).slice(0, max).trim() || null;

type InLine = { productId?: string | null; name?: string; quantity?: number; unit?: string | null; unitPrice?: number; vatRate?: number; discountPct?: number; salesOrderLineId?: string | null; projectItemId?: string | null; serials?: string | null };

function readLines(raw: string): InLine[] {
  let arr: unknown;
  try { arr = JSON.parse(raw || "[]"); } catch { throw new UserError("Satırlar okunamadı"); }
  if (!Array.isArray(arr) || !arr.length) throw new UserError("En az bir satır ekleyin");
  if (arr.length > 300) throw new UserError("Bir irsaliyede en çok 300 satır olabilir");
  return arr as InLine[];
}

/** Araç seçildiyse plaka ve sürücü araçtan gelir; formda yazılan önce gelir. */
async function shipping(fd: FormData) {
  const vehicleId = optStr(fd, "vehicleId");
  const v = vehicleId ? await db.vehicle.findUnique({ where: { id: vehicleId } }) : null;
  if (vehicleId && !v) throw new UserError("Araç bulunamadı");
  const method = str(fd, "deliveryMethod");
  if (method && !(method in DELIVERY_METHOD)) throw new UserError("Teslimat türünü seçin");
  const driverPhone = opt(fd, "driverPhone", 30) ?? v?.driverPhone ?? null;
  const driverTckn = (opt(fd, "driverTckn", 20) ?? v?.driverTckn ?? "").replace(/\D/g, "") || null;
  if (driverTckn && !tcknValid(driverTckn)) throw new UserError("Sürücü TC kimlik no geçersiz");
  const carrierTaxNo = (opt(fd, "carrierTaxNo", 20) ?? "").replace(/\D/g, "") || null;
  if (carrierTaxNo && carrierTaxNo.length !== 10 && !tcknValid(carrierTaxNo)) throw new UserError("Taşıyıcı firmanın vergi no'su 10 hane (şahıs firmasında 11 haneli TC kimlik no) olmalı");
  return {
    deliveryMethod: method || null, vehicleId: v?.id ?? null,
    plate: (opt(fd, "plate", 20) ?? v?.plate ?? null)?.toLocaleUpperCase("tr-TR") ?? null, trailerPlate: (opt(fd, "trailerPlate", 20) ?? v?.trailerPlate ?? null)?.toLocaleUpperCase("tr-TR") ?? null,
    driverName: opt(fd, "driverName", 120) ?? v?.driverName ?? null, driverPhone: driverPhone ? normPhone(driverPhone) ?? driverPhone : null,
    driverTckn, carrierTaxNo, carrierName: opt(fd, "carrierName", 200),
    cargoCompany: opt(fd, "cargoCompany", 80), cargoTrackNo: opt(fd, "cargoTrackNo", 80),
    shipDate: parseDate(str(fd, "shipDate")) ?? null, shipAddress: opt(fd, "shipAddress", 500), note: opt(fd, "note", 2000),
  };
}

/** İrsaliye keser: numara, satırlar, stok (seri / lot dahil), sipariş sevk miktarı. */
export async function saveWaybill(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const id = await attempt(async () => {
    const type = str(fd, "type");
    if (!isWaybillType(type)) throw new UserError("İrsaliye türünü seçin");
    const t: WaybillType = type;
    const date = parseDate(str(fd, "date"));
    if (!date) throw new UserError("İrsaliye tarihini seçin");
    const warehouseId = str(fd, "warehouseId");
    const wh = warehouseId ? await db.warehouse.findFirst({ where: { id: warehouseId, isActive: true }, select: { id: true, name: true } }) : null;
    if (!wh) throw new UserError(t === "ALIS" || t === "SATIS_IADE" ? "Malın gireceği depoyu seçin" : "Malın çıkacağı depoyu seçin");
    let toWh: { id: string; name: string } | null = null;
    if (t === "TRANSFER") {
      toWh = await db.warehouse.findFirst({ where: { id: str(fd, "toWarehouseId"), isActive: true }, select: { id: true, name: true } });
      if (!toWh) throw new UserError("Malın gideceği depoyu seçin");
      if (toWh.id === wh.id) throw new UserError("Çıkış ve giriş deposu aynı olamaz");
    }
    const customerId = t === "TRANSFER" ? null : str(fd, "customerId");
    const cust = customerId ? await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } }) : null;
    if (t !== "TRANSFER" && !cust) throw new UserError(t === "ALIS" || t === "ALIS_IADE" ? "Tedarikçiyi (cari) seçin" : "Müşteriyi seçin");
    const ship = await shipping(fd);
    if (ship.shipDate && ship.shipDate < new Date(date.getTime() - 86400000)) throw new UserError("Sevk tarihi irsaliye tarihinden önce olamaz");

    // Kaynak belge: sipariş ya da proje. Satırlar ve fiyatlar sunucuda kaynaktan okunur.
    const salesOrderId = t === "SATIS" ? optStr(fd, "salesOrderId") : null;
    const projectId = t === "SATIS" && !salesOrderId ? optStr(fd, "projectId") : null;
    let currency = "TRY", fxRate: number | null = null;
    const input = readLines(str(fd, "lines"));
    type Row = { productId: string | null; name: string; quantity: number; unit: string | null; unitPrice: number; vatRate: number; discountPct: number; salesOrderLineId: string | null; projectItemId: string | null; serials: string | null };
    const rows: Row[] = [];
    if (salesOrderId) {
      const src = await orderToWaybillLines(salesOrderId);
      if ("error" in src) throw new UserError(src.error);
      if (src.order.customerId !== cust!.id) throw new UserError("Sipariş bu müşterinin değil");
      currency = src.order.currency; fxRate = src.order.fxRate == null ? null : n(src.order.fxRate);
      for (const x of input) {
        const ol = src.lines.find((l) => l.salesOrderLineId === x.salesOrderLineId);
        if (!ol) throw new UserError("Siparişte olmayan ya da sevk edilecek miktarı kalmamış satır var; sayfayı yenileyin");
        const q = r3(Number(x.quantity));
        if (!(q > 0)) continue;
        if (q > ol.max + 0.0005) throw new UserError(`${ol.name}: siparişte sevk edilecek ${ol.max} kaldı`);
        rows.push({ productId: ol.productId, name: ol.name, quantity: q, unit: ol.unit, unitPrice: ol.unitPrice, vatRate: ol.vatRate, discountPct: 0, salesOrderLineId: ol.salesOrderLineId, projectItemId: null, serials: x.serials?.trim() || null });
      }
    } else if (projectId) {
      const src = await projectToWaybillLines(projectId);
      if ("error" in src) throw new UserError(src.error);
      if (src.project.customerId !== cust!.id) throw new UserError("Proje bu müşterinin değil");
      for (const x of input) {
        const pl = src.lines.find((l) => l.projectItemId === x.projectItemId);
        if (!pl) throw new UserError("Projede olmayan ya da irsaliyeye girmiş kalem var; sayfayı yenileyin");
        const q = r3(Number(x.quantity));
        if (!(q > 0)) continue;
        if (q > pl.max + 0.0005) throw new UserError(`${pl.name}: irsaliyeye girmemiş ${pl.max} kaldı`);
        rows.push({ productId: pl.productId, name: pl.name, quantity: q, unit: pl.unit, unitPrice: pl.unitPrice, vatRate: pl.vatRate, discountPct: 0, salesOrderLineId: null, projectItemId: pl.projectItemId, serials: null });
      }
    } else {
      if (t !== "TRANSFER") {
        currency = str(fd, "currency") || "TRY";
        if (!(CURRENCIES as readonly string[]).includes(currency)) throw new UserError("Para birimi geçersiz");
        if (currency !== "TRY") { fxRate = num(fd, "fxRate"); if (!(fxRate > 0)) throw new UserError("Döviz kurunu yazın"); }
      }
      const pids = [...new Set(input.map((x) => x.productId).filter((v): v is string => !!v))];
      const prods = await db.product.findMany({ where: { id: { in: pids }, deletedAt: null }, select: { id: true, name: true } });
      for (const x of input) {
        const name = String(x.name ?? "").trim().slice(0, 200);
        if (x.productId && !prods.some((p) => p.id === x.productId)) throw new UserError(`${name || "Ürün"} bulunamadı`);
        if (!name) throw new UserError("Her satırın ürün adı olmalı");
        const q = r3(Number(x.quantity));
        if (!(q > 0) || q > 1e9) throw new UserError(`${name}: miktar sıfırdan büyük olmalı`);
        const unitPrice = Math.max(0, Number(x.unitPrice) || 0), vatRate = Number.isFinite(Number(x.vatRate)) ? Math.round(Number(x.vatRate)) : 20, discountPct = Math.min(100, Math.max(0, Number(x.discountPct) || 0));
        if (t === "TRANSFER" && !x.productId) throw new UserError("Depolar arası sevkte yalnız kayıtlı ürün gönderilir");
        rows.push({ productId: x.productId || null, name, quantity: q, unit: String(x.unit ?? "").trim().slice(0, 30) || null, unitPrice, vatRate, discountPct, salesOrderLineId: null, projectItemId: null, serials: x.serials?.trim() || null });
      }
    }
    if (!rows.length) throw new UserError("Miktarı sıfırdan büyük en az bir satır olmalı");

    const tracked = await db.product.findMany({ where: { id: { in: rows.map((r) => r.productId).filter((v): v is string => !!v) } }, select: { id: true, trackMode: true } });
    const modeOf = new Map(tracked.map((p) => [p.id, p.trackMode]));

    const w = await db.$transaction(async (tx) => {
      const docNo = (await takeDocNo(tx, WAYBILL_COUNTER[t], { taken: async (no) => !!(await tx.waybill.findUnique({ where: { docNo: no }, select: { id: true } })) })) ?? `IR${Date.now()}`;
      const created = await tx.waybill.create({
        data: {
          docNo, type: t, customerId: cust?.id ?? null, date, warehouseId: wh.id, toWarehouseId: toWh?.id ?? null, ...ship, salesOrderId, projectId,
          supplierDocNo: t === "ALIS" || t === "ALIS_IADE" ? opt(fd, "supplierDocNo", 60) : null, currency, fxRate, createdById: me.id,
          lines: { create: rows.map((r, i) => ({ ...r, sort: i })) },
        },
        include: { lines: { orderBy: { sort: "asc" } } },
      });
      await waybillStock(tx, created, modeOf, me.id);
      if (salesOrderId) await bumpOrderLines(tx, new Map(rows.map((r) => [r.salesOrderLineId!, r.quantity])), 1, { delivered: true }, me.id);
      return created;
    });
    await audit(me, "CREATE", "Waybill", { entityId: w.id, label: `${WAYBILL_TYPE[t]} ${w.docNo}${cust ? ` · ${cust.name}` : ` · ${wh.name} → ${toWh?.name ?? ""}`}`, customerId: cust?.id ?? null });
    return w.id;
  });
  return done("İrsaliye kesildi; stok güncellendi", `/irsaliye/${id}`);
}

/** Stok ve seri / lot hareketi. Projeye bağlı satır stoğa dokunmaz (proje kalemi düşürdü). */
async function waybillStock(tx: Tx, w: { id: string; docNo: string; type: string; warehouseId: string; toWarehouseId: string | null; currency: string; fxRate: Prisma.Decimal | number | null; date: Date; lines: { id: string; productId: string | null; name: string; quantity: Prisma.Decimal; unitPrice: Prisma.Decimal; discountPct: Prisma.Decimal; projectItemId: string | null; serials: string | null }[] }, modeOf: Map<string, string | null>, userId: string) {
  const t = w.type as WaybillType;
  const sign = WAYBILL_STOCK[t];
  const rate = w.currency === "TRY" ? 1 : n(w.fxRate ?? 0);
  for (const l of w.lines) {
    if (!l.productId || l.projectItemId) continue;
    const q = n(l.quantity);
    const note = `${WAYBILL_TYPE[t]} ${w.docNo} · ${l.name}`;
    // alış irsaliyesinde birim maliyet = indirimli KDV hariç fiyat (TL); faturası sonra kesilince stok tekrar girmez
    const cost = t === "ALIS" ? Math.round(n(l.unitPrice) * (1 - n(l.discountPct) / 100) * rate * 10000) / 10000 : null;
    const out = await applyStock(tx, { productId: l.productId, warehouseId: w.warehouseId, quantity: sign * q, kind: t === "TRANSFER" ? "TRANSFER" : sign > 0 ? "IN" : "OUT", refType: "Waybill", refId: w.id, note, userId, unitCost: cost && cost > 0 ? cost : null, date: w.date, docLineId: l.id });
    const inn = t === "TRANSFER" ? await applyStock(tx, { productId: l.productId, warehouseId: w.toWarehouseId!, quantity: q, kind: "TRANSFER", refType: "Waybill", refId: w.id, note, userId }) : null;
    const mode = modeOf.get(l.productId);
    if (mode) {
      const codes = parseCodes(l.serials ?? "");
      const leg = (wid: string, mid: string | null) => ({ warehouseId: wid, movementId: mid });
      await moveSerials(tx, {
        productId: l.productId, trackMode: mode, codes, qty: q,
        from: sign < 0 ? leg(w.warehouseId, out) : undefined,
        to: t === "TRANSFER" ? leg(w.toWarehouseId!, inn) : sign > 0 ? leg(w.warehouseId, out) : undefined,
      }).catch((e: Error) => { throw new UserError(`${l.name}: ${e.message}`); });
    }
  }
}

/** Sevk bilgisi (araç, sürücü, kargo, sevk adresi, not) kesildikten sonra da düzeltilebilir. */
export async function updateWaybillShipping(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") } });
  if (!w || w.cancelledAt) return fail("İrsaliye bulunamadı ya da iptal edilmiş");
  if (w.einvStatus === "GONDERILDI") return fail("e-İrsaliye olarak gönderildi; sevk bilgisi resmi belgede değişmez");
  await attempt(async () => {
    const ship = await shipping(fd);
    if (ship.shipDate && ship.shipDate < new Date(w.date.getTime() - 86400000)) throw new UserError("Sevk tarihi irsaliye tarihinden önce olamaz");
    await db.waybill.update({ where: { id: w.id }, data: { ...ship, supplierDocNo: w.type === "ALIS" || w.type === "ALIS_IADE" ? opt(fd, "supplierDocNo", 60) : null } });
    await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} sevk bilgisi`, customerId: w.customerId });
  });
  return done("Sevk bilgisi kaydedildi", `/irsaliye/${w.id}`);
}

/** Teslim kaydı: tarih, teslim alan, isteğe bağlı imzalı belge fotoğrafı. Geri alınabilir. */
export async function deliverWaybill(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") } });
  if (!w || w.cancelledAt) return fail("İrsaliye bulunamadı ya da iptal edilmiş");
  if (str(fd, "undo") === "1") {
    await db.waybill.update({ where: { id: w.id }, data: { status: "SEVK", deliveredAt: null, receivedBy: null, receivedNote: null } });
    await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} teslim kaydı geri alındı`, customerId: w.customerId });
    return done("Teslim kaydı geri alındı", `/irsaliye/${w.id}`);
  }
  await attempt(async () => {
    const at = parseDate(str(fd, "deliveredAt"));
    if (!at) throw new UserError("Teslim tarihini seçin");
    if (at < new Date(w.date.getTime() - 86400000)) throw new UserError("Teslim tarihi irsaliye tarihinden önce olamaz");
    const receivedBy = opt(fd, "receivedBy", 120);
    if (!receivedBy) throw new UserError("Teslim alan kişinin adını yazın");
    const file = fd.get("photo");
    const url = file instanceof File && file.size > 0 ? await saveUpload(file, "irsaliye", "image+pdf").catch((e: Error) => { throw new UserError(e.message); }) : null;
    await db.$transaction(async (tx) => {
      await tx.waybill.update({ where: { id: w.id }, data: { status: "TESLIM", deliveredAt: at, receivedBy, receivedNote: opt(fd, "receivedNote", 500) } });
      if (url) await tx.waybillPhoto.create({ data: { waybillId: w.id, url, note: "Teslim belgesi", userId: me.id } });
    });
    await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} teslim edildi · ${receivedBy}`, customerId: w.customerId });
  });
  return done("Teslim kaydedildi", `/irsaliye/${w.id}`);
}

export async function addWaybillPhoto(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") }, select: { id: true, docNo: true, customerId: true, _count: { select: { photos: true } } } });
  if (!w) return fail("İrsaliye bulunamadı");
  if (w._count.photos >= 20) return fail("Bir irsaliyeye en çok 20 belge eklenir");
  let url: string;
  try { url = await saveUpload(fd.get("photo") as File, "irsaliye", "image+pdf"); } catch (e) { return fail((e as Error).message); }
  await db.waybillPhoto.create({ data: { waybillId: w.id, url, note: opt(fd, "note", 200), userId: me.id } });
  await audit(me, "CREATE", "WaybillPhoto", { entityId: w.id, label: `İrsaliye ${w.docNo} belge görüntüsü`, customerId: w.customerId });
  return done("Belge eklendi", `/irsaliye/${w.id}`);
}

export async function deleteWaybillPhoto(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const p = await db.waybillPhoto.findUnique({ where: { id: str(fd, "id") }, include: { waybill: { select: { id: true, docNo: true, customerId: true } } } });
  if (!p) return fail("Belge bulunamadı");
  await db.waybillPhoto.delete({ where: { id: p.id } });
  await removeUpload(p.url).catch(() => undefined);
  await audit(me, "DELETE", "WaybillPhoto", { entityId: p.waybill.id, label: `İrsaliye ${p.waybill.docNo} belge görüntüsü silindi`, customerId: p.waybill.customerId });
  return done("Belge silindi", `/irsaliye/${p.waybill.id}`);
}

/** İptal: faturalanmış irsaliye iptal edilmez (önce fatura iptal). Stok ve seri hareketi ters kayıtla geri alınır; sipariş sevk miktarı düşer. */
export async function cancelWaybill(fd: FormData) {
  const me = await requirePerm("waybills.cancel");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") }, include: { lines: true } });
  if (!w || w.cancelledAt) return fail("İrsaliye bulunamadı ya da zaten iptal");
  const reason = opt(fd, "reason", 300);
  if (!reason) return fail("İptal nedenini yazın");
  if (w.lines.some((l) => n(l.invoicedQty) > 0)) return fail("Bu irsaliyeden fatura kesilmiş; önce faturayı iptal edin");
  if (w.einvStatus === "GONDERILDI") return fail("e-İrsaliye olarak gönderilmiş; önce entegratör portalından iptal edin");
  if (w.einvStatus === "BEKLIYOR") return fail("e-İrsaliye gönderimi sürüyor; önce \"Durum sor\" ile sonucunu öğrenin");
  // HATA: yanıt kaybolmuş ama belge entegratöre ulaşmış olabilir; entegratör bilmiyor ya da reddettiyse iptal edilir.
  if (w.einvStatus === "HATA" && w.einvUuid && w.einvProvider && w.einvProvider !== "SIMULASYON") {
    const q = await despatchProvider({ provider: w.einvProvider as "BIRFATURA" | "EDM", testMode: w.einvEnv !== "LIVE" }).then((p) => p.despatchStatus(w.einvUuid!)).catch(() => null);
    if (!q) return fail("Entegratöre e-İrsaliyenin durumu sorulamadı; belge ulaşmış olabileceği için iptal edilmedi. Biraz sonra yeniden deneyin.");
    if (q.state !== "UNKNOWN" && q.state !== "FAIL") return fail("e-İrsaliye entegratöre ulaşmış; önce \"Durum sor\" ile güncelleyin ve entegratör portalından iptal edin");
  }
  const moves = await db.stockMovement.findMany({ where: { refType: "Waybill", refId: w.id } });
  const sm = await db.stockSerialMove.findMany({ where: { movementId: { in: moves.map((m) => m.id) } } });
  if (sm.length) {
    // giren seri / lot sonradan çıkmışsa iptal edilemez
    const bal = await Promise.all([...new Set(sm.map((x) => x.serialId))].map(async (sid) => {
      const s = await db.stockSerial.findUnique({ where: { id: sid }, select: { productId: true, code: true } });
      return s ? (await serialBalances(db, s.productId, [s.code])).map((b) => ({ ...b, code: s.code })) : [];
    }));
    const flat = bal.flat();
    for (const x of sm.filter((y) => n(y.quantity) > 0)) {
      const here = flat.find((b) => b.serialId === x.serialId && b.warehouseId === x.warehouseId)?.qty ?? 0;
      if (here + 1e-9 < n(x.quantity)) return fail(`${flat.find((b) => b.serialId === x.serialId)?.code ?? "Seri"} numaralı mal bu irsaliyeden sonra depodan çıkmış; önce o çıkışı geri alın`);
    }
  }
  await attempt(() => db.$transaction(async (tx) => {
    // iki kez basılırsa stok ikinci kez geri alınmasın
    if (!(await tx.waybill.updateMany({ where: { id: w.id, cancelledAt: null }, data: { status: "IPTAL", cancelledAt: new Date(), cancelReason: reason } })).count) throw new UserError("İrsaliye zaten iptal");
    if (sm.length) await tx.stockSerialMove.deleteMany({ where: { id: { in: sm.map((x) => x.id) } } });
    for (const m of moves) {
      const q = -n(m.quantity);
      if (Math.abs(q) > 0.0001) await applyStock(tx, { productId: m.productId, warehouseId: m.warehouseId, owner: m.owner, ownerPartnerId: m.ownerPartnerId, quantity: q, kind: m.kind === "TRANSFER" ? "TRANSFER" : q > 0 ? "IN" : "OUT", refType: "Waybill", refId: w.id, note: `İrsaliye ${w.docNo} iptal · stok geri alındı`, userId: me.id, unitCost: m.unitCost != null ? n(m.unitCost) : null, date: new Date(), docLineId: m.docLineId });
    }
    const ol = new Map<string, number>();
    for (const l of w.lines) if (l.salesOrderLineId) ol.set(l.salesOrderLineId, (ol.get(l.salesOrderLineId) ?? 0) + n(l.quantity));
    if (ol.size) await bumpOrderLines(tx, ol, -1, { delivered: true }, me.id);
  }));
  await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} iptal · ${reason}`, customerId: w.customerId });
  return done("İrsaliye iptal edildi; stok geri alındı", `/irsaliye/${w.id}`);
}

// ───────── e-İrsaliye ─────────
// Wolvox'taki gibi: irsaliye kesildikten sonra "e-İrsaliye gönder". Kesim "Deneme" ise Sonka içi deneme kaydı (TST numarası, resmi değil);
// "Entegratöre gönder" ise alıcının e-İrsaliye posta kutusu sorulur, numara ve ETTN verilir, UBL entegratöre gider. Gönderim hatası irsaliyeyi
// geri almaz; "Yeniden gönder" aynı ETTN ile dener. Satış ve alış iade irsaliyesi gönderilir (gelen mal için e-İrsaliyeyi gönderen düzenler).

const plainErr = (e: unknown) => (e instanceof EInvoiceError || e instanceof UserError ? e.message : "Entegratörle bağlantıda beklenmeyen bir hata oldu");

/** Deneme / test numarası: önek + yıl + 9 hane (GİB biçiminde, resmi değil). İşlem içinde kilitle alınır ki aynı anda iki irsaliye
 *  aynı numarayı almasın. */
async function despatchTestNo(tx: Tx, prefix: string) {
  // [MYSQL] pg_advisory_xact_lock yerine tek bir ayar satırı işlem sonuna kadar kilitlenir
  const lk = "lock.eirsaliye-test-no";
  await tx.setting.upsert({ where: { key: lk }, update: {}, create: { key: lk, value: 0 } });
  await tx.$queryRaw`SELECT \`key\` FROM \`Setting\` WHERE \`key\` = ${lk} FOR UPDATE`;
  // [2026-12-29] entegratörün ortak test hesabında 1'den başlayan numaralar dolu: yılın saniyesinden (lib/einvoice/testNo.ts)
  return uniqueTestNo(prefix, thisYear(), async (x) => !!(await tx.waybill.findFirst({ where: { einvNo: x }, select: { id: true } })));
}

export async function sendEDespatch(fd: FormData) {
  const me = await requirePerm("waybills.edespatch");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") }, include: { lines: { orderBy: { sort: "asc" } } } });
  if (!w || w.cancelledAt) return fail("İrsaliye bulunamadı ya da iptal edilmiş");
  if (w.type !== "SATIS" && w.type !== "ALIS_IADE") return fail("Yalnız satış ve alış iade irsaliyesi e-İrsaliye olarak gönderilir");
  // RED: entegratör / GİB reddetti; yeni ETTN ve numarayla yeniden düzenlenebilir.
  if (w.einvStatus && w.einvStatus !== "DENEME" && w.einvStatus !== "RED") return fail("Bu irsaliye için e-İrsaliye kaydı zaten var");
  const st = await despatchState();
  if (!st.enabled) return fail("e-İrsaliye kapalı (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
  const where = `/irsaliye/${w.id}`;
  const manualAlias = opt(fd, "alias", 200);
  if (manualAlias && !/^urn:mail:[^\s<>"']+@[^\s<>"']+$/i.test(manualAlias)) return fail("Posta kutusu etiketi urn:mail:...@... biçiminde olmalı", where);
  const probs = await despatchCheck(w);
  if (probs.length) return fail(probs.join(" · "), where);

  if (st.mode !== "AKTIF") {
    if (w.einvStatus === "DENEME") return fail("Bu irsaliye için deneme kaydı zaten var", where);
    const no = await db.$transaction(async (tx) => {
      const x = await despatchTestNo(tx, "TST");
      const c = await tx.waybill.updateMany({ where: { id: w.id, OR: [{ einvStatus: null }, { einvStatus: "RED" }] }, data: { einvStatus: "DENEME", einvProvider: "SIMULASYON", einvEnv: "TEST", einvNo: x, einvUuid: randomUUID(), einvSentAt: new Date(), einvError: null, einvAlias: manualAlias, einvGibStatus: null, einvArchived: false } });
      return c.count ? x : null;
    });
    if (!no) return fail("Bu irsaliye için e-İrsaliye kaydı zaten var", where);
    await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} e-İrsaliye deneme · ${no}`, customerId: w.customerId });
    return done(`e-İrsaliye deneme kaydı: ${no} (resmi değil, entegratöre gitmedi)`, where);
  }
  // Deneme kaydı olan irsaliye canlıya geçince resmi olarak gönderilebilir (deneme kaydının yerine geçer).
  const r = await attempt(async () => {
    const p = await despatchProvider().catch((e) => { throw new UserError(plainErr(e)); });
    const cust = await db.customer.findUnique({ where: { id: w.customerId ?? "" }, select: { taxNumber: true, nationalId: true } });
    const vkn = (cust?.taxNumber || cust?.nationalId || "").replace(/\D/g, "");
    let alias = manualAlias, isUser = true, cached = false;
    // [2026-12-29] birden çok kutuda seçilen kutu listedendir: sorgu yine yapılır, seçim cari için hatırlanır
    if (!alias || (await mailboxOptions("irsaliye", vkn)).list.includes(alias)) ({ alias, isUser, cached } = await resolveDespatchAlias(p, vkn, manualAlias).catch((e) => { throw new UserError(plainErr(e)); }));
    // GİB numarası: EDM canlıda Sonka verir (Belge numaraları > e-İrsaliye numarası); EDM testte TST benzeri IRT; BirFatura kendisi verir.
    let no: string | null = null;
    const claimed = await db.$transaction(async (tx) => {
      if (st.provider === "EDM" && st.env === "TEST") no = await despatchTestNo(tx, "IRT");
      if (st.provider === "EDM" && st.env === "LIVE") {
        no = await takeDocNo(tx, "EIRSALIYE_NO", { taken: async (x) => !!(await tx.waybill.findFirst({ where: { einvNo: x }, select: { id: true } })) });
        if (!no || !/^[A-Z0-9]{3}\d{13}$/.test(no)) throw new UserError("e-İrsaliye numara sayacı GİB biçiminde değil (3 harf seri + yıl + 9 hane); Ayarlar > Belge numaraları'ndan düzeltin");
      }
      // iki kez basılırsa ikinci kez kayıt açılmasın
      const c = await tx.waybill.updateMany({ where: { id: w.id, OR: [{ einvStatus: null }, { einvStatus: "DENEME" }, { einvStatus: "RED" }] }, data: { einvStatus: "BEKLIYOR", einvProvider: st.provider, einvEnv: st.env, einvNo: no, einvUuid: randomUUID(), einvSentAt: new Date(), einvAlias: alias, einvError: null, einvGibStatus: null, einvArchived: false } });
      // başka bir istek önce davrandıysa alınan GİB numarası da geri dönsün (işlem geri alınır)
      if (!c.count) throw new UserError("Bu irsaliye için e-İrsaliye kaydı zaten var");
      return c.count;
    });
    if (!claimed) throw new UserError("Bu irsaliye için e-İrsaliye kaydı zaten var");
    const d = await deliverDespatch(w.id);
    await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: d.ok ? `e-İrsaliye gönderildi · ${d.no ?? ""}` : `e-İrsaliye gönderilemedi · ${safeMsg(d.message, 120)}`, customerId: w.customerId });
    const note = `${isUser ? "" : " Alıcı e-İrsaliye kullanıcısı değil: belge GİB'e gitti, malla birlikte kâğıt çıktısı verin."}${cached ? " Alıcı sorgusu yapılamadı, önceki sonuç kullanıldı." : ""}`;
    return d.ok
      ? { ok: true, msg: `e-İrsaliye ${PROVIDER_TO[st.provider]} gönderildi${d.no ? `: ${d.no}` : ""}${st.env === "TEST" ? " (test ortamı)" : ""}.${note}` }
      : { ok: false, msg: `e-İrsaliye ${PROVIDER_TO[st.provider]} gönderilemedi: ${d.message.replace(/[.\s]*$/, ".")} "Yeniden gönder" ile deneyin.` };
  });
  if (r.ok) return done(r.msg, where);
  // birden çok posta kutusu: sayfa yeniden kurulur, kutu seçimi çıkar
  const c = w.customerId ? await db.customer.findUnique({ where: { id: w.customerId }, select: { taxNumber: true, nationalId: true } }) : null;
  const need = await mailboxNeedsChoice("irsaliye", c?.taxNumber || c?.nationalId);
  return fail(r.msg, need ? `${where}?kutu=1` : where);
}

/** Gönderilemeyen e-İrsaliyeyi aynı ETTN ile yeniden gönderir (önce entegratöre sorar, gitmişse yeniden yollamaz). */
export async function resendEDespatch(fd: FormData) {
  const me = await requirePerm("waybills.edespatch");
  const w = await db.waybill.findUnique({ where: { id: str(fd, "id") } });
  if (!w || w.cancelledAt) return fail("İrsaliye bulunamadı ya da iptal edilmiş");
  const where = `/irsaliye/${w.id}`;
  if (w.einvStatus !== "HATA") return fail(w.einvStatus === "BEKLIYOR" ? "Gönderim sürüyor; birazdan \"Durum sor\" ile bakın" : "Bu irsaliye yeniden gönderilecek durumda değil", where);
  // iki kez basılırsa ikinci istek göndermesin
  if (!(await db.waybill.updateMany({ where: { id: w.id, einvStatus: "HATA" }, data: { einvStatus: "BEKLIYOR" } })).count) return fail("Gönderim sürüyor; birazdan \"Durum sor\" ile bakın", where);
  const d = await deliverDespatch(w.id, { retry: true });
  await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: d.ok ? `e-İrsaliye yeniden gönderildi · ${d.no ?? ""}` : "e-İrsaliye yeniden gönderilemedi", customerId: w.customerId });
  return d.ok ? done(`Gönderildi${d.no ? `: ${d.no}` : ""}`, where) : fail(`Gönderilemedi: ${d.message}`, where);
}

/** Entegratöre e-İrsaliyenin GİB / alıcı durumunu sorar; sonucu irsaliyeye yazar. */
export async function refreshDespatchStatus(fd: FormData) {
  await requirePerm("waybills.edespatch");
  const id = str(fd, "id");
  const msg = await attempt(async () => {
    const w = await db.waybill.findUnique({ where: { id } });
    if (!w?.einvUuid || !w.einvProvider || w.einvProvider === "SIMULASYON") throw new UserError("Bu irsaliye entegratöre gönderilmedi");
    if (w.cancelledAt) throw new UserError("İrsaliye iptal edilmiş");
    try {
      const p = await despatchProvider({ provider: w.einvProvider as "BIRFATURA" | "EDM", testMode: w.einvEnv !== "LIVE" });
      const q = await p.despatchStatus(w.einvUuid);
      // Reddedildi / başarısız: yeni ETTN ile yeniden düzenlenebilir ya da irsaliye iptal edilebilir.
      if (q.state === "FAIL") {
        await db.waybill.update({ where: { id }, data: { einvStatus: "RED", einvGibStatus: safeMsg(q.text, 200) } });
        return `Durum: ${q.text || "Başarısız"}. e-İrsaliye reddedildi; düzeltip yeniden gönderebilir ya da irsaliyeyi iptal edebilirsiniz.`;
      }
      // Gönderim yarıda kaldıysa (entegratör bilmiyor) yeniden gönderilebilsin.
      if (q.state === "UNKNOWN" && w.einvStatus === "BEKLIYOR") {
        await db.waybill.updateMany({ where: { id, einvStatus: "BEKLIYOR" }, data: { einvStatus: "HATA", einvError: "Entegratör belgeyi bulamadı; yeniden gönderin" } });
        return "Entegratör bu belgeyi bulamadı; \"Yeniden gönder\" ile gönderebilirsiniz.";
      }
      const data: { einvGibStatus: string; einvNo?: string; einvStatus?: string; einvError?: null } = { einvGibStatus: safeMsg(q.text, 200) };
      if (q.invoiceNo && !w.einvNo) data.einvNo = q.invoiceNo;
      if (w.einvStatus !== "GONDERILDI" && (q.state === "OK" || q.state === "WAIT")) Object.assign(data, { einvStatus: "GONDERILDI", einvError: null });
      await db.waybill.update({ where: { id }, data });
      if (q.state === "OK") await archiveDespatch(id, true); // son, imzalı hâl
      return `Durum: ${q.text || { OK: "Başarılı", WAIT: "İşleniyor", FAIL: "Başarısız", UNKNOWN: "Bilinmiyor" }[q.state]}`;
    } catch (e) { throw new UserError(`Durum sorulamadı: ${plainErr(e)}`); }
  });
  return done(msg, `/irsaliye/${id}`);
}

// ───────── Araçlar ─────────
export async function saveVehicle(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const id = optStr(fd, "id");
  const plate = str(fd, "plate").toLocaleUpperCase("tr-TR").replace(/\s+/g, " ").slice(0, 20);
  if (!plate) return fail("Plakayı yazın");
  const dup = await db.vehicle.findFirst({ where: { plate, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
  if (dup) return fail(`${plate} plakalı araç zaten kayıtlı`);
  const phone = opt(fd, "driverPhone", 30);
  const driverTckn = (opt(fd, "driverTckn", 20) ?? "").replace(/\D/g, "") || null;
  if (driverTckn && !tcknValid(driverTckn)) return fail("Sürücü TC kimlik no geçersiz");
  const data = { plate, driverTckn, trailerPlate: opt(fd, "trailerPlate", 20)?.toLocaleUpperCase("tr-TR") ?? null, name: opt(fd, "name", 80), driverName: opt(fd, "driverName", 120), driverPhone: phone ? normPhone(phone) ?? phone : null, note: opt(fd, "note", 500), isActive: str(fd, "isActive") !== "off" };
  const v = id ? await db.vehicle.update({ where: { id }, data }) : await db.vehicle.create({ data });
  await audit(me, id ? "UPDATE" : "CREATE", "Vehicle", { entityId: v.id, label: `Araç ${plate}` });
  return done(id ? "Araç kaydedildi" : "Araç eklendi", "/irsaliye/araclar");
}

export async function deleteVehicle(fd: FormData) {
  const me = await requirePerm("waybills.manage");
  const v = await db.vehicle.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { waybills: true } } } });
  if (!v) return fail("Araç bulunamadı");
  if (v._count.waybills) {
    await db.vehicle.update({ where: { id: v.id }, data: { isActive: false } });
    await audit(me, "UPDATE", "Vehicle", { entityId: v.id, label: `Araç ${v.plate} pasif` });
    return done("Araç irsaliyelerde kullanıldığı için silinmedi, pasif yapıldı", "/irsaliye/araclar");
  }
  await db.vehicle.delete({ where: { id: v.id } });
  await audit(me, "DELETE", "Vehicle", { entityId: v.id, label: `Araç ${v.plate}` });
  return done("Araç silindi", "/irsaliye/araclar");
}


export async function logWaybillWhatsApp(id: string, to: string | null) {
  const me = await requirePerm("waybills.manage");
  const w = await db.waybill.findUnique({ where: { id } });
  if (!w) return;
  await logSend("Waybill", w.id, "WHATSAPP", to ? to.replace(/\D/g, "").slice(0, 15) : null, "GONDERILDI", "WhatsApp'ta sevk bildirimi açıldı", me.id);
  await audit(me, "UPDATE", "Waybill", { entityId: w.id, label: `İrsaliye ${w.docNo} · WhatsApp'la bildirildi`, customerId: w.customerId });
}
