// Cari hesap çekirdeği. "server-only" yok: prisma/demo-veri.ts (tsx) de kullanır.
//
// Wolvox'taki gibi (CARIHR) bakiye hiçbir yerde saklanmaz; AccountMovement satırlarının toplamıdır (borç − alacak).
// Belgeden gelen satırlar (auto=true) belge değiştikçe syncCari ile silinip belgenin o anki halinden yeniden yazılır;
// Wolvox'ta fatura kaydedilince ENTEGRASYON bağlı CARIHR satırlarının yeniden yazılmasının karşılığı budur.
// Elle girilen satırlara (auto=false: açılış, dekont, cari tahsilat / ödeme) dokunulmaz.
import type { Prisma, PrismaClient } from "@prisma/client";
import { tl } from "./format";
import { chequeCariRows } from "./cheque";
import { isLinkedSource } from "./linked-source";
import { splitDue } from "./duePlan";

type Tx = Prisma.TransactionClient | PrismaClient;
export type CariRef = "WorkOrder" | "Sale" | "RentalContract" | "Project" | "Invoice" | "Cheque" | "MaintenanceContract";

const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const r2 = (x: number) => Math.round(x * 100) / 100;

export const CARI_KIND: Record<string, string> = {
  ACILIS: "Açılış bakiyesi",
  BORC_DEKONTU: "Borç dekontu",
  ALACAK_DEKONTU: "Alacak dekontu",
  CARI_TAHSILAT: "Tahsilat",
  CARI_ODEME: "Ödeme",
  VIRMAN: "Virman",
  KUR_FARKI: "Kur farkı dekontu",
  IS_EMRI: "Servis",
  IS_EMRI_TAHSILAT: "Servis tahsilatı",
  SATIS: "Satış",
  SATIS_TAHSILAT: "Satış tahsilatı",
  TAHSILAT_IADE: "Tahsilat iadesi",
  FATURA_INDIRIM: "Fatura iskontosu / tevkifat",
  KIRALAMA_TAKSIT: "Kiralama taksiti",
  KIRALAMA_TAHSILAT: "Kiralama tahsilatı",
  PROJE: "Proje kalemi",
  PROJE_TAHSILAT: "Proje tahsilatı",
  SATIS_FATURASI: "Satış faturası",
  SATIS_IADE: "Satış iade faturası",
  ALIS_FATURASI: "Alış faturası",
  ALIS_IADE: "Alış iade faturası",
  MASRAF_FATURASI: "Masraf faturası",
  DIS_SERVIS: "Dış servis",
  // [WOLVOX] çek / senet (CARIHR ISLEM_TURU 7 / 8, ENTEGRASYON 'CEKSEN'); lib/cheque.ts
  MUSTERI_CEKI: "Müşteri çeki",
  MUSTERI_SENEDI: "Müşteri senedi",
  KENDI_CEKI: "Kendi çekimiz",
  KENDI_SENEDI: "Kendi senedimiz",
  CEK_CIRO: "Çek / senet cirosu",
  TEMINAT_TAHSIL: "Teminat evrakından tahsilat",
  TEMINAT_ODEME: "Teminat evrakından ödeme",
  CEK_CIRO_IADE: "Cirodan iade",
  CEK_IADE: "Çek / senet iadesi",
  CEK_IADE_ALINDI: "Çek / senet iade alındı",
  PROTESTO_MASRAFI: "Protesto masrafı",
  BAKIM_SOZLESME: "Bakım sözleşmesi",
};

/** Elle girilebilen hareket türleri ve yönü (borç = müşteri bize borçlanır). */
export const MANUAL_KINDS = ["ACILIS", "BORC_DEKONTU", "ALACAK_DEKONTU", "CARI_TAHSILAT", "CARI_ODEME"] as const;

type Row = { customerId: string; date: Date; dueDate?: Date | null; debit?: number; credit?: number; kind: string; sourceId?: string | null; docNo?: string | null; note?: string | null; currency?: string; fxRate?: number | null };

const PAID = { reversedAt: null, method: { not: "OPEN" as const } };

/** Belgenin bugünkü halinden cari satırlarını üretir (yazmaz). */
async function derive(tx: Tx, refType: CariRef, refId: string): Promise<Row[]> {
  const rows: Row[] = [];
  if (refType === "WorkOrder") {
    const w = await tx.workOrder.findUnique({ where: { id: refId }, select: { customerId: true, orderNo: true, status: true, totalAmount: true, doneAt: true, completedAt: true, createdAt: true } });
    if (!w) return rows;
    const docNo = `Servis #${w.orderNo}`;
    // Borç, iş yapıldığında doğar (alacaklar listesiyle aynı kural: Yapıldı / Tamamlandı)
    if ((w.status === "DONE" || w.status === "COMPLETED") && num(w.totalAmount) > 0)
      rows.push({ customerId: w.customerId, date: w.doneAt ?? w.completedAt ?? w.createdAt, debit: num(w.totalAmount), kind: "IS_EMRI", docNo });
    for (const p of await tx.payment.findMany({ where: { workOrderId: refId, ...PAID }, select: { id: true, amount: true, createdAt: true, note: true, collectedByPartner: true } }))
      rows.push(num(p.amount) < 0
        ? { customerId: w.customerId, date: p.createdAt, debit: -num(p.amount), kind: "TAHSILAT_IADE", sourceId: p.id, docNo, note: p.note }
        : { customerId: w.customerId, date: p.createdAt, credit: num(p.amount), kind: "IS_EMRI_TAHSILAT", sourceId: p.id, docNo, note: p.collectedByPartner ? "Partner tahsil etti" : p.note });
    // [WOLVOX] Dış servis (SERVIS_DISSRV): dış servisin ücreti tedarikçiyi alacaklandırır; iş iptal olsa da yapılan iş borç olarak kalır.
    for (const x of await tx.workOrderExternal.findMany({ where: { workOrderId: refId }, select: { id: true, supplierId: true, cost: true, sentAt: true, returnedAt: true, sentDocNo: true, returnedDocNo: true, note: true } }))
      if (num(x.cost) > 0) rows.push({ customerId: x.supplierId, date: x.returnedAt ?? x.sentAt, credit: num(x.cost), kind: "DIS_SERVIS", sourceId: x.id, docNo, note: [x.returnedDocNo ? `Dönüş evrakı ${x.returnedDocNo}` : x.sentDocNo ? `Gidiş evrakı ${x.sentDocNo}` : null, x.note].filter(Boolean).join(" · ") || null });
  } else if (refType === "Sale") {
    const s = await tx.sale.findUnique({ where: { id: refId }, select: { customerId: true, saleNo: true, total: true, cancelledAt: true, createdAt: true } });
    if (!s?.customerId) return rows; // perakende satış cariye yazılmaz
    const docNo = `Satış #${s.saleNo}`;
    if (!s.cancelledAt && num(s.total) > 0) rows.push({ customerId: s.customerId, date: s.createdAt, debit: num(s.total), kind: "SATIS", docNo });
    for (const p of await tx.payment.findMany({ where: { saleId: refId, ...PAID }, select: { id: true, amount: true, createdAt: true, note: true } }))
      rows.push(num(p.amount) < 0
        ? { customerId: s.customerId, date: p.createdAt, debit: -num(p.amount), kind: "TAHSILAT_IADE", sourceId: p.id, docNo, note: p.note }
        : { customerId: s.customerId, date: p.createdAt, credit: num(p.amount), kind: "SATIS_TAHSILAT", sourceId: p.id, docNo, note: p.note });
  } else if (refType === "RentalContract") {
    const c = await tx.rentalContract.findUnique({ where: { id: refId }, select: { customerId: true, contractNo: true, status: true, installments: { select: { id: true, dueDate: true, amount: true } }, payments: { where: { reversedAt: null }, select: { id: true, amount: true, paidAt: true } } } });
    if (!c) return rows;
    const docNo = c.contractNo ? `Kiralama #${c.contractNo}` : "Kiralama";
    // Her taksit vadesi gelince borç olur (Wolvox'ta taksitli belgenin vade tarihli cari satırları gibi)
    if (c.status !== "CANCELLED") for (const i of c.installments) if (num(i.amount) > 0) rows.push({ customerId: c.customerId, date: i.dueDate, dueDate: i.dueDate, debit: num(i.amount), kind: "KIRALAMA_TAKSIT", sourceId: i.id, docNo });
    for (const p of c.payments) rows.push({ customerId: c.customerId, date: p.paidAt, credit: num(p.amount), kind: "KIRALAMA_TAHSILAT", sourceId: p.id, docNo });
  } else if (refType === "Project") {
    const p = await tx.project.findUnique({ where: { id: refId }, select: { customerId: true, name: true, code: true, status: true, items: { select: { id: true, kind: true, title: true, quantity: true, unitPrice: true, date: true } }, collections: { select: { id: true, amount: true, date: true, note: true } } } });
    if (!p) return rows;
    const docNo = `Proje ${p.code ?? p.name}`;
    if (p.status !== "IPTAL")
      for (const i of p.items) {
        if (i.kind !== "PRODUCT_SALE" && i.kind !== "LABOR") continue; // yalnız gelir kalemleri müşteriyi borçlandırır
        const amt = r2(num(i.quantity) * num(i.unitPrice));
        if (amt > 0) rows.push({ customerId: p.customerId, date: i.date, debit: amt, kind: "PROJE", sourceId: i.id, docNo, note: i.title });
      }
    for (const c of p.collections) rows.push({ customerId: p.customerId, date: c.date, credit: num(c.amount), kind: "PROJE_TAHSILAT", sourceId: c.id, docNo, note: c.note });
  } else if (refType === "Invoice") {
    // Wolvox: satış faturası cariye borç, satış iade alacak yazar (CARIHRK_ISLE). Kesilmiş (SENT) faturada geçerlidir; iptalde silinir.
    // Servis ve mağaza satışından gelen satırların borcu kendi belgelerinden zaten yazıldığı için faturada tekrar yazılmaz;
    // faturaya elle eklenen satırlar borçlandırır. İade faturası (iade edilen malın bedeli) tamamıyla alacak yazar.
    // Alış belgeleri (docType): alış ve masraf faturası tedarikçiyi alacaklandırır, alış iade borçlandırır; tutarın tamamı yazılır.
    // Tevkifatlı faturada cariye ödenecek tutar (KDV dahil − tevkifat) yazılır; dövizli faturada döviz tutarı ve kur da satıra geçer.
    const f = await tx.invoice.findUnique({ where: { id: refId }, select: { customerId: true, direction: true, type: true, status: true, docType: true, docNo: true, invoiceNo: true, supplierInvoiceNo: true, issuedAt: true, createdAt: true, dueDate: true, installmentCount: true, installmentMonths: true, note: true, currency: true, fxRate: true, items: { select: { gross: true, source: true, withholdingAmount: true, discountShare: true, vatRate: true } } } });
    if (!f?.customerId || f.status !== "SENT") return rows;
    const date = f.issuedAt ?? f.createdAt;
    const fx = f.currency !== "TRY" ? { currency: f.currency, fxRate: num(f.fxRate) || null } : {};
    const pay = (l: { gross: unknown; withholdingAmount: unknown }) => num(l.gross) - num(l.withholdingAmount);
    // [MÜŞTERİ 6b.13] taksitli vadede her taksit ayrı vadeyle yazılır
    const push = (r: Row, amt: number, side: "debit" | "credit") => {
      for (const p of splitDue(amt, f.dueDate, f.installmentCount, f.installmentMonths)) {
        if (p.amount <= 0) continue;
        rows.push({ ...r, dueDate: p.dueDate, [side]: p.amount, note: p.count > 1 ? [`Taksit ${p.no}/${p.count}`, r.note].filter(Boolean).join(" · ") : r.note });
      }
    };
    if (f.docType) {
      const amt = r2(f.items.reduce((a, l) => a + pay(l), 0));
      const kind = f.docType === "ALIS_IADE" ? "ALIS_IADE" : f.docType === "MASRAF" ? "MASRAF_FATURASI" : "ALIS_FATURASI";
      const note = [f.supplierInvoiceNo ? `Fatura no ${f.supplierInvoiceNo}` : null, f.note].filter(Boolean).join(" · ") || null;
      if (amt > 0) push({ customerId: f.customerId, date, kind, docNo: f.docNo ?? "Alış", note, ...fx }, amt, kind === "ALIS_IADE" ? "debit" : "credit");
      return rows;
    }
    if (f.direction !== "GIDEN") return rows;
    const docNo = f.docNo ?? f.invoiceNo ?? "Fatura";
    if (f.type === "IADE") {
      const amt = r2(f.items.reduce((a, l) => a + pay(l), 0));
      if (amt > 0) push({ customerId: f.customerId, date, kind: "SATIS_IADE", docNo, note: f.note, ...fx }, amt, "credit");
    } else {
      // proje kalemi ve hakedişin borcu projeden yazıldı. Ancak gelir kalemi olmayan (yalnız hakedişle yürüyen) projede
      // borç hiçbir yerde doğmaz; o projenin hakediş faturası cariyi borçlandırır.
      const hk = f.items.map((l) => l.source).filter((x): x is string => !!x?.startsWith("HK:")).map((x) => x.slice(3));
      const ownHk = new Set<string>();
      if (hk.length) {
        const bills = await tx.projectProgressBill.findMany({ where: { id: { in: hk } }, select: { id: true, projectId: true } });
        for (const b of bills) {
          const income = await tx.projectItem.count({ where: { projectId: b.projectId, kind: { in: ["PRODUCT_SALE", "LABOR"] }, unitPrice: { gt: 0 } } });
          if (!income) ownHk.add(`HK:${b.id}`);
        }
      }
      const linked = (l: { source: string | null }) => isLinkedSource(l.source) && !ownHk.has(l.source ?? "");
      const own = f.items.filter((l) => !linked(l));
      const amt = r2(own.reduce((a, l) => a + pay(l), 0));
      if (amt > 0) push({ customerId: f.customerId, date, kind: "SATIS_FATURASI", docNo, note: f.note, ...fx }, amt, "debit");
      // Servis / satış satırlarının borcu kendi belgesinden tam yazıldı; faturadaki genel iskonto payı ve tevkifat burada düşülür.
      const off = r2(f.items.filter(linked).reduce((a, l) => a + num(l.discountShare) * (1 + l.vatRate / 100) + num(l.withholdingAmount), 0));
      if (off > 0.004) rows.push({ customerId: f.customerId, date, credit: off, kind: "FATURA_INDIRIM", docNo, note: "Faturadaki iskonto ve tevkifat (servis / satış / proje satırları)" });
    }
  } else if (refType === "Cheque") {
    rows.push(...(await chequeCariRows(tx, refId)));
  } else if (refType === "MaintenanceContract") {
    // [MÜŞTERİ 10b.23] Bakım sözleşmesi bedeli başlangıç tarihinde müşteriyi borçlandırır (Wolvox SERVIS_SOZLESME TUTARI); iptalde silinir.
    const k = await tx.maintenanceContract.findUnique({ where: { id: refId }, select: { customerId: true, contractNo: true, status: true, amount: true, startDate: true, title: true } });
    if (k && k.status !== "IPTAL" && num(k.amount) > 0) rows.push({ customerId: k.customerId, date: k.startDate, debit: num(k.amount), kind: "BAKIM_SOZLESME", docNo: `Sözleşme ${k.contractNo}`, note: k.title });
  }
  return rows;
}

/** Bir belgenin cari satırlarını yeniden yazar. Belge silindiyse satırları da silinir. */
export async function syncCari(tx: Tx, refType: CariRef, refId: string | null | undefined) {
  if (!refId) return;
  const rows = await derive(tx, refType, refId);
  await tx.accountMovement.deleteMany({ where: { auto: true, refType, refId } });
  if (rows.length)
    await tx.accountMovement.createMany({
      data: rows.map((r) => ({ customerId: r.customerId, date: r.date, dueDate: r.dueDate ?? null, debit: r2(r.debit ?? 0), credit: r2(r.credit ?? 0), kind: r.kind, auto: true, refType, refId, sourceId: r.sourceId ?? null, docNo: r.docNo ?? null, note: r.note ?? null,
        ...(r.currency && r.currency !== "TRY" && r.fxRate ? { currency: r.currency, fxRate: r.fxRate, fxDebit: r2((r.debit ?? 0) / r.fxRate), fxCredit: r2((r.credit ?? 0) / r.fxRate) } : {}) })),
    });
}

/** Silinecek belgelerin cari satırlarını kaldırır (toplu silme). */
export async function dropCari(tx: Tx, refType: CariRef, refIds: string[]) {
  if (refIds.length) await tx.accountMovement.deleteMany({ where: { auto: true, refType, refId: { in: refIds } } });
}

/** Bir müşterinin bütün belgelerinden cari satırlarını yeniden yazar. */
export async function syncCustomerCari(tx: Tx, customerId: string) {
  const [w, s, r, p, inv, stale, chq, mc] = await Promise.all([
    tx.workOrder.findMany({ where: { customerId }, select: { id: true } }),
    tx.sale.findMany({ where: { customerId }, select: { id: true } }),
    tx.rentalContract.findMany({ where: { customerId }, select: { id: true } }),
    tx.project.findMany({ where: { customerId }, select: { id: true } }),
    tx.invoice.findMany({ where: { customerId, OR: [{ direction: "GIDEN" }, { docType: { not: null } }] }, select: { id: true } }),
    tx.accountMovement.findMany({ where: { customerId, auto: true }, select: { refType: true, refId: true }, distinct: ["refType", "refId"] }),
    tx.cheque.findMany({ where: { OR: [{ customerId }, { movements: { some: { customerId } } }] }, select: { id: true } }),
    tx.maintenanceContract.findMany({ where: { customerId }, select: { id: true } }),
  ]);
  // dış servis olarak iş gönderilen tedarikçi: o işlerin satırları da bu cariye yazılır
  for (const x of await tx.workOrderExternal.findMany({ where: { supplierId: customerId }, select: { workOrderId: true }, distinct: ["workOrderId"] })) w.push({ id: x.workOrderId });
  const refs = new Map<string, [CariRef, string]>();
  for (const x of w) refs.set("WorkOrder:" + x.id, ["WorkOrder", x.id]);
  for (const x of s) refs.set("Sale:" + x.id, ["Sale", x.id]);
  for (const x of r) refs.set("RentalContract:" + x.id, ["RentalContract", x.id]);
  for (const x of p) refs.set("Project:" + x.id, ["Project", x.id]);
  for (const x of inv) refs.set("Invoice:" + x.id, ["Invoice", x.id]);
  for (const x of chq) refs.set("Cheque:" + x.id, ["Cheque", x.id]);
  for (const x of mc) refs.set("MaintenanceContract:" + x.id, ["MaintenanceContract", x.id]);
  // başka müşteriye taşınmış ya da silinmiş belgelerin eski satırları da düzelsin
  for (const x of stale) if (x.refType && x.refId) refs.set(`${x.refType}:${x.refId}`, [x.refType as CariRef, x.refId]);
  for (const [t, id] of refs.values()) await syncCari(tx, t, id);
  return refs.size;
}

/** Bütün belgelerden cari satırlarını baştan yazar (ilk kurulum, demo, "Yeniden hesapla"). Belge sayısını döner. */
export async function rebuildAllCari(db: PrismaClient) {
  const [w, s, r, p, f, cq, mc] = await Promise.all([
    db.workOrder.findMany({ select: { id: true } }),
    db.sale.findMany({ where: { customerId: { not: null } }, select: { id: true } }),
    db.rentalContract.findMany({ select: { id: true } }),
    db.project.findMany({ select: { id: true } }),
    db.invoice.findMany({ where: { status: "SENT", customerId: { not: null }, OR: [{ direction: "GIDEN" }, { docType: { not: null } }] }, select: { id: true } }),
    db.cheque.findMany({ select: { id: true } }),
    db.maintenanceContract.findMany({ select: { id: true } }),
  ]);
  await db.accountMovement.deleteMany({ where: { auto: true } });
  const refs: [CariRef, string][] = [...w.map((x) => ["WorkOrder", x.id] as [CariRef, string]), ...s.map((x) => ["Sale", x.id] as [CariRef, string]), ...r.map((x) => ["RentalContract", x.id] as [CariRef, string]), ...p.map((x) => ["Project", x.id] as [CariRef, string]), ...f.map((x) => ["Invoice", x.id] as [CariRef, string]), ...cq.map((x) => ["Cheque", x.id] as [CariRef, string]), ...mc.map((x) => ["MaintenanceContract", x.id] as [CariRef, string])];
  for (let i = 0; i < refs.length; i += 50) await db.$transaction(async (tx) => { for (const [t, id] of refs.slice(i, i + 50)) await syncCari(tx, t, id); });
  return refs.length;
}

/** Kayıtlı satırları belgelerden türetilenle karşılaştırır; tutmayan belge sayısını döner. */
export async function checkCari(db: PrismaClient, limit = 2000) {
  const docs: [CariRef, string][] = [];
  for (const x of await db.workOrder.findMany({ select: { id: true }, orderBy: { createdAt: "desc" }, take: limit })) docs.push(["WorkOrder", x.id]);
  for (const x of await db.sale.findMany({ where: { customerId: { not: null } }, select: { id: true }, orderBy: { createdAt: "desc" }, take: limit })) docs.push(["Sale", x.id]);
  for (const x of await db.rentalContract.findMany({ select: { id: true } })) docs.push(["RentalContract", x.id]);
  for (const x of await db.project.findMany({ select: { id: true } })) docs.push(["Project", x.id]);
  for (const x of await db.invoice.findMany({ where: { customerId: { not: null }, OR: [{ direction: "GIDEN" }, { docType: { not: null } }] }, select: { id: true }, orderBy: { createdAt: "desc" }, take: limit })) docs.push(["Invoice", x.id]);
  for (const x of await db.cheque.findMany({ select: { id: true }, orderBy: { createdAt: "desc" }, take: limit })) docs.push(["Cheque", x.id]);
  for (const x of await db.maintenanceContract.findMany({ select: { id: true }, orderBy: { createdAt: "desc" }, take: limit })) docs.push(["MaintenanceContract", x.id]);
  let bad = 0;
  for (const [t, id] of docs) {
    const want = await derive(db, t, id);
    const have = await db.accountMovement.findMany({ where: { auto: true, refType: t, refId: id }, select: { customerId: true, debit: true, credit: true } });
    const key = (c: string, d: number, k: number) => `${c}|${r2(d).toFixed(2)}|${r2(k).toFixed(2)}`;
    const a = want.map((r) => key(r.customerId, r.debit ?? 0, r.credit ?? 0)).sort().join(",");
    const b = have.map((r) => key(r.customerId, num(r.debit), num(r.credit))).sort().join(",");
    if (a !== b) bad++;
  }
  return { checked: docs.length, bad };
}

export type CariBalance = { debit: number; credit: number; balance: number; future: number };

/** Müşterinin bakiyesi: bugüne kadar olan hareketler; ileri tarihli (vadesi gelmemiş) ayrı. */
export async function customerBalance(tx: Tx, customerId: string, now = new Date()): Promise<CariBalance> {
  const [past, fut] = await Promise.all([
    tx.accountMovement.aggregate({ where: { customerId, date: { lte: now } }, _sum: { debit: true, credit: true } }),
    tx.accountMovement.aggregate({ where: { customerId, date: { gt: now } }, _sum: { debit: true, credit: true } }),
  ]);
  const debit = num(past._sum.debit), credit = num(past._sum.credit);
  return { debit, credit, balance: r2(debit - credit), future: r2(num(fut._sum.debit) - num(fut._sum.credit)) };
}

/** Tüm carilerin bakiyesi (bugüne kadar), customerId → {debit, credit, balance}. */
export async function cariBalances(tx: Tx, now = new Date()) {
  const g = await tx.accountMovement.groupBy({ by: ["customerId"], where: { date: { lte: now } }, _sum: { debit: true, credit: true } });
  const f = await tx.accountMovement.groupBy({ by: ["customerId"], where: { date: { gt: now } }, _sum: { debit: true, credit: true } });
  const out = new Map<string, { debit: number; credit: number; balance: number; future: number }>();
  for (const r of g) { const d = num(r._sum.debit), c = num(r._sum.credit); out.set(r.customerId, { debit: d, credit: c, balance: r2(d - c), future: 0 }); }
  for (const r of f) { const e = out.get(r.customerId) ?? { debit: 0, credit: 0, balance: 0, future: 0 }; e.future = r2(num(r._sum.debit) - num(r._sum.credit)); out.set(r.customerId, e); }
  return out;
}

/** Bakiye yazısı: pozitif = cari bize borçlu, negatif = biz cariye borçluyuz (Wolvox "B" / "A" gösterimi). */
export function cariText(balance: number) {
  if (Math.abs(balance) < 0.005) return tl(0);
  // bölünmez boşluk: (B) / (A) tutarın yanından alt satıra düşmez
  return balance > 0 ? `${tl(balance)}\u00a0(B)` : `${tl(-balance)}\u00a0(A)`;
}
