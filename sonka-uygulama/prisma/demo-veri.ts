import { randomUUID } from "node:crypto";
// Demo verisi: müşteriye gösterim için uydurma müşteriler, ürünler, stok, iş emirleri, tahsilatlar, teklifler ve bakım hatırlatmaları.
// Yalnız demo modunda çalışır (scripts/demo.mjs, seed.ts SEED_DEMO=1 ile çalıştıktan sonra). Hiçbir kayıt gerçek değildir:
// adlar uydurma, telefonlar 555 010 xx xx biçiminde, e-postalar example.com.
// Uygulamanın kuralı korunur: para CashMovement/Payment, stok StockMovement/StockLevel ile yazılır.
// Bölümler ayrı ayrı tekrar çalıştırılabilir: her bölüm kendi kaydı varsa atlanır (iki kez çalıştırmak kayıt çoğaltmaz).
// scripts/demo.mjs bu dosyayı her açılışta çalıştırır; böylece sonradan eklenen modüllerin örnekleri eski demo veritabanına da gelir.
import { PrismaClient, type PaymentMethod, type StockMoveKind, type WorkOrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { rebuildAllCari } from "../lib/cari-core";
import { cariDocNo, ensureCounters, takeDocNo } from "../lib/doc-counter";
import { backfillInvoiceLines, writeInvoiceLines } from "../lib/invoice-lines";
import { syncCari } from "../lib/cari-core";
import { quoteCalc } from "../lib/quoteCalc";
import { invCalc } from "../lib/invoiceCalc";
import { postPurchaseCore } from "../lib/purchase";
import { backfillPurchaseCosts } from "../lib/stock-cost";
import { cancelProductionCore, planProduction, postProductionCore } from "../lib/production";
import { bulkMove, enterBordro, moveCheque, type ChequeDocType, type MoveInput } from "../lib/cheque";
import { fillServiceTimes } from "./servis-saati";

const db = new PrismaClient();
const GUN = 86400000;
const simdi = Date.now();
const gun = (k: number, saat = 10) => { const d = new Date(simdi + k * GUN); d.setHours(saat, 0, 0, 0); return d; };

async function stok(productId: string, warehouseId: string, quantity: number, kind: StockMoveKind, at: Date, extra: { refType?: string; refId?: string; note?: string; userId?: string | null; manual?: boolean; unitCost?: number } = {}) {
  const cost = extra.unitCost != null ? { unitCost: extra.unitCost, amount: Math.round(Math.abs(quantity) * extra.unitCost * 100) / 100, date: at } : {};
  await db.stockMovement.create({ data: { productId, warehouseId, owner: "FIRMA", quantity, kind, createdAt: at, manual: extra.manual ?? false, refType: extra.refType ?? null, refId: extra.refId ?? null, note: extra.note ?? null, userId: extra.userId ?? null, ...cost } });
  const lvl = await db.stockLevel.findFirst({ where: { productId, warehouseId, owner: "FIRMA", ownerPartnerId: null } });
  if (lvl) await db.stockLevel.update({ where: { id: lvl.id }, data: { quantity: Number(lvl.quantity) + quantity } });
  else await db.stockLevel.create({ data: { productId, warehouseId, owner: "FIRMA", quantity } });
}

async function main() {
  await temel();
  await cari();
  await sayac();
  await fatura();
  await alis();
  await maliyet();
  await servis();
  await uretim();
  await cekSenet();
  await cariEk();
  await fiyatListeleri();
  await satisFaturalari();
  await musteriGruplari();
}

/**
 * [WOLVOX] Cari grup tanımları örneği (grup › ara grup) ve müşterilere dağıtım.
 * Grup yoksa bir kez eklenir; kurulu demolarda grubu boş müşterilere dağıtılır, elle verilmiş gruba dokunulmaz.
 */
async function musteriGruplari() {
  if (await db.customerGroup.count()) { console.log("Müşteri grupları zaten var, atlandı"); return; }
  const ev = await db.customerGroup.create({ data: { name: "Ev", level: 1, sortNo: 1, note: "Konut müşterileri" } });
  const isyeri = await db.customerGroup.create({ data: { name: "İşyeri", level: 1, sortNo: 2, note: "Ofis, mağaza, restoran" } });
  const bayi = await db.customerGroup.create({ data: { name: "Bayi", level: 1, sortNo: 3 } });
  const kurum = await db.customerGroup.create({ data: { name: "Kurum", level: 1, sortNo: 4, note: "Okul, hastane, belediye" } });
  const restoran = await db.customerGroup.create({ data: { name: "Restoran / kafe", level: 2, parentId: isyeri.id } });
  const ofis = await db.customerGroup.create({ data: { name: "Ofis", level: 2, parentId: isyeri.id } });
  void bayi; void kurum;
  const list = await db.customer.findMany({ where: { deletedAt: null, isCustomer: true, groupId: null }, orderBy: { customerNo: "asc" }, select: { id: true, isCompany: true } });
  for (const [i, c] of list.entries()) {
    const g = c.isCompany ? (i % 2 ? { groupId: isyeri.id, midGroupId: restoran.id } : { groupId: isyeri.id, midGroupId: ofis.id }) : { groupId: ev.id };
    await db.customer.update({ where: { id: c.id }, data: g });
  }
  console.log(`Müşteri grupları: Ev, İşyeri (Restoran / kafe, Ofis), Bayi, Kurum; ${list.length} müşteriye grup`);
}

/** Temel demo: müşteriler, ürünler, stok, iş emirleri, satışlar, tahsilatlar, teklifler, bakım. İş emri varsa atlanır. */
async function temel() {
  if ((await db.workOrder.count()) > 0) { console.log("Temel demo verisi zaten var, atlandı"); return; }

  const branch = await db.branch.findFirstOrThrow({ where: { isMain: true } });
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const techRole = await db.role.findUniqueOrThrow({ where: { code: "TECHNICIAN" } });
  const merkezDepo = await db.warehouse.findFirstOrThrow({ where: { type: "MERKEZ" } });
  const merkezKasa = await db.cashbox.findFirstOrThrow({ where: { type: "CENTER" } });
  const svc = Object.fromEntries((await db.service.findMany()).map((s) => [s.name, s]));
  const adet = await db.unit.findFirst({ where: { code: "C62" } });

  const fn = await db.setting.findUnique({ where: { key: "companyName" } });
  if (!fn || fn.value === "Firma adı") await db.setting.upsert({ where: { key: "companyName" }, update: { value: "Demo Teknik Servis" }, create: { key: "companyName", value: "Demo Teknik Servis" } });
  // e-Fatura / e-Arşiv demoda "deneme" kesimde açık: faturalar Sonka içinde kesilir, entegratöre istek gitmez (resmi değil).
  // Gerçek kurulumda bu kayıt yoktur, e-Fatura kapalı başlar.
  await db.integrationSetting.upsert({ where: { key: "EFATURA" }, update: {}, create: { key: "EFATURA", enabled: true, testMode: true, config: { mode: "PASIF", provider: "BIRFATURA", scenario: "TEMEL", zeroVatCode: "351", lowCreditThreshold: 50 } } });

  // Teknisyenler: seed'deki "Demo Teknisyen" + bir tane daha
  if (process.env.NODE_ENV === "production") throw new Error("Demo verisi canlı ortamda (NODE_ENV=production) eklenemez.");
  const pw = await bcrypt.hash("demo12345", 10);
  const t1 = await db.user.findUniqueOrThrow({ where: { email: "teknisyen@ornek.local" } });
  const t2 = await db.user.upsert({ where: { email: "teknisyen2@ornek.local" }, update: {}, create: { name: "Demo Teknisyen 2", email: "teknisyen2@ornek.local", passwordHash: pw, roleId: techRole.id, branchId: branch.id } });
  // Kişiye (teknisyene) ait depo yok (müşteri isteği, 2026-12-17): işte kullanılan malzeme merkez depodan düşer
  const kasa: Record<string, string> = {};
  for (const t of [t1, t2]) {
    kasa[t.id] = (await db.cashbox.findUnique({ where: { technicianId: t.id } }))?.id ?? (await db.cashbox.create({ data: { type: "TECHNICIAN", name: `${t.name} kasası`, technicianId: t.id } })).id;
  }
  const banka = (await db.bankAccount.findFirst()) ?? (await db.bankAccount.create({ data: { name: "Örnek Banka vadesiz hesap", isDefault: true } }));

  // Ürünler ve açılış stoğu
  const kat = { aritma: await db.category.create({ data: { name: "Su arıtma cihazları" } }), filtre: await db.category.create({ data: { name: "Filtre ve yedek parça" } }) };
  const marka = { a: await db.brand.create({ data: { name: "Akuamax" } }), b: await db.brand.create({ data: { name: "Saflık" } }) };
  const urunTanim: [string, string, number, number, string, string, number][] = [
    // ad, kod, satış, alış, kategori, marka, açılış stoğu
    ["5 aşamalı su arıtma cihazı", "ARC-005", 8500, 4200, "aritma", "a", 20],
    ["Pompalı tezgah altı su arıtma", "ARC-PMP", 11500, 6100, "aritma", "b", 8],
    ["Sediment filtre 10 inç", "FLT-SED", 250, 90, "filtre", "a", 60],
    ["Karbon blok filtre", "FLT-KRB", 320, 120, "filtre", "a", 60],
    ["Membran 75 GPD", "MBR-075", 950, 420, "filtre", "b", 25],
    ["Basınç tankı 12 L", "TNK-012", 1200, 600, "filtre", "b", 10],
    ["Krom musluk", "MSL-001", 450, 180, "filtre", "a", 15],
  ];
  const urun: Record<string, { id: string; name: string; salePrice: number; purchasePrice: number }> = {};
  for (const [name, code, satis, alis, k, m, adetStok] of urunTanim) {
    const p = await db.product.create({ data: { name, code, salePrice: satis, purchasePrice: alis, unitId: adet?.id, categoryId: kat[k as keyof typeof kat].id, brandId: marka[m as keyof typeof marka].id, createdAt: gun(-40) } });
    urun[code] = { id: p.id, name, salePrice: satis, purchasePrice: alis };
    await stok(p.id, merkezDepo.id, adetStok, "IN", gun(-40), { manual: true, note: "Açılış stoğu", userId: admin.id, unitCost: alis });
  }
  const eski = await db.product.findFirst({ where: { code: "FLT-001" } });
  if (eski) { urun["FLT-001"] = { id: eski.id, name: eski.name, salePrice: Number(eski.salePrice ?? 500), purchasePrice: Number(eski.purchasePrice ?? 200) }; await stok(eski.id, merkezDepo.id, 30, "IN", gun(-40), { manual: true, note: "Açılış stoğu", userId: admin.id, unitCost: urun["FLT-001"].purchasePrice }); }

  // Müşteriler (uydurma)
  const ilceler: [string, string][] = [["Kadıköy", "Caferağa Mah."], ["Üsküdar", "Altunizade Mah."], ["Ataşehir", "Atatürk Mah."], ["Maltepe", "Bağlarbaşı Mah."], ["Kartal", "Yalı Mah."], ["Beşiktaş", "Sinanpaşa Mah."]];
  const kisiler: [string, boolean][] = [
    ["Ayşe Demir", false], ["Mehmet Kaya", false], ["Zeynep Şahin", false], ["Ali Yıldız", false], ["Elif Arslan", false], ["Burak Çelik", false],
    ["Selin Koç", false], ["Emre Aydın", false], ["Deniz Öztürk", false], ["Kaan Polat", false], ["Örnek Kafe Ltd. Şti.", true], ["Mavi Diş Polikliniği", true],
  ];
  let no = (await db.customer.aggregate({ _max: { customerNo: true } }))._max.customerNo ?? 0;
  const musteri: { id: string; name: string; addressId: string; address: Record<string, unknown>; deviceId: string }[] = [];
  for (let i = 0; i < kisiler.length; i++) {
    const [name, isCompany] = kisiler[i];
    const [district, neighborhood] = ilceler[i % ilceler.length];
    const c = await db.customer.create({
      data: {
        customerNo: ++no, name, isCompany, companyTitle: isCompany ? name : null, phone: `55501000${String(i + 1).padStart(2, "0")}`,
        email: `musteri${i + 1}@example.com`, createdAt: gun(-35 + i),
        addresses: { create: { isPrimary: true, city: "İstanbul", district, neighborhood, street: `${i + 3}. Sokak`, buildingNo: String(10 + i), apartmentNo: String((i % 8) + 1) } },
      },
      include: { addresses: true },
    });
    const a = c.addresses[0];
    const cihaz = i % 3 === 2 ? urun["ARC-PMP"] : urun["ARC-005"];
    const d = await db.customerDevice.create({ data: { customerId: c.id, addressId: a.id, productId: cihaz.id, label: cihaz.name, serialNo: `DEMO-${String(i + 1).padStart(4, "0")}`, createdAt: gun(-35 + i) } });
    musteri.push({ id: c.id, name, addressId: a.id, address: a as unknown as Record<string, unknown>, deviceId: d.id });
  }

  // İş emirleri
  const yil = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  let siraNo = yil * 10000;
  type Kalem = [string, number]; // ürün kodu veya "S:<hizmet adı>:<fiyat>", miktar
  type IsTanim = { m: number; svc: string; durum: WorkOrderStatus; tech?: string; acilis: number; plan?: number; kalem: Kalem[]; odeme?: [PaymentMethod, number][]; aciklama: string; not?: string };
  const isler: IsTanim[] = [
    { m: 0, svc: "Montaj", durum: "COMPLETED", tech: t1.id, acilis: -20, plan: -19, kalem: [["ARC-005", 1], ["S:Montaj:500", 1]], odeme: [["CASH", 9000]], aciklama: "Mutfak tezgah altı montaj" },
    { m: 1, svc: "Filtre değişimi", durum: "COMPLETED", tech: t2.id, acilis: -15, plan: -14, kalem: [["FLT-SED", 1], ["FLT-KRB", 1], ["MBR-075", 1]], odeme: [["TRANSFER", 1520]], aciklama: "6 aylık filtre değişimi" },
    { m: 2, svc: "Arıza", durum: "DONE", tech: t1.id, acilis: -6, plan: -5, kalem: [["TNK-012", 1], ["S:Arıza:300", 1]], odeme: [["CASH", 1000]], aciklama: "Cihaz su vermiyor, tank kontrolü", not: "Kalan 500 TL hafta sonu alınacak" },
    { m: 3, svc: "Filtre değişimi", durum: "DONE", tech: t2.id, acilis: -4, plan: -3, kalem: [["FLT-SED", 1], ["FLT-KRB", 1]], odeme: [["CASH", 570]], aciklama: "Filtre değişimi" },
    { m: 4, svc: "Montaj", durum: "ASSIGNED", tech: t1.id, acilis: -2, plan: 0, kalem: [["ARC-PMP", 1]], aciklama: "Yeni cihaz montajı, öğleden sonra" },
    { m: 5, svc: "Arıza", durum: "ASSIGNED", tech: t2.id, acilis: -1, plan: 0, kalem: [], aciklama: "Musluktan damlatma var" },
    { m: 6, svc: "Filtre değişimi", durum: "ASSIGNED", tech: t1.id, acilis: -1, plan: 1, kalem: [["FLT-SED", 1], ["FLT-KRB", 1]], aciklama: "Periyodik bakım" },
    { m: 10, svc: "Montaj", durum: "ASSIGNED", tech: t2.id, acilis: -3, plan: 2, kalem: [["ARC-005", 2]], aciklama: "Kafe için iki cihaz montajı" },
    { m: 7, svc: "Arıza", durum: "CENTER", acilis: 0, kalem: [], aciklama: "Cihazdan ses geliyor" },
    { m: 8, svc: "Nakil / devir", durum: "CENTER", acilis: 0, plan: 3, kalem: [], aciklama: "Yeni eve taşınma, cihaz sökülüp takılacak" },
    { m: 11, svc: "Filtre değişimi", durum: "CENTER", acilis: -1, kalem: [], aciklama: "Muayenehane cihazı filtre değişimi" },
    { m: 9, svc: "Arıza", durum: "POSTPONED", tech: t1.id, acilis: -5, plan: 4, kalem: [], aciklama: "Su tadında değişiklik", not: "Müşteri evde olmadığı için ertelendi" },
    { m: 3, svc: "Montaj", durum: "CANCELLED", acilis: -10, kalem: [], aciklama: "İkinci cihaz montajı", not: "Müşteri vazgeçti" },
  ];
  const tamamlananlar: { woId: string; customerId: string; addressId: string; at: Date }[] = [];
  for (const t of isler) {
    const c = musteri[t.m];
    const service = svc[t.svc] ?? Object.values(svc)[0];
    const createdAt = gun(t.acilis, 9);
    const scheduledAt = t.plan != null ? gun(t.plan, t.plan % 2 ? 14 : 10) : null;
    const doneAt = t.durum === "DONE" || t.durum === "COMPLETED" ? gun(t.plan ?? t.acilis, 16) : null;
    const wo = await db.workOrder.create({
      data: {
        orderNo: ++siraNo, customerId: c.id, addressId: c.addressId, customerDeviceId: c.deviceId, serviceId: service.id,
        addressSnapshot: { city: c.address.city, district: c.address.district, neighborhood: c.address.neighborhood, street: c.address.street, buildingNo: c.address.buildingNo, apartmentNo: c.address.apartmentNo } as object,
        technicianId: t.tech ?? null, createdById: admin.id, status: t.durum, scheduledAt, description: t.aciklama, createdAt,
        doneAt, completedAt: t.durum === "COMPLETED" ? gun((t.plan ?? t.acilis) + 1, 11) : null,
        statusNote: t.durum === "POSTPONED" || t.durum === "CANCELLED" ? t.not ?? null : null,
        cancelReason: t.durum === "CANCELLED" ? t.not ?? null : null,
        notes: t.durum === "DONE" ? t.not ?? null : null,
      },
    });
    const olay = async (type: string, at: Date, userId: string | null, description?: string) =>
      db.workOrderEvent.create({ data: { workOrderId: wo.id, userId, type, description: description ?? null, plannedAt: scheduledAt, createdAt: at, smsAt: at } });
    await olay("Oluşturma", createdAt, admin.id);
    if (t.tech) await olay("Teknisyen atandı", new Date(createdAt.getTime() + 3600000), admin.id);
    if (t.durum === "POSTPONED") await olay("Ertelendi", gun(t.acilis + 1, 12), t.tech ?? null, t.not);
    if (t.durum === "CANCELLED") await olay("İptal", gun(t.acilis + 1, 12), admin.id, t.not);

    let toplam = 0;
    for (const [k, miktar] of t.kalem) {
      if (k.startsWith("S:")) {
        const [, ad, fiyat] = k.split(":");
        const s = svc[ad];
        await db.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: s?.id ?? null, name: ad, quantity: miktar, unitPrice: Number(fiyat), result: doneAt ? "DONE" : null } });
        toplam += Number(fiyat) * miktar;
        continue;
      }
      const p = urun[k];
      const item = await db.workOrderItem.create({ data: { workOrderId: wo.id, kind: "PRODUCT", catalogId: p.id, name: p.name, quantity: miktar, unitPrice: p.salePrice, unitCost: p.purchasePrice, result: doneAt ? "DONE" : null } });
      toplam += p.salePrice * miktar;
      if (doneAt) {
        // Bitmiş işte kullanılan ürün merkez depodan düşer
        await stok(p.id, merkezDepo.id, -miktar, "OUT", doneAt, { refType: "WorkOrderItem", refId: item.id, userId: t.tech ?? null });
      }
    }
    if (toplam) await db.workOrder.update({ where: { id: wo.id }, data: { totalAmount: toplam } });
    if (doneAt) await olay("İş yapıldı", doneAt, t.tech ?? null);

    for (const [method, tutar] of t.odeme ?? []) {
      const at = new Date((doneAt ?? createdAt).getTime() + 600000);
      const hedef = method === "TRANSFER" ? { bankAccountId: banka.id } : { cashboxId: t.tech ? kasa[t.tech] : merkezKasa.id };
      await db.payment.create({ data: { workOrderId: wo.id, amount: tutar, method, ...hedef, createdById: t.tech ?? admin.id, createdAt: at } });
      await db.cashMovement.create({ data: { ...hedef, amount: tutar, method, kind: "TAHSILAT", refType: "WorkOrder", refId: wo.id, userId: t.tech ?? admin.id, note: `İş #${wo.orderNo}`, createdAt: at } });
      await olay("Tahsilat", at, t.tech ?? null, `${tutar} TL`);
    }
    if (t.durum === "COMPLETED" && t.tech) {
      const s = svc[t.svc];
      const hakedis = t.svc === "Montaj" ? 400 : 200;
      await db.earning.create({ data: { type: "IS_EMRI", userId: t.tech, workOrderId: wo.id, amount: hakedis, note: `Hizmet · ${t.svc}`, createdAt: gun((t.plan ?? 0) + 1, 11), lines: { create: [{ serviceId: s?.id ?? null, label: `Hizmet · ${t.svc}`, amount: hakedis }] } } });
      await db.workOrder.update({ where: { id: wo.id }, data: { feeServiceId: s?.id ?? null, feeAmount: hakedis, feeName: `Hizmet · ${t.svc}` } });
    }
    if (doneAt && (t.svc === "Montaj" || t.svc === "Filtre değişimi")) tamamlananlar.push({ woId: wo.id, customerId: c.id, addressId: c.addressId, at: doneAt });
  }
  // [MÜŞTERİ 2026-12-25] örnek servislerin saati (aynı personelin aynı saatte iki işi olmaz)
  console.log(`Servis saatleri: ${await fillServiceTimes(db)} servis`);


  // Teknisyenden merkeze nakit teslimi ve birkaç gider
  await db.cashMovement.create({ data: { cashboxId: kasa[t1.id], amount: -9000, method: "CASH", kind: "TESLIM", note: "Merkeze teslim", userId: t1.id, createdAt: gun(-17, 18) } });
  await db.cashMovement.create({ data: { cashboxId: merkezKasa.id, amount: 9000, method: "CASH", kind: "TESLIM", note: `${t1.name} teslimi`, userId: admin.id, createdAt: gun(-17, 18) } });
  await db.cashMovement.create({ data: { cashboxId: merkezKasa.id, amount: -1500, method: "CASH", kind: "GIDER", note: "Araç yakıtı", userId: admin.id, createdAt: gun(-8, 12) } });
  await db.cashMovement.create({ data: { cashboxId: merkezKasa.id, amount: -650, method: "CASH", kind: "GIDER", note: "Ofis kırtasiye", userId: admin.id, createdAt: gun(-2, 15) } });

  // Bakım hatırlatmaları (montaj ve filtre değişiminden 6 ay sonrası; gösterim için yakın tarihli olanlar da var)
  for (const [i, d] of tamamlananlar.entries())
    await db.maintenanceReminder.create({ data: { customerId: d.customerId, addressId: d.addressId, sourceWorkOrderId: d.woId, dueDate: new Date(d.at.getTime() + 182 * GUN), note: "6 aylık filtre bakımı", createdAt: d.at } }).catch(() => i);
  for (const [k, m] of [[3, 7], [-2, 9]] as const)
    await db.maintenanceReminder.create({ data: { customerId: musteri[m].id, addressId: musteri[m].addressId, dueDate: gun(k), note: "6 aylık filtre bakımı", createdAt: gun(-180) } }).catch(() => k);

  // Teklifler
  let teklifNo = yil * 10000;
  const teklifler: { m: number; durum: "DRAFT" | "SENT" | "ACCEPTED"; konu: string; satir: [string, number][]; acilis: number }[] = [
    { m: 10, durum: "ACCEPTED", konu: "Kafe için iki cihaz ve montaj", satir: [["ARC-005", 2], ["MSL-001", 2]], acilis: -9 },
    { m: 11, durum: "SENT", konu: "Poliklinik su arıtma sistemi", satir: [["ARC-PMP", 1], ["TNK-012", 1]], acilis: -3 },
    { m: 5, durum: "DRAFT", konu: "Cihaz yenileme", satir: [["ARC-PMP", 1]], acilis: 0 },
  ];
  for (const q of teklifler) {
    await db.quote.create({
      data: {
        quoteNo: ++teklifNo, customerId: musteri[q.m].id, subject: q.konu, status: q.durum, createdById: admin.id, createdAt: gun(q.acilis, 11),
        validUntil: gun(q.acilis + 15), sentAt: q.durum === "DRAFT" ? null : gun(q.acilis, 12),
        lines: { create: q.satir.map(([code, miktar], i) => ({ sort: i, productId: urun[code].id, name: urun[code].name, quantity: miktar, unit: "Adet", unitPrice: urun[code].salePrice, vatRate: 20 })) },
      },
    });
  }

  console.log(`Demo verisi: ${musteri.length} müşteri, ${isler.length} iş emri, ${Object.keys(urun).length} ürün, ${teklifler.length} teklif`);
}

/** [WOLVOX] Cari hesap örnekleri: iki tedarikçi, açılış bakiyeleri, dekont, cari tahsilat ve tedarikçiye ödeme.
 *  Belgeden gelen cari satırları (iş emri, satış, kiralama, proje) hiç yazılmamışsa belgelerden yazılır. */
async function cari() {
  if ((await db.accountMovement.count({ where: { auto: true } })) === 0) {
    const n = await rebuildAllCari(db);
    console.log(`Cari: ${n} belgeden cari satırları yazıldı`);
  }
  if (await db.customer.findFirst({ where: { name: "Akuamax Filtre Tedarik Ltd. Şti." }, select: { id: true } })) { console.log("Cari örnekleri zaten var, atlandı"); return; }
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const merkezKasa = await db.cashbox.findFirstOrThrow({ where: { type: "CENTER" } });
  const sonNo = (await db.customer.aggregate({ _max: { customerNo: true } }))._max.customerNo ?? 0;
  const ted1 = await db.customer.create({ data: { customerNo: sonNo + 1, name: "Akuamax Filtre Tedarik Ltd. Şti.", isCompany: true, companyTitle: "Akuamax Filtre Tedarik Ltd. Şti.", phone: "5550109001", email: "satis@example.com", isCustomer: false, isSupplier: true, notesText: "Demo tedarikçi: cihaz ve filtre alımı", createdAt: gun(-60) } });
  const ted2 = await db.customer.create({ data: { customerNo: sonNo + 2, name: "Saflık Yedek Parça", isCompany: true, companyTitle: "Saflık Yedek Parça", phone: "5550109002", email: "parca@example.com", isCustomer: true, isSupplier: true, notesText: "Demo: hem tedarikçi hem müşteri", createdAt: gun(-50) } });
  const ilk = await db.customer.findFirst({ where: { partnerId: null, isSupplier: false, deletedAt: null }, orderBy: { customerNo: "asc" } });

  const hareket = async (customerId: string, kind: string, tutar: number, yon: "BORC" | "ALACAK", tarih: Date, note: string, kasa?: { cashboxId?: string; bankAccountId?: string; method: PaymentMethod }) => {
    let cashMovementId: string | null = null;
    if (kasa) {
      const cm = await db.cashMovement.create({ data: { cashboxId: kasa.cashboxId ?? null, bankAccountId: kasa.bankAccountId ?? null, amount: kind === "CARI_TAHSILAT" ? tutar : -tutar, method: kasa.method, kind: kind === "CARI_TAHSILAT" ? "TAHSILAT" : "CARI_ODEME", refType: "AccountMovement", note, userId: admin.id, createdAt: tarih } });
      cashMovementId = cm.id;
    }
    const m = await db.accountMovement.create({ data: { customerId, date: tarih, debit: yon === "BORC" ? tutar : 0, credit: yon === "ALACAK" ? tutar : 0, kind, auto: false, docNo: await cariDocNo(db, null), note, cashMovementId, userId: admin.id, createdAt: tarih } });
    if (cashMovementId) await db.cashMovement.update({ where: { id: cashMovementId }, data: { refId: m.id } });
  };
  // Tedarikçiye borcumuz (alacak yönü), sonra kasadan kısmi ödeme
  await hareket(ted1.id, "ACILIS", 18500, "ALACAK", gun(-40), "Eski sistemden devreden borcumuz");
  await hareket(ted1.id, "CARI_ODEME", 5000, "BORC", gun(-12, 14), "Akuamax'a nakit ödeme", { cashboxId: merkezKasa.id, method: "CASH" });
  await hareket(ted2.id, "ACILIS", 6200, "ALACAK", gun(-35), "Eski sistemden devreden borcumuz");
  await hareket(ted2.id, "BORC_DEKONTU", 750, "BORC", gun(-6, 11), "Arızalı membran iadesi bedeli");
  if (ilk) {
    await hareket(ilk.id, "ACILIS", 2400, "BORC", gun(-60), "Eski sistemden devreden alacak");
    await hareket(ilk.id, "CARI_TAHSILAT", 1000, "ALACAK", gun(-5, 16), "Devreden alacaktan nakit", { cashboxId: merkezKasa.id, method: "CASH" });
  }
  console.log("Cari örnekleri: 2 tedarikçi, açılış bakiyeleri, dekont, tahsilat ve ödeme");
}

/** [WOLVOX] Belge numara sayaçları: varsayılan sayaçlar açılır, numarasız elle girilmiş cari hareketlere CH numarası verilir. */
async function sayac() {
  await ensureCounters(db);
  const bos = await db.accountMovement.findMany({ where: { auto: false, docNo: null }, orderBy: [{ date: "asc" }, { createdAt: "asc" }], select: { id: true } });
  for (const m of bos) await db.accountMovement.update({ where: { id: m.id }, data: { docNo: await cariDocNo(db, null) } });
  console.log(bos.length ? `Belge numaraları: ${bos.length} cari harekete numara verildi` : "Belge numara sayaçları hazır");
}

/** [WOLVOX] Satış faturası örnekleri: iş emrinden, mağaza satışından ve elle kesilmiş faturalar, bir satış iade, bir taslak.
 *  Kesilmiş faturalar uygulamadaki test kesimi gibidir (TST numarası, resmi değil). Elle satırlar hizmettir, stok hareketi doğmaz.
 *  Herhangi bir giden fatura varsa atlanır; satır tablosu boş eski faturalar JSON'dan doldurulur. */
async function fatura() {
  const doldu = await backfillInvoiceLines(db);
  if (doldu) console.log(`Fatura satırları: ${doldu} faturanın satırı tabloya yazıldı`);
  if ((await db.invoice.count({ where: { direction: "GIDEN" } })) > 0) { console.log("Fatura örnekleri zaten var, atlandı"); return; }
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const yil = new Date().getFullYear();
  let tst = 0;
  const net = (brut: number, kdv: number) => Math.round((brut / (1 + kdv / 100)) * 10000) / 10000;
  type L = { productId: string | null; name: string; quantity: number; unitPrice: number; vatRate: number; discountPct: number; source?: string | null };
  const alici = async (customerId: string) => {
    const c = await db.customer.findUniqueOrThrow({ where: { id: customerId }, include: { addresses: { where: { isPrimary: true }, take: 1 } } });
    const a = c.addresses[0];
    return { customerId, buyerName: c.name, buyerTaxNo: c.taxNumber ?? c.nationalId ?? null, buyerTaxOffice: c.taxOffice, buyerAddress: a ? [a.neighborhood, a.street, a.district, a.city].filter(Boolean).join(", ") || "Adres yok" : "Adres yok" };
  };
  const kes = async (o: { customerId: string; lines: L[]; type?: "SATIS" | "IADE"; tarih: Date; vade?: Date | null; note?: string; workOrderIds?: string[]; saleId?: string | null; ref?: { id: string; no: string | null; date: Date | null }; taslak?: boolean }) => {
    const t = quoteCalc(o.lines, false, 0);
    const iade = o.type === "IADE";
    return db.$transaction(async (tx) => {
      const docNo = o.taslak ? null : await takeDocNo(tx, iade ? "SATIS_IADE" : "SATIS_FATURASI");
      const invoiceNo = o.taslak ? null : `TST${yil}${String(++tst).padStart(9, "0")}`;
      const f = await tx.invoice.create({
        data: {
          direction: "GIDEN", type: o.type ?? "SATIS", status: o.taslak ? "DRAFT" : "SENT", kind: o.taslak ? null : "EARSIV", environment: o.taslak ? null : "TEST", einvProvider: o.taslak ? null : "SIMULASYON", uuid: o.taslak ? null : randomUUID(),
          invoiceNo, docNo, issuedAt: o.taslak ? null : o.tarih, createdAt: o.tarih, dueDate: o.vade ?? null, note: o.note ?? null,
          ...(await alici(o.customerId)), workOrderIds: o.workOrderIds ?? [], saleId: o.saleId ?? null,
          refInvoiceId: o.ref?.id ?? null, refInvoiceNo: o.ref?.no ?? null, refInvoiceDate: o.ref?.date ?? null,
          lines: o.lines, totals: { subtotal: t.subtotal, vat: t.vat, total: t.total }, createdById: admin.id,
        },
      });
      await writeInvoiceLines(tx, f.id, o.lines);
      if (!o.taslak && !iade) {
        if (o.workOrderIds?.length) await tx.workOrder.updateMany({ where: { id: { in: o.workOrderIds } }, data: { invoiceStatus: "ISSUED", externalInvoiceNo: invoiceNo } });
        if (o.saleId) await tx.sale.update({ where: { id: o.saleId }, data: { invoiceStatus: "ISSUED", externalInvoiceNo: invoiceNo } });
      }
      await syncCari(tx, "Invoice", f.id);
      return f;
    });
  };

  // 1) Tamamlanmış bir iş emrinden fatura (borç iş emrinden zaten yazıldığı için faturada cariye ikinci kez yazılmaz)
  const wo = await db.workOrder.findFirst({ where: { status: { in: ["DONE", "COMPLETED"] }, totalAmount: { gt: 0 }, invoiceStatus: { not: "ISSUED" } }, include: { items: true }, orderBy: { orderNo: "asc" } });
  if (wo) {
    const lines: L[] = wo.items.filter((i) => Number(i.unitPrice) > 0 && i.result !== "CANCELLED" && i.result !== "NOT_DONE")
      .map((i) => ({ productId: i.kind === "PRODUCT" ? i.catalogId : null, name: i.name, quantity: Number(i.quantity), unitPrice: net(Number(i.unitPrice), 20), vatRate: 20, discountPct: 0, source: `WO:${wo.id}` }));
    if (lines.length) await kes({ customerId: wo.customerId, lines, tarih: gun(-4, 15), workOrderIds: [wo.id], note: `İş #${wo.orderNo} faturası` });
  }
  // 2) Müşterili bir mağaza satışından fatura
  const satis = await db.sale.findFirst({ where: { customerId: { not: null }, cancelledAt: null, invoiceStatus: { not: "ISSUED" } }, include: { lines: { include: { product: true } } }, orderBy: { saleNo: "asc" } });
  if (satis?.customerId) {
    const lines: L[] = satis.lines.map((l) => {
      const kdv = l.product?.vatRate ?? 20, brut = Number(l.quantity) * Number(l.unitPrice);
      return { productId: l.productId, name: l.product?.name ?? l.name ?? "", quantity: Number(l.quantity), unitPrice: net(Number(l.unitPrice), kdv), vatRate: kdv, discountPct: brut > 0 ? Math.round((Number(l.discount) / brut) * 10000) / 100 : 0, source: `SALE:${satis.id}` };
    });
    if (lines.length) await kes({ customerId: satis.customerId, lines, tarih: gun(-3, 11), saleId: satis.id });
  }
  // 3) Elle kesilmiş fatura: indirimli ve farklı KDV oranlı hizmet satırları, 30 gün vadeli (cariye borç yazar)
  const saflik = await db.customer.findFirst({ where: { name: "Saflık Yedek Parça" }, select: { id: true } });
  if (saflik) {
    const f = await kes({
      customerId: saflik.id, tarih: gun(-8, 10), vade: gun(22), note: "Bayi bakım hizmeti",
      lines: [
        { productId: null, name: "Bayi cihazları periyodik bakım", quantity: 4, unitPrice: 850, vatRate: 20, discountPct: 10 },
        { productId: null, name: "Su analizi raporu", quantity: 2, unitPrice: 400, vatRate: 10, discountPct: 0 },
        { productId: null, name: "Yol ve servis gideri", quantity: 1, unitPrice: 300, vatRate: 20, discountPct: 0 },
      ],
    });
    // 4) Bu faturanın bir bakımı yapılmadığı için satış iade (cariye alacak yazar)
    await kes({ customerId: saflik.id, type: "IADE", tarih: gun(-2, 9), note: "Bir cihazın bakımı yapılamadı", ref: { id: f.id, no: f.invoiceNo, date: f.issuedAt },
      lines: [{ productId: null, name: "Bayi cihazları periyodik bakım", quantity: 1, unitPrice: 850, vatRate: 20, discountPct: 10 }] });
  }
  // 5) Taslak (henüz kesilmemiş, numara kesimde verilir)
  const taslakMusteri = await db.customer.findFirst({ where: { partnerId: null, isSupplier: false, deletedAt: null, NOT: { id: wo?.customerId ?? "" } }, orderBy: { customerNo: "desc" } });
  if (taslakMusteri) await kes({ customerId: taslakMusteri.id, taslak: true, tarih: gun(-1, 17), vade: gun(14), lines: [{ productId: null, name: "Yıllık bakım sözleşmesi", quantity: 1, unitPrice: 2500, vatRate: 20, discountPct: 5 }] });
  console.log("Fatura örnekleri: iş emrinden, satıştan ve elle kesilmiş faturalar, satış iade, taslak");
}

/** Alış, alış iade ve masraf faturası örnekleri (Wolvox uyarlaması 4. adım). Uygulamadaki "İşle" ile aynı kod yazar:
 *  belge no sayaçtan, stok girişi / çıkışı, ürün kartında alış fiyatı, carinin hesabına alacak / borç. Alış belgesi varsa atlanır. */
async function alis() {
  if (await db.invoice.findFirst({ where: { docType: { not: null } }, select: { id: true } })) { console.log("Alış örnekleri zaten var, atlandı"); return; }
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const depo = await db.warehouse.findFirst({ where: { type: "MERKEZ", isActive: true }, orderBy: { name: "asc" } });
  const akuamax = await db.customer.findFirst({ where: { name: "Akuamax Filtre Tedarik Ltd. Şti." } });
  const saflik = await db.customer.findFirst({ where: { name: "Saflık Yedek Parça" } });
  if (!depo || !akuamax || !saflik) { console.log("Alış örnekleri: tedarikçi ya da merkez depo yok, atlandı"); return; }
  let kargo = await db.customer.findFirst({ where: { name: "Demo Kargo ve Lojistik A.Ş." } });
  if (!kargo) {
    const sonNo = (await db.customer.aggregate({ _max: { customerNo: true } }))._max.customerNo ?? 0;
    kargo = await db.customer.create({ data: { customerNo: sonNo + 1, name: "Demo Kargo ve Lojistik A.Ş.", isCompany: true, companyTitle: "Demo Kargo ve Lojistik A.Ş.", isCustomer: false, isSupplier: true, notesText: "Demo: masraf faturası carisi", createdAt: gun(-45) } });
  }
  const urun = async (code: string) => db.product.findFirst({ where: { code }, select: { id: true, name: true, vatRate: true } });
  type L = { productId: string | null; name: string; quantity: number; unitPrice: number; vatRate: number; discountPct: number };
  const satir = async (code: string, quantity: number, unitPrice: number, discountPct = 0): Promise<L | null> => {
    const p = await urun(code);
    return p ? { productId: p.id, name: p.name, quantity, unitPrice, vatRate: p.vatRate, discountPct } : null;
  };
  const yil = new Date().getFullYear();
  const belge = async (o: { docType: "ALIS" | "ALIS_IADE" | "MASRAF"; customerId: string; tarih: Date; lines: (L | null)[]; faturaNo?: string; vade?: Date; note?: string; taslak?: boolean }) => {
    const lines = o.lines.filter((l): l is L => !!l);
    if (!lines.length) return;
    const t = quoteCalc(lines, false, 0);
    const c = await db.customer.findUniqueOrThrow({ where: { id: o.customerId } });
    await db.$transaction(async (tx) => {
      const f = await tx.invoice.create({
        data: {
          direction: "GELEN", docType: o.docType, type: o.docType === "ALIS_IADE" ? "IADE" : "SATIS", status: "DRAFT", customerId: c.id,
          buyerName: c.name, buyerTaxNo: c.taxNumber ?? c.nationalId ?? null, buyerTaxOffice: c.taxOffice, supplierInvoiceNo: o.faturaNo ?? null,
          issuedAt: o.tarih, createdAt: o.tarih, dueDate: o.vade ?? null, note: o.note ?? null, warehouseId: o.docType === "MASRAF" ? null : depo.id,
          lines, totals: { subtotal: t.subtotal, vat: t.vat, total: t.total }, createdById: admin.id,
        },
      });
      await writeInvoiceLines(tx, f.id, lines);
      if (o.taslak) return;
      await postPurchaseCore(tx, f.id, { userId: admin.id, updatePrice: true });
      await tx.stockMovement.updateMany({ where: { refType: "Invoice", refId: f.id }, data: { createdAt: o.tarih } });
    });
  };
  // 1) Akuamax'tan cihaz ve filtre alışı: cihazlarda %5 iskonto, 30 gün vade; stoğa girer, alış fiyatları güncellenir
  await belge({ docType: "ALIS", customerId: akuamax.id, tarih: gun(-10, 11), vade: gun(20), faturaNo: `AKM${yil}000000418`, note: "Kasım sipariş teslimatı",
    lines: [await satir("ARC-005", 2, 4300, 5), await satir("FLT-SED", 20, 85), await satir("FLT-KRB", 20, 115)] });
  // 2) Saflık'tan yedek parça alışı (Saflık hem müşteri hem tedarikçi: aynı caride satış borcu ve alış alacağı)
  await belge({ docType: "ALIS", customerId: saflik.id, tarih: gun(-7, 15), vade: gun(23), faturaNo: `SYP${yil}000001207`,
    lines: [await satir("MBR-075", 5, 400), await satir("TNK-012", 3, 590)] });
  // 3) Akuamax'a arızalı karbon filtre iadesi: stoktan çıkar, Akuamax'a borcumuz azalır
  await belge({ docType: "ALIS_IADE", customerId: akuamax.id, tarih: gun(-3, 10), faturaNo: `IAD${yil}000000031`, note: "Kaçak yapan 2 karbon filtre iadesi",
    lines: [await satir("FLT-KRB", 2, 115)] });
  // 4) Masraf faturası: kargo ve ambalaj, stoğa dokunmaz
  await belge({ docType: "MASRAF", customerId: kargo.id, tarih: gun(-5, 9), vade: gun(10), faturaNo: `KRG${yil}000045512`, note: "Kasım kargo gönderimleri",
    lines: [{ productId: null, name: "Kargo gönderim bedeli (Kasım)", quantity: 1, unitPrice: 1450, vatRate: 20, discountPct: 0 }, { productId: null, name: "Koli ve ambalaj malzemesi", quantity: 1, unitPrice: 300, vatRate: 20, discountPct: 0 }] });
  // 5) Taslak alış (işlenmedi: stoğa ve cariye yazılmadı, belge no işlenince verilir)
  await belge({ docType: "ALIS", customerId: saflik.id, tarih: gun(-1, 16), faturaNo: `SYP${yil}000001233`, taslak: true, lines: [await satir("MSL-001", 4, 170)] });
  console.log("Alış örnekleri: 2 alış faturası, alış iade, masraf faturası, taslak");
}

main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });

/** Stok maliyeti (Wolvox uyarlaması 5. adım). Demo şemayı db push ile kurduğu için SQL adımı 0013'ün doldurmasını burada yapar:
 *  maliyetsiz alış hareketlerine fatura satırından, maliyetsiz açılış stoğuna ürünün alış fiyatından birim maliyet yazar. Doldurulacak kayıt yoksa bir şey yapmaz. */
async function maliyet() {
  await backfillPurchaseCosts(db);
  const acilis = await db.stockMovement.findMany({ where: { note: "Açılış stoğu", kind: "IN", unitCost: null }, select: { id: true, quantity: true, createdAt: true, product: { select: { purchasePrice: true, purchaseCurrency: true } } } });
  for (const m of acilis) {
    if (m.product.purchasePrice == null || m.product.purchaseCurrency !== "TRY") continue;
    const unitCost = Number(m.product.purchasePrice);
    await db.stockMovement.update({ where: { id: m.id }, data: { unitCost, amount: Math.round(Math.abs(Number(m.quantity)) * unitCost * 100) / 100, date: m.createdAt } });
  }
}

/** Atölye servisi (Wolvox uyarlaması 6. adım): serviste bekleyen, dış serviste, garantili (dış servisten dönmüş) ve teslim edilmiş birer cihaz.
 *  Dış servis carisi "Demo Motor Sargı Atölyesi". Kayıt varsa atlanır. */
async function servis() {
  if ((await db.workOrderExternal.count()) || (await db.workOrder.count({ where: { receivedAt: { not: null } } }))) return;
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const t1 = await db.user.findUnique({ where: { email: "teknisyen@ornek.local" } });
  const ariza = await db.service.findFirst({ where: { name: "Arıza" } }) ?? await db.service.findFirst();
  if (!ariza) { console.log("Servis örnekleri: hizmet yok, atlandı"); return; }
  let atolye = await db.customer.findFirst({ where: { name: "Demo Motor Sargı Atölyesi" } });
  if (!atolye) {
    const sonNo = (await db.customer.aggregate({ _max: { customerNo: true } }))._max.customerNo ?? 0;
    atolye = await db.customer.create({ data: { customerNo: sonNo + 1, name: "Demo Motor Sargı Atölyesi", isCompany: true, companyTitle: "Demo Motor Sargı Atölyesi", isCustomer: false, isSupplier: true, notesText: "Demo: dış servis firması", createdAt: gun(-45) } });
  }
  let siraNo = (await db.workOrder.aggregate({ _max: { orderNo: true } }))._max.orderNo ?? 0;
  type Tanim = { musteri: string; durum: WorkOrderStatus; gelis: number; getiren: string; ariza: string; ek?: string; garanti?: boolean; teslim?: number; kalem?: [string, number][];
    dis?: { gidis: number; evrak: string; donus?: number; donusEvrak?: string; ucret: number; yansit: number; not: string } };
  const tanimlar: Tanim[] = [
    { musteri: "Selin Koç", durum: "CENTER", gelis: -2, getiren: "Müşterinin kendisi", ariza: "Pompa çalışıyor ama su gelmiyor, ses yapıyor", ek: "Adaptör, giriş hortumu" },
    { musteri: "Emre Aydın", durum: "ASSIGNED", gelis: -6, getiren: "Eşi", ariza: "Pompa hiç çalışmıyor", ek: "Adaptör",
      dis: { gidis: -5, evrak: "IRS-0412", ucret: 0, yansit: 0, not: "Pompa motoru sargı kontrolü" } },
    { musteri: "Kaan Polat", durum: "DONE", gelis: -12, getiren: "Müşterinin kendisi", ariza: "Cihaz sürekli çalışıyor, durmuyor", garanti: true,
      dis: { gidis: -11, evrak: "IRS-0398", donus: -7, donusEvrak: "SF-2211", ucret: 750, yansit: 0, not: "Garantide motor değişimi" } },
    { musteri: "Mavi Diş Polikliniği", durum: "DONE", gelis: -10, getiren: "Klinik personeli", ariza: "Basınç düşük, kaçak var", ek: "Kutu, adaptör", teslim: -4, kalem: [["Arıza", 300]],
      dis: { gidis: -9, evrak: "IRS-0401", donus: -6, donusEvrak: "SF-2190", ucret: 900, yansit: 1200, not: "Pompa sargısı yenilendi" } },
  ];
  for (const t of tanimlar) {
    const c = await db.customer.findFirst({ where: { name: t.musteri }, include: { addresses: { where: { isPrimary: true }, take: 1 }, devices: { take: 1 } } });
    if (!c) continue;
    const gelis = gun(t.gelis, 11);
    const doneAt = t.durum === "DONE" ? gun((t.dis?.donus ?? t.gelis) + 1, 15) : null;
    const a = c.addresses[0];
    const wo = await db.workOrder.create({ data: {
      orderNo: ++siraNo, customerId: c.id, addressId: a?.id ?? null, customerDeviceId: c.devices[0]?.id ?? null, serviceId: ariza.id,
      addressSnapshot: a ? { city: a.city, district: a.district, neighborhood: a.neighborhood, street: a.street, buildingNo: a.buildingNo, apartmentNo: a.apartmentNo } as object : undefined,
      technicianId: t.durum === "CENTER" ? null : t1?.id ?? null, createdById: admin.id, status: t.durum, description: `Atölye: ${t.ariza}`, createdAt: gelis, doneAt,
      receivedAt: gelis, receivedById: admin.id, receivedFrom: t.getiren, faultText: t.ariza, accessories: t.ek ?? null, underWarranty: !!t.garanti,
      deliveredAt: t.teslim != null ? gun(t.teslim, 14) : null, deliveredById: t.teslim != null ? admin.id : null, deliveredTo: t.teslim != null ? t.getiren : null,
    } });
    const olay = (description: string, at: Date) => db.workOrderEvent.create({ data: { workOrderId: wo.id, userId: admin.id, type: "Düzenlendi", description, createdAt: at, smsAt: at } });
    await db.workOrderEvent.create({ data: { workOrderId: wo.id, userId: admin.id, type: "Oluşturma", createdAt: gelis, smsAt: gelis } });
    await olay(`Servis kabulü kaydedildi · geliş ${gelis.toLocaleDateString("tr-TR")}${t.garanti ? " · garantili" : ""}`, gelis);
    let toplam = 0;
    for (const [ad, fiyat] of t.kalem ?? []) {
      const s = await db.service.findFirst({ where: { name: ad } });
      await db.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: s?.id ?? null, name: ad, quantity: 1, unitPrice: fiyat, result: doneAt ? "DONE" : null } });
      toplam += fiyat;
    }
    if (t.dis) {
      const x = t.dis;
      const ext = await db.workOrderExternal.create({ data: { workOrderId: wo.id, supplierId: atolye.id, sentAt: gun(x.gidis, 10), sentDocNo: x.evrak, returnedAt: x.donus != null ? gun(x.donus, 14) : null, returnedDocNo: x.donusEvrak ?? null, cost: x.ucret, charge: x.yansit, note: x.not, createdById: admin.id, createdAt: gun(x.gidis, 10) } });
      await olay(`Dış servise gönderildi · ${atolye.name}`, gun(x.gidis, 10));
      if (x.donus != null) await olay(`Dış servisten döndü · ${atolye.name}${x.ucret ? ` · ücret ${x.ucret} TL` : ""}${x.yansit ? ` · müşteriye ${x.yansit} TL` : ""}`, gun(x.donus, 14));
      if (x.yansit > 0) {
        const it = await db.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: null, name: `Dış servis · ${atolye.name}`, quantity: 1, unitPrice: x.yansit, result: doneAt ? "DONE" : null } });
        await db.workOrderExternal.update({ where: { id: ext.id }, data: { itemId: it.id } });
        toplam += x.yansit;
      }
    }
    if (toplam) await db.workOrder.update({ where: { id: wo.id }, data: { totalAmount: toplam } });
    if (doneAt) await db.workOrderEvent.create({ data: { workOrderId: wo.id, userId: t1?.id ?? null, type: "İş yapıldı", createdAt: doneAt, smsAt: doneAt } });
    if (t.teslim != null) await olay(`Müşteriye teslim edildi · teslim alan ${t.getiren}`, gun(t.teslim, 14));
    await syncCari(db, "WorkOrder", wo.id);
  }
}

/** Basit üretim (Wolvox uyarlaması 7. adım): iki reçete (biri hizmet satırlı), iki üretim fişi (biri mamul fireli) ve bir iptal edilmiş üretim.
 *  Mamuller yeni ürünler; malzemeler açılış stoğundaki filtreler. Reçete varsa atlanır. */
async function uretim() {
  if (await db.recipe.count()) return;
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const merkez = await db.warehouse.findFirst({ where: { type: "MERKEZ", isActive: true }, orderBy: { name: "asc" } });
  const kod = async (c: string) => db.product.findFirst({ where: { code: c, deletedAt: null }, select: { id: true } });
  const [sed, krb, mbr, tnk, msl] = await Promise.all(["FLT-SED", "FLT-KRB", "MBR-075", "TNK-012", "MSL-001"].map(kod));
  if (!merkez || !sed || !krb || !mbr || !tnk || !msl) { console.log("Üretim örnekleri: malzeme ürünleri yok, atlandı"); return; }
  const montaj = await db.service.findFirst({ where: { name: "Montaj" } }) ?? await db.service.findFirst();
  const adet = await db.unit.findFirst({ where: { code: "C62" } });
  const kat = await db.category.findFirst({ where: { name: "Filtre ve yedek parça" } });
  const mamul = async (code: string, name: string, salePrice: number) =>
    (await db.product.findFirst({ where: { code } })) ?? db.product.create({ data: { code, name, salePrice, unitId: adet?.id, categoryId: kat?.id, createdAt: gun(-20) } });
  const set3 = await mamul("SET-003", "3'lü yedek filtre seti", 790);
  const kit5 = await mamul("KIT-005", "5 aşamalı arıtma montaj kiti", 2900);

  await db.recipe.create({
    data: {
      productId: set3.id, code: "URT-SET3", name: "3'lü yedek filtre seti", baseQty: 1, otherCosts: 12.5, warehouseId: merkez.id, note: "Ambalaj ve etiket diğer maliyette", createdById: admin.id, createdAt: gun(-20),
      lines: { create: [{ lineNo: 1, productId: sed.id, quantity: 1 }, { lineNo: 2, productId: krb.id, quantity: 2 }] },
    },
  });
  const kitRecete = await db.recipe.create({
    data: {
      productId: kit5.id, code: "URT-KIT5", name: "5 aşamalı arıtma montaj kiti", baseQty: 1, otherCosts: 0, warehouseId: merkez.id, createdById: admin.id, createdAt: gun(-20),
      lines: {
        create: [
          { lineNo: 1, productId: sed.id, quantity: 1 }, { lineNo: 2, productId: krb.id, quantity: 2 }, { lineNo: 3, productId: mbr.id, quantity: 1 },
          { lineNo: 4, productId: tnk.id, quantity: 1 }, { lineNo: 5, productId: msl.id, quantity: 1, scrapQty: 0.05 },
          ...(montaj ? [{ lineNo: 6, serviceId: montaj.id, quantity: 1, unitPrice: 250 }] : []),
        ],
      },
    },
  });
  const setRecete = await db.recipe.findUniqueOrThrow({ where: { code: "URT-SET3" } });

  // Üretim tarihini kayıt anına da yazar (demo geçmişi okunaklı olsun).
  const geriTarih = async (id: string, at: Date) => {
    await db.production.update({ where: { id }, data: { createdAt: at } });
    await db.stockMovement.updateMany({ where: { refType: "Production", refId: id }, data: { createdAt: at } });
  };
  const uret = async (recipeId: string, quantity: number, scrapQty: number, at: Date, note: string | null) => {
    const plan = await planProduction(db, { recipeId, quantity, scrapQty, date: at });
    if (plan.shortCount) { console.log(`Üretim örneği atlandı: ${plan.recipe.code} için malzeme yetmiyor`); return null; }
    const r = await db.$transaction((tx) => postProductionCore(tx, { recipeId, quantity, scrapQty, date: at, note, userId: admin.id }));
    await geriTarih(r.id, at);
    return r;
  };
  await uret(setRecete.id, 10, 1, gun(-6, 11), "1 set ambalajda hasar gördü");
  const iptal = await uret(kitRecete.id, 2, 0, gun(-5, 14), null);
  if (iptal) {
    const iptalAni = gun(-5, 16);
    const once = await db.stockMovement.findMany({ where: { refType: "Production", refId: iptal.id }, select: { id: true } });
    await db.$transaction((tx) => cancelProductionCore(tx, iptal.id, { userId: admin.id, note: "Miktar yanlış girildi" }));
    await db.production.update({ where: { id: iptal.id }, data: { cancelledAt: iptalAni } });
    await db.stockMovement.updateMany({ where: { refType: "Production", refId: iptal.id, id: { notIn: once.map((m) => m.id) } }, data: { createdAt: iptalAni } });
  }
  await uret(kitRecete.id, 3, 0, gun(-4, 15), "Kurulum ekibi için");
}

/** [WOLVOX] Çek / senet örnekleri: müşteri çek ve senetleri (portföyde, takasta, kredide, tahsil edilmiş, ciro edilmiş,
 *  kısmi ödenmiş, karşılıksız çıkıp iade edilmiş), satıcıya verilen kendi çek ve senetlerimiz (biri ödendi), bir çek defteri
 *  ve toplu takas bordrosu. Hepsi uygulamanın kullandığı lib/cheque.ts çekirdeğiyle yazılır; cari ve kasa satırları oradan doğar.
 *  Evrak varsa atlanır. Banka adları ve numaralar uydurmadır. */
async function cekSenet() {
  if (await db.cheque.count()) return;
  await ensureCounters(db);
  const admin = await db.user.findFirstOrThrow({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const kasa = await db.cashbox.findFirst({ where: { type: "CENTER" } });
  const banka = await db.bankAccount.findFirst({ orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  const ted1 = await db.customer.findFirst({ where: { name: "Akuamax Filtre Tedarik Ltd. Şti." } });
  const ted2 = await db.customer.findFirst({ where: { name: "Saflık Yedek Parça" } });
  const mus = await db.customer.findMany({ where: { partnerId: null, isSupplier: false, deletedAt: null }, orderBy: { customerNo: "asc" }, skip: 1, take: 5, select: { id: true, name: true } });
  if (!kasa || !banka || !ted1 || !ted2 || mus.length < 5) { console.log("Çek / senet örnekleri: kasa, banka, tedarikçi ya da müşteri yok, atlandı"); return; }
  const [A, B, C, D, E] = mus;
  const uid = admin.id;

  const giris = async (docType: ChequeDocType, customerId: string, at: Date, items: { serialNo?: string; due: number; amount: number; drawerBank?: string; drawerBranch?: string; placeOfIssue?: string; guarantor?: string; note?: string }[], extra: { bankAccountId?: string; chequeBookId?: string; note?: string } = {}) => {
    const r = await db.$transaction((tx) => enterBordro(tx, { docType, customerId, date: at, note: extra.note ?? null, bankAccountId: extra.bankAccountId ?? null, chequeBookId: extra.chequeBookId ?? null, userId: uid, items: items.map((i) => ({ serialNo: i.serialNo, dueDate: gun(i.due, 0), amount: i.amount, drawerBank: i.drawerBank, drawerBranch: i.drawerBranch, placeOfIssue: i.placeOfIssue, guarantor: i.guarantor, note: i.note })) }));
    await db.chequeBordro.update({ where: { id: r.bordroId }, data: { createdAt: at } });
    await db.cheque.updateMany({ where: { id: { in: r.chequeIds } }, data: { createdAt: at } });
    return r.chequeIds;
  };
  // İşlemin kasa hareketini de işlem tarihine çeker (demo geçmişi okunaklı olsun)
  const islem = async (chequeId: string, kind: MoveInput["kind"], at: Date, o: Partial<MoveInput> = {}) => {
    const mv = await db.$transaction((tx) => moveCheque(tx, { chequeId, kind, date: at, userId: uid, ...o }));
    await db.chequeMovement.update({ where: { id: mv.id }, data: { createdAt: at } });
    if (mv.cashMovementId) await db.cashMovement.update({ where: { id: mv.cashMovementId }, data: { createdAt: at } });
  };

  // 1. Müşteri A'dan üç çek: biri takastan tahsil edildi, biri portföyde, biri Akuamax'a ciro edildi
  const [a1, , a3] = await giris("MUSTERI_CEKI", A.id, gun(-30, 11), [
    { serialNo: "0012451", due: -5, amount: 4000, drawerBank: "Örnek Katılım Bankası", drawerBranch: "Merkez", placeOfIssue: "İstanbul" },
    { serialNo: "0012452", due: 25, amount: 4000, drawerBank: "Örnek Katılım Bankası", drawerBranch: "Merkez", placeOfIssue: "İstanbul" },
    { serialNo: "0012453", due: 55, amount: 4000, drawerBank: "Örnek Katılım Bankası", drawerBranch: "Merkez", placeOfIssue: "İstanbul" },
  ], { note: "Cihaz bedeli, 3 çek" });
  await islem(a1, "TAKAS", gun(-12, 10), { bankAccountId: banka.id });
  await islem(a1, "TAHSIL_BANKA", gun(-4, 15));
  await islem(a3, "CIRO", gun(-8, 14), { customerId: ted1.id, note: "Filtre alımı karşılığı" });

  // 2. Müşteri B'den iki taksit senedi: vadesi geçen birinden kısmi nakit alındı, öteki portföyde
  const [b1] = await giris("MUSTERI_SENEDI", B.id, gun(-40, 10), [
    { serialNo: "S-2026-018", due: -3, amount: 2500, placeOfIssue: "Kocaeli", guarantor: "Demo Kefil" },
    { serialNo: "S-2026-019", due: 27, amount: 2500, placeOfIssue: "Kocaeli", guarantor: "Demo Kefil" },
  ], { note: "Taksitli satış senetleri" });
  await islem(b1, "KISMI", gun(-2, 16), { cashboxId: kasa.id, amount: 1000, note: "Kalanı hafta sonu" });

  // 3. Müşteri C'nin çeki karşılıksız çıktı: takastan döndü, protesto edildi, müşteriye iade edildi (cari yeniden borçlandı)
  const [c1] = await giris("MUSTERI_CEKI", C.id, gun(-35, 12), [{ serialNo: "4478210", due: -8, amount: 7500, drawerBank: "Örnek Ticaret Bankası", drawerBranch: "Sanayi", placeOfIssue: "Bursa" }]);
  await islem(c1, "TAKAS", gun(-15, 10), { bankAccountId: banka.id });
  await islem(c1, "BANKADAN_IADE", gun(-7, 11), { note: "Karşılıksız" });
  await islem(c1, "PROTESTO", gun(-6, 10), { cost: 150 });
  await islem(c1, "MUSTERIYE_IADE", gun(-5, 14), { note: "Karşılıksız çek iade edildi" });

  // 4. Müşteri D'nin çeki banka kredisine (teminata) verildi
  const [d1] = await giris("MUSTERI_CEKI", D.id, gun(-20, 10), [{ serialNo: "7781002", due: 40, amount: 3200, drawerBank: "Örnek Ticaret Bankası", drawerBranch: "Çarşı" }]);
  await islem(d1, "KREDI", gun(-10, 11), { bankAccountId: banka.id });

  // 5. Müşteri A'dan vadesi gelen bir çek kasaya tahsil edildi
  const [a5] = await giris("MUSTERI_CEKI", A.id, gun(-25, 10), [{ serialNo: "0012440", due: -2, amount: 1800, drawerBank: "Örnek Katılım Bankası", drawerBranch: "Merkez" }]);
  await islem(a5, "TAHSIL_KASA", gun(-2, 11), { cashboxId: kasa.id });

  // 6. Müşteri E'nin iki çeki listeden toplu olarak takasa verildi (durum bordrosu)
  const e = await giris("MUSTERI_CEKI", E.id, gun(-18, 10), [
    { serialNo: "3300157", due: 10, amount: 2750, drawerBank: "Örnek Kalkınma Bankası" },
    { serialNo: "3300158", due: 20, amount: 2750, drawerBank: "Örnek Kalkınma Bankası" },
  ]);
  const b = await db.$transaction((tx) => bulkMove(tx, { chequeIds: e, kind: "TAKAS", date: gun(-1, 10), bankAccountId: banka.id, userId: uid, note: "Vadesi yaklaşanlar takasa" }));
  await db.chequeBordro.update({ where: { id: b.id }, data: { createdAt: gun(-1, 10) } });

  // 7. Kendi çeklerimiz: defterden iki yaprak Saflık'a verildi, vadesi gelen bankadan ödendi
  const defter = await db.chequeBook.create({ data: { bankAccountId: banka.id, name: "Vadesiz hesap çek defteri", prefix: "D", digits: 6, startNo: 100, endNo: 124, nextNo: 100, createdAt: gun(-60) } });
  const [k1] = await giris("KENDI_CEKI", ted2.id, gun(-20, 15), [{ due: -1, amount: 3000 }, { due: 29, amount: 3000 }], { chequeBookId: defter.id, note: "Yedek parça borcuna" });
  await islem(k1, "ODENDI_BANKA", gun(-1, 12), { bankAccountId: banka.id });

  // 8. Kendi senedimiz Akuamax'a verildi, ödenmedi
  await giris("KENDI_SENEDI", ted1.id, gun(-10, 16), [{ serialNo: "KS-0001", due: 60, amount: 5000, placeOfIssue: "İstanbul", note: "Cihaz alımı vadeli" }]);

  console.log(`Çek / senet örnekleri: ${await db.cheque.count()} evrak, ${await db.chequeBordro.count()} bordro, 1 çek defteri`);
}

/** Müşteri istek listesi 1. bölüm: yetkili kişi, karta özel vade / iskonto, dövizli tedarikçi, EUR kuru. */
async function cariEk() {
  if (await db.customerContact.count()) { console.log("Cari ekleri zaten var, atlandı"); return; }
  const ted1 = await db.customer.findFirst({ where: { name: "Akuamax Filtre Tedarik Ltd. Şti." } });
  const ted2 = await db.customer.findFirst({ where: { name: "Saflık Yedek Parça" } });
  if (ted1) {
    await db.customer.update({ where: { id: ted1.id }, data: { dueDays: 45 } });
    await db.customerContact.createMany({ data: [
      { customerId: ted1.id, name: "Selin Aydın", title: "Satış sorumlusu", phone: "5550109011", email: "selin@example.com", isPrimary: true },
      { customerId: ted1.id, name: "Kerem Uçar", title: "Muhasebe", phone: "5550109012", email: "muhasebe@example.com" },
    ] });
  }
  if (ted2) await db.customer.update({ where: { id: ted2.id }, data: { dueDays: 30, discountRate: 5 } });
  if (!(await db.currencyRate.count())) {
    await db.currencyRate.createMany({ data: [
      { currency: "EUR", rate: 51.85, buyRate: 51.6, source: "MANUAL", note: "Demo kuru" },
      { currency: "GBP", rate: 60.4, buyRate: 60.1, source: "MANUAL", note: "Demo kuru" },
    ] });
  }
  console.log("Cari ekleri: yetkili kişiler, karta özel vade / iskonto, EUR ve GBP kuru");
}

/**
 * Fiyat listesi örnekleri: tedarikçi alış listeleri (TL ve EUR, biri süresi geçmiş) ve satış listeleri.
 * Her liste adına göre bir kez eklenir; satırlar ürün koduyla bulunur, olmayan ürün atlanır.
 * Kurulu demolarda bir sonraki açılışta eksik liste eklenir, var olan veri değişmez, çift kayıt olmaz.
 */
async function fiyatListeleri() {
  const ted1 = await db.customer.findFirst({ where: { name: "Akuamax Filtre Tedarik Ltd. Şti." }, select: { id: true } });
  const ted2 = await db.customer.findFirst({ where: { name: "Saflık Yedek Parça" }, select: { id: true } });
  const kafe = await db.customer.findFirst({ where: { name: "Örnek Kafe Ltd. Şti." }, select: { id: true } });
  type Satir = [kod: string, fiyat: number, iskonto?: number];
  const listeler: { name: string; currency?: string; pricesIncludeVat?: boolean; supplierId?: string; customerId?: string; startsAt?: Date; endsAt?: Date; isActive?: boolean; note: string; satirlar: Satir[] }[] = [];
  if (ted1) {
    listeler.push({
      name: "Akuamax güncel alış listesi", supplierId: ted1.id, startsAt: gun(-60, 0), endsAt: gun(300, 23),
      note: "Demo örnek: alış faturası ve siparişte birim fiyat buradan gelir",
      satirlar: [["ARC-005", 3950], ["ARC-PMP", 5950], ["FLT-001", 195], ["FLT-SED", 82], ["FLT-KRB", 112], ["MBR-075", 385], ["TNK-012", 575], ["MSL-001", 172]],
    }, {
      name: "Akuamax önceki dönem alış listesi", supplierId: ted1.id, startsAt: gun(-425, 0), endsAt: gun(-61, 23),
      note: "Demo örnek: süresi geçmiş liste, fiyatlara karışmaz",
      satirlar: [["ARC-005", 3600], ["ARC-PMP", 5400], ["FLT-SED", 74], ["FLT-KRB", 98], ["MBR-075", 340], ["TNK-012", 520]],
    });
  }
  if (ted2) {
    listeler.push({
      name: "Saflık yedek parça EUR listesi", currency: "EUR", supplierId: ted2.id, startsAt: gun(-30, 0),
      note: "Demo örnek: euro fiyatlar güncel kurla TL'ye çevrilir",
      satirlar: [["MBR-075", 7.4], ["TNK-012", 11.2, 5], ["FLT-SED", 1.55], ["FLT-KRB", 2.1], ["MSL-001", 3.3, 5], ["FLT-001", 3.6]],
    });
  }
  if (kafe) {
    listeler.push({
      name: "Örnek Kafe kurumsal fiyatları", customerId: kafe.id, startsAt: gun(-30, 0), pricesIncludeVat: true,
      note: "Demo örnek: yalnız bu müşteriye satışta kullanılır, fiyatlar ürün kartı gibi KDV dahil",
      satirlar: [["ARC-005", 8100, 5], ["ARC-PMP", 10900, 5], ["SET-003", 750], ["MBR-075", 900], ["KIT-005", 2750]],
    });
  }
  listeler.push({
    name: "Bayi fiyat listesi (EUR)", currency: "EUR",
    note: "Demo örnek: müşteri kartından bağlanabilir, euro fiyatlar KDV hariç",
    satirlar: [["ARC-005", 120, 10], ["ARC-PMP", 165, 10], ["SET-003", 11], ["FLT-SED", 3.6], ["FLT-KRB", 4.6], ["MBR-075", 13.5], ["TNK-012", 17]],
  });

  const urunler = new Map((await db.product.findMany({ where: { code: { in: [...new Set(listeler.flatMap((l) => l.satirlar.map((x) => x[0])))] } }, select: { id: true, code: true } })).map((u) => [u.code!, u.id]));
  let eklenen = 0;
  for (const l of listeler) {
    if (await db.priceList.findFirst({ where: { name: l.name }, select: { id: true } })) continue;
    const lines = l.satirlar.filter(([kod]) => urunler.has(kod)).map(([kod, price, discountPct]) => ({ productId: urunler.get(kod)!, price, discountPct: discountPct ?? 0 }));
    if (!lines.length) continue;
    await db.priceList.create({ data: {
      name: l.name, currency: l.currency ?? "TRY", pricesIncludeVat: l.pricesIncludeVat ?? false, supplierId: l.supplierId ?? null, customerId: l.customerId ?? null,
      startsAt: l.startsAt ?? null, endsAt: l.endsAt ?? null, isActive: l.isActive ?? true, note: l.note, lines: { create: lines },
    } });
    eklenen++;
  }
  console.log(eklenen ? `Fiyat listesi örnekleri: ${eklenen} liste eklendi` : "Fiyat listesi örnekleri zaten var, atlandı");
}

/**
 * Satış faturası örnekleri: tahsilat ve vade durumları farklı, stoklu ürün satırlı kesilmiş faturalar.
 * Hepsi uygulamadaki deneme kesimi gibidir (TST numarası, e-Arşiv, test ortamı, entegratöre gitmez, resmi değil).
 * Uygulamanın "Faturayı kes" adımıyla aynı izi bırakır: belge no satış sayacından, ürün satırları merkez depodan stok
 * çıkışı (Invoice hareketi), cariye borç (syncCari); tahsilatlar cari tahsilat gibi kasa / banka hareketiyle yazılır.
 *   1. Örnek Kafe: kurumsal fiyat listesinden, havaleyle tamamı tahsil edildi
 *   2. Burak Çelik: kısmen nakit tahsil edildi, kalanının vadesi gelmedi
 *   3. Emre Aydın: hiç tahsil edilmedi, vadesi geçti
 *   4. Deniz Öztürk: yeni kesildi, vadesi gelmedi
 *   5. Saflık Yedek Parça: bayi EUR listesinden euro fatura, vadesi gelmedi
 *   6. Kaan Polat: 3 taksitli, ilk taksit tahsil edildi (vadesi geçti), diğerleri ileride
 * Bir kez eklenir (Ayarlar anahtarı); var olan kayıtlara dokunmaz, ikinci açılışta çift kayıt yapmaz.
 */
async function satisFaturalari() {
  const KEY = "demo.satisFaturaOrnekleri";
  if (await db.setting.findUnique({ where: { key: KEY } })) { console.log("Satış faturası örnekleri zaten var, atlandı"); return; }
  const admin = await db.user.findFirst({ where: { role: { code: "SUPERADMIN" } }, orderBy: { createdAt: "asc" } });
  const depo = await db.warehouse.findFirst({ where: { type: "MERKEZ", isActive: true }, orderBy: { name: "asc" } });
  const kasa = await db.cashbox.findFirst({ where: { type: "CENTER" } });
  const banka = await db.bankAccount.findFirst({ where: { currency: "TRY" }, orderBy: { name: "asc" } });
  if (!admin || !depo || !kasa) { console.log("Satış faturası örnekleri: yönetici, merkez depo ya da kasa yok, atlandı"); return; }
  const urun = new Map((await db.product.findMany({ where: { deletedAt: null } })).map((p) => [p.code, p]));
  const musteri = async (ad: string) => db.customer.findFirst({ where: { name: ad, deletedAt: null } });
  const liste = async (ad: string) => {
    const pl = await db.priceList.findFirst({ where: { name: ad }, include: { lines: { include: { product: { select: { code: true } } } } } });
    return { incVat: !!pl?.pricesIncludeVat, fiyat: new Map((pl?.lines ?? []).map((l) => [l.product.code ?? "", { price: Number(l.price), disc: Number(l.discountPct) }])) };
  };
  const r4 = (x: number) => Math.round(x * 10000) / 10000;
  type L = { productId: string | null; name: string; quantity: number; unitPrice: number; vatRate: number; discountPct: number };
  /** Ürün satırı: fiyat verilen listeden (KDV dahilse KDV hariç çevrilir), yoksa kartın satış fiyatından (KDV dahil). */
  const satir = (code: string, qty: number, l?: { incVat: boolean; fiyat: Map<string, { price: number; disc: number }> }): L | null => {
    const p = urun.get(code);
    if (!p) return null;
    const kdv = p.vatRate ?? 20, f = l?.fiyat.get(code);
    const price = f ? (l!.incVat ? f.price / (1 + kdv / 100) : f.price) : Number(p.salePrice) / (1 + kdv / 100);
    return { productId: p.id, name: p.name, quantity: qty, unitPrice: r4(price), vatRate: kdv, discountPct: f?.disc ?? 0 };
  };
  const yil = new Date().getFullYear();
  const son = await db.invoice.findFirst({ where: { environment: "TEST", invoiceNo: { startsWith: `TST${yil}` } }, orderBy: { invoiceNo: "desc" }, select: { invoiceNo: true } });
  let tst = Number(son?.invoiceNo?.slice(7)) || 0;

  type Kes = { musteri: string; satirlar: (L | null)[]; tarih: Date; vade: Date; not: string; doviz?: { currency: string; fxRate: number }; taksit?: number };
  const kes = async (o: Kes) => {
    const c = await musteri(o.musteri);
    const lines = o.satirlar.filter((x): x is L => !!x);
    if (!c || !lines.length) return null;
    const adres = await db.customerAddress.findFirst({ where: { customerId: c.id, isPrimary: true } });
    const t = invCalc(lines);
    const { rows: _rows, ...totals } = t;
    const tl = Math.round(t.total * (o.doviz?.fxRate ?? 1) * 100) / 100;
    const f = await db.$transaction(async (tx) => {
      const docNo = await takeDocNo(tx, "SATIS_FATURASI");
      const invoiceNo = `TST${yil}${String(++tst).padStart(9, "0")}`;
      const inv = await tx.invoice.create({
        data: {
          direction: "GIDEN", type: "SATIS", status: "SENT", kind: "EARSIV", environment: "TEST", einvProvider: "SIMULASYON", uuid: randomUUID(),
          invoiceNo, docNo, issuedAt: o.tarih, createdAt: o.tarih, dueDate: o.vade, installmentCount: o.taksit ?? 1, installmentMonths: 1, note: o.not,
          customerId: c.id, buyerName: c.name, buyerTaxNo: c.taxNumber ?? c.nationalId ?? null, buyerTaxOffice: c.taxOffice,
          buyerAddress: adres ? [adres.neighborhood, adres.street, adres.district, adres.city].filter(Boolean).join(", ") || "Adres yok" : "Adres yok",
          warehouseId: depo.id, currency: o.doviz?.currency ?? "TRY", fxRate: o.doviz?.fxRate ?? null,
          lines, totals, createdById: admin.id,
        },
      });
      await writeInvoiceLines(tx, inv.id, lines);
      await syncCari(tx, "Invoice", inv.id);
      return inv;
    });
    // Faturayı kes adımındaki gibi ürün satırları merkez depodan düşer
    for (const l of lines) if (l.productId) await stok(l.productId, depo.id, -l.quantity, "OUT", o.tarih, { refType: "Invoice", refId: f.id, note: `Fatura ${f.invoiceNo} · ${l.name}`, userId: admin.id });
    return { f, c, tl };
  };
  /** Faturaya bağlı cari tahsilat: kasa / banka girişi ve carinin alacak satırı (Cari > Tahsilat ile aynı). */
  const tahsil = async (x: { f: { invoiceNo: string | null }; c: { id: string; name: string } }, tutar: number, tarih: Date, yol: "CASH" | "TRANSFER", aciklama: string) => {
    const hedef = yol === "TRANSFER" && banka ? { bankAccountId: banka.id } : { cashboxId: kasa.id };
    const note = `Fatura ${x.f.invoiceNo} · ${aciklama}`;
    const cm = await db.cashMovement.create({ data: { ...hedef, amount: tutar, method: "cashboxId" in hedef ? "CASH" : "TRANSFER", kind: "TAHSILAT", refType: "AccountMovement", note: `Cari tahsilat · ${x.c.name} · ${note}`, userId: admin.id, createdAt: tarih, customerId: x.c.id } });
    const m = await db.accountMovement.create({ data: { customerId: x.c.id, date: tarih, debit: 0, credit: tutar, kind: "CARI_TAHSILAT", auto: false, docNo: await cariDocNo(db, null), note, cashMovementId: cm.id, userId: admin.id, createdAt: tarih } });
    await db.cashMovement.update({ where: { id: cm.id }, data: { refId: m.id } });
  };

  let n = 0;
  const kafe = await liste("Örnek Kafe kurumsal fiyatları");
  const a = await kes({ musteri: "Örnek Kafe Ltd. Şti.", tarih: gun(-26, 11), vade: gun(-11), not: "Şube mutfakları için arıtma cihazı (kurumsal fiyat listesi)",
    satirlar: [satir("ARC-PMP", 2, kafe), satir("KIT-005", 1, kafe), satir("SET-003", 2, kafe)] });
  if (a) { n++; await tahsil(a, a.tl, gun(-13, 15), "TRANSFER", "havale ile tamamı"); }
  const b = await kes({ musteri: "Burak Çelik", tarih: gun(-6, 14), vade: gun(24), not: "Ev tipi arıtma ve montaj",
    satirlar: [satir("ARC-005", 1), satir("TNK-012", 1)] });
  if (b) { n++; await tahsil(b, 5000, gun(-6, 15), "CASH", "peşinat, kalanı vadede"); }
  const c = await kes({ musteri: "Emre Aydın", tarih: gun(-45, 10), vade: gun(-15), not: "Yıllık filtre ve membran değişimi",
    satirlar: [satir("MBR-075", 1), satir("SET-003", 1), satir("FLT-SED", 2)] });
  if (c) n++;
  const d = await kes({ musteri: "Deniz Öztürk", tarih: gun(-2, 16), vade: gun(28), not: "Yedek filtre siparişi",
    satirlar: [satir("FLT-SED", 3), satir("FLT-KRB", 2), satir("MBR-075", 1)] });
  if (d) n++;
  const kur = await db.currencyRate.findFirst({ where: { currency: "EUR" }, orderBy: { createdAt: "desc" } });
  if (kur) {
    const bayi = await liste("Bayi fiyat listesi (EUR)");
    const e = await kes({ musteri: "Saflık Yedek Parça", tarih: gun(-9, 10), vade: gun(21), not: "Bayi siparişi (bayi fiyat listesi, euro)", doviz: { currency: "EUR", fxRate: Number(kur.rate) },
      satirlar: [satir("ARC-005", 3, bayi), satir("MBR-075", 6, bayi), satir("FLT-KRB", 10, bayi)] });
    if (e) n++;
  }
  const f = await kes({ musteri: "Kaan Polat", tarih: gun(-36, 12), vade: gun(-6), taksit: 3, not: "Pompalı arıtma, 3 taksit",
    satirlar: [satir("ARC-PMP", 1), satir("FLT-SED", 1)] });
  if (f) { n++; await tahsil(f, Math.floor((f.tl / 3) * 100) / 100, gun(-7, 11), "CASH", "1. taksit"); } // ilk taksit tutarı lib/duePlan.ts splitDue gibi aşağı yuvarlanır
  await db.setting.create({ data: { key: KEY, value: new Date().toISOString() } });
  console.log(`Satış faturası örnekleri: ${n} fatura (tahsil edilmiş, kısmen tahsil, vadesi geçmiş, vadesi gelmemiş, euro, taksitli)`);
}
