// Toplu veri silme grupları (16-ayarlar.md). Para ve stok hareketleri kendi grupları dışında silinmez:
// belge silinince hareketler kalır, bakiyeler değişmez; yalnız belgeye bağlantıları kaldırılır.
import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import type { SeqKey } from "./numbering";
import { dropCari } from "./cari-core";
import { FEATURES } from "./features";

type Tx = Prisma.TransactionClient;
/** Satış siparişleri: ayırmalar, gönderim kayıtları, avans ve üretim bağlantıları. Faturalar kalır. */
async function deleteOrders(tx: Prisma.TransactionClient) {
  await tx.stockReservation.deleteMany({ where: { refType: "SalesOrder" } });
  await tx.docSendLog.deleteMany({ where: { refType: "SalesOrder" } });
  await tx.accountMovement.updateMany({ where: { salesOrderId: { not: null } }, data: { salesOrderId: null } });
  await tx.production.updateMany({ where: { salesOrderLineId: { not: null } }, data: { salesOrderLineId: null } });
  return (await tx.salesOrder.deleteMany({})).count;
}

export type GroupKey = "isemirleri" | "musteriler" | "satislar" | "urunler" | "teklifler" | "siparisler" | "kasa" | "sms";
export type PreviewRow = { label: string; count: number };
export type Group = {
  key: GroupKey; title: string; desc: string; seq: SeqKey[];
  count: () => Promise<number>;
  preview: () => Promise<{ deleted: PreviewRow[]; kept: string[] }>;
  run: (tx: Tx) => Promise<number>;
};

async function deleteWorkOrders(tx: Tx, where: Prisma.WorkOrderWhereInput = {}) {
  const ids = (await tx.workOrder.findMany({ where, select: { id: true } })).map((w) => w.id);
  if (!ids.length) return 0;
  await dropCari(tx, "WorkOrder", ids);
  await tx.payment.updateMany({ where: { workOrderId: { in: ids } }, data: { workOrderId: null } });
  await tx.earning.updateMany({ where: { workOrderId: { in: ids } }, data: { workOrderId: null } });
  return (await tx.workOrder.deleteMany({ where: { id: { in: ids } } })).count;
}

async function deleteSales(tx: Tx, where: Prisma.SaleWhereInput = {}) {
  const ids = (await tx.sale.findMany({ where, select: { id: true } })).map((s) => s.id);
  if (!ids.length) return 0;
  await dropCari(tx, "Sale", ids);
  await tx.payment.updateMany({ where: { saleId: { in: ids } }, data: { saleId: null } });
  await tx.earning.updateMany({ where: { saleId: { in: ids } }, data: { saleId: null } });
  return (await tx.sale.deleteMany({ where: { id: { in: ids } } })).count;
}

const KEPT_MONEY = "Kasa, banka ve stok hareketleri ile hakedişler kalır; bakiyeler değişmez (yalnız silinen belgeye bağlantıları kaldırılır).";
const PHOTOS = "Fotoğraf dosyaları sunucuda kalır; yedekten geri yüklenirse yeniden görünür.";

export const GROUPS: Group[] = [
  {
    key: "isemirleri", title: "Servisler", desc: "Tüm servisler, kalemleri, fotoğraf kayıtları ve servis geçmişi", seq: ["orderNo"],
    count: () => db.workOrder.count(),
    preview: async () => {
      const [w, i, p, e] = await Promise.all([db.workOrder.count(), db.workOrderItem.count(), db.workOrderPhoto.count(), db.workOrderEvent.count()]);
      return { deleted: [{ label: "Servis", count: w }, { label: "Servis kalemi", count: i }, { label: "Fotoğraf kaydı", count: p }, { label: "Servis geçmişi olayı", count: e }], kept: [KEPT_MONEY, PHOTOS] };
    },
    run: (tx) => deleteWorkOrders(tx),
  },
  {
    key: "musteriler", title: "Müşteriler", desc: `Tüm müşteriler${FEATURES.partner ? " (partner müşterileri dahil)" : ""}; bağlı servisler, satışlar, ${FEATURES.kiralama ? "kiralamalar, " : ""}projeler, satın alma siparişleri ve bakım hatırlatmaları da silinir`, seq: ["customerNo", "orderNo", "saleNo", "contractNo"],
    count: () => db.customer.count(),
    preview: async () => {
      const [c, a, w, s, r, p, m, l, q, t, am, cs, so, wb, mc, po] = await Promise.all([
        db.customer.count(), db.customerAddress.count(), db.workOrder.count(), db.sale.count({ where: { customerId: { not: null } } }),
        db.rentalContract.count(), db.project.count(), db.maintenanceReminder.count(), db.paymentLink.count(), db.quote.count({ where: { customerId: { not: null } } }), db.task.count({ where: { customerId: { not: null } } }), db.accountMovement.count(), db.cheque.count(), db.salesOrder.count(), db.waybill.count({ where: { customerId: { not: null } } }), db.maintenanceContract.count(), db.purchaseOrder.count(),
      ]);
      return {
        deleted: [
          { label: "Müşteri", count: c }, { label: "Adres", count: a }, { label: "Servis", count: w }, { label: "Müşterili satış", count: s },
          { label: "Satış siparişi", count: so }, { label: "İrsaliye", count: wb }, { label: "Kiralama sözleşmesi", count: r }, { label: "Proje", count: p }, { label: "Satın alma siparişi", count: po }, { label: "Bakım hatırlatması", count: m }, { label: "Bakım sözleşmesi", count: mc }, { label: "Ödeme bağlantısı", count: l }, { label: "Cari hareket", count: am }, { label: "Çek / senet", count: cs },
        ],
        kept: [`${q} teklif, ${t} görev, faturalar ve arama kayıtları kalır; müşteri bağlantıları kaldırılır.`, "Perakende (müşterisiz) satışlar kalır.", KEPT_MONEY, PHOTOS],
      };
    },
    run: async (tx) => {
      await deleteWorkOrders(tx);
      await deleteSales(tx, { customerId: { not: null } });
      await deleteOrders(tx);
      // irsaliyeler cariye bağlı belge: satırları ve fotoğrafları cascade; stok hareketleri kalır
      await tx.docSendLog.deleteMany({ where: { refType: "Waybill" } });
      await tx.waybill.deleteMany({ where: { customerId: { not: null } } });
      await tx.priceList.deleteMany({ where: { customerId: { not: null } } });
      await tx.customer.updateMany({ where: { priceListId: { not: null } }, data: { priceListId: null } });
      await tx.rentalContract.deleteMany({});
      await tx.project.deleteMany({});
      await tx.purchaseOrder.deleteMany({}); // tedarikçi zorunlu; satırları cascade, alış faturaları kalır
      await tx.maintenanceReminder.deleteMany({});
      await tx.maintenanceContract.deleteMany({});
      await tx.paymentLink.deleteMany({});
      await tx.quote.updateMany({ where: { customerId: { not: null } }, data: { customerId: null } });
      await tx.task.updateMany({ where: { customerId: { not: null } }, data: { customerId: null } });
      await tx.invoice.updateMany({ where: { customerId: { not: null } }, data: { customerId: null } });
      await tx.call.updateMany({ where: { customerId: { not: null } }, data: { customerId: null } });
      await tx.smsLog.updateMany({ where: { customerId: { not: null } }, data: { customerId: null } });
      await tx.accountMovement.deleteMany({}); // cari hareketler müşteriyle birlikte gider (kasa hareketleri kalır)
      // çek / senetler cariye bağlı: evrak, hareket ve bordrolar da gider (tahsil / ödeme kasa hareketleri kalır)
      await tx.chequeMovement.deleteMany({});
      await tx.cheque.deleteMany({});
      await tx.chequeBordro.deleteMany({});
      return (await tx.customer.deleteMany({})).count;
    },
  },
  {
    key: "satislar", title: "Satışlar", desc: "Tüm satışlar ve satış satırları", seq: ["saleNo"],
    count: () => db.sale.count(),
    preview: async () => {
      const [s, l] = await Promise.all([db.sale.count(), db.saleLine.count()]);
      return { deleted: [{ label: "Satış", count: s }, { label: "Satış satırı", count: l }], kept: [KEPT_MONEY] };
    },
    run: (tx) => deleteSales(tx),
  },
  {
    key: "urunler", title: "Ürünler", desc: `Ürün kataloğu; ürünlerin stok seviyeleri, stok hareketleri, ${FEATURES.partner ? "partner ödünçleri, " : ""}reçeteler ve üretim fişleri de silinir`, seq: [],
    count: () => db.product.count(),
    preview: async () => {
      const [p, lv, mv, ln, rc, pr] = await Promise.all([db.product.count(), db.stockLevel.count(), db.stockMovement.count(), db.partnerLoan.count(), db.recipe.count(), db.production.count()]);
      return {
        deleted: [{ label: "Ürün", count: p }, { label: "Stok seviyesi", count: lv }, { label: "Stok hareketi", count: mv }, { label: FEATURES.partner ? "Partner ödüncü" : "Ödünç kaydı", count: ln }, { label: "Reçete", count: rc }, { label: "Üretim fişi", count: pr }],
        kept: ["Satış, teklif, sipariş, irsaliye, servis ve proje satırları adlarıyla kalır; ürün bağlantıları kaldırılır.", "Kasa ve banka hareketleri değişmez."],
      };
    },
    run: async (tx) => {
      await tx.saleLine.updateMany({ where: { productId: { not: null } }, data: { productId: null } });
      await tx.quoteLine.updateMany({ where: { productId: { not: null } }, data: { productId: null } });
      await tx.salesOrderLine.updateMany({ where: { productId: { not: null } }, data: { productId: null } });
      await tx.waybillLine.updateMany({ where: { productId: { not: null } }, data: { productId: null } });
      await tx.stockReservation.deleteMany({});
      await tx.projectItem.updateMany({ where: { productId: { not: null } }, data: { productId: null } });
      await tx.partnerLoan.deleteMany({});
      await tx.production.deleteMany({}); // satırları cascade
      await tx.recipe.deleteMany({}); // satırları cascade
      await tx.stockMovement.deleteMany({});
      await tx.stockLevel.deleteMany({});
      return (await tx.product.deleteMany({})).count;
    },
  },
  {
    key: "teklifler", title: "Teklifler", desc: "Tüm teklifler ve teklif satırları", seq: ["quoteNo"],
    count: () => db.quote.count(),
    preview: async () => {
      const [q, l] = await Promise.all([db.quote.count(), db.quoteLine.count()]);
      return { deleted: [{ label: "Teklif", count: q }, { label: "Teklif satırı", count: l }], kept: ["Tekliften oluşmuş satışlar ve servisler kalır."] };
    },
    run: async (tx) => {
      await tx.salesOrder.updateMany({ where: { quoteId: { not: null } }, data: { quoteId: null } });
      await tx.docSendLog.deleteMany({ where: { refType: "Quote" } });
      await tx.quoteTemplate.deleteMany({});
      return (await tx.quote.deleteMany({})).count;
    },
  },
  {
    key: "siparisler", title: "Satış siparişleri", desc: "Tüm satış siparişleri, satırları ve stok ayırmaları", seq: [],
    count: () => db.salesOrder.count(),
    preview: async () => {
      const [o, l] = await Promise.all([db.salesOrder.count(), db.salesOrderLine.count()]);
      return { deleted: [{ label: "Sipariş", count: o }, { label: "Sipariş satırı", count: l }], kept: ["Siparişten kesilen faturalar ve avans cari hareketleri kalır; sipariş bağlantıları kaldırılır.", KEPT_MONEY] };
    },
    run: (tx) => deleteOrders(tx),
  },
  {
    key: "kasa", title: "Kasa ve banka hareketleri", desc: "Tüm kasa ve banka hareketleri ile kasa dönemleri; bütün bakiyeler sıfırlanır", seq: [],
    count: () => db.cashMovement.count(),
    preview: async () => {
      const [m, p] = await Promise.all([db.cashMovement.count(), db.cashPeriod.count()]);
      return {
        deleted: [{ label: "Kasa / banka hareketi", count: m }, { label: "Kasa dönemi", count: p }],
        kept: ["Kasalar, banka hesapları ve POS cihazları kalır; bakiyeleri sıfır olur.", "Servis ve satışlardaki tahsilat kayıtları ile hakedişler kalır."],
      };
    },
    run: async (tx) => { await tx.cashPeriod.deleteMany({}); return (await tx.cashMovement.deleteMany({})).count; },
  },
  {
    key: "sms", title: "SMS geçmişi", desc: "Gönderilen tüm SMS kayıtları", seq: [],
    count: () => db.smsLog.count(),
    preview: async () => ({ deleted: [{ label: "SMS kaydı", count: await db.smsLog.count() }], kept: ["SMS şablonları ve otomatik SMS kuralları kalır."] }),
    run: async (tx) => (await tx.smsLog.deleteMany({})).count,
  },
];

export const groupByKey = (k: string | undefined) => GROUPS.find((g) => g.key === k);

/** Son kullanılan numaraları taban olarak saklar (sıra baştan başlamasın diye) ya da tabanı kaldırır. */
export async function keepOrResetNumbers(tx: Tx, keys: SeqKey[], reset: boolean) {
  for (const key of keys) {
    if (reset) { await tx.setting.deleteMany({ where: { key: `seq.${key}` } }); continue; }
    const max = key === "orderNo" ? (await tx.workOrder.aggregate({ _max: { orderNo: true } }))._max.orderNo
      : key === "saleNo" ? (await tx.sale.aggregate({ _max: { saleNo: true } }))._max.saleNo
      : key === "quoteNo" ? (await tx.quote.aggregate({ _max: { quoteNo: true } }))._max.quoteNo
      : key === "customerNo" ? (await tx.customer.aggregate({ _max: { customerNo: true } }))._max.customerNo
      : (await tx.rentalContract.aggregate({ _max: { contractNo: true } }))._max.contractNo;
    const prev = await tx.setting.findUnique({ where: { key: `seq.${key}` } });
    const value = Math.max(max ?? 0, typeof prev?.value === "number" ? prev.value : 0);
    if (value > 0) await tx.setting.upsert({ where: { key: `seq.${key}` }, update: { value }, create: { key: `seq.${key}`, value } });
  }
}
