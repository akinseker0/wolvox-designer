import "server-only";
// İnternetsiz çalışma için telefona kaydedilen okuma verisi. Yalnız kullanıcının rolüyle internetliyken de
// görebildiği kayıtlar gelir; çıkışta telefondan silinir (components/offline-sync.tsx).
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { n } from "./format";
import { addressLine } from "@/components/address";
import { saleWarehouse, isDeviceCategory } from "./sale";
import { technicians } from "./wo";
import { payoutSources } from "./finance";

const MAX_CUSTOMERS = 30000;
const MAX_PRODUCTS = 20000;

export type OfflineSnapshot = Awaited<ReturnType<typeof offlineSnapshot>>;

export async function offlineSnapshot(me: CurrentUser) {
  const allow = {
    customer: can(me, "customers.edit"),
    customerNote: can(me, "customers.edit", "workorders.own", "workorders.viewAll"),
    workOrder: can(me, "workorders.create"),
    assign: can(me, "workorders.assign"),
    sale: can(me, "sales.pos"),
    cariTahsilat: can(me, "cari.manage"),
    stock: can(me, "stock.manage"),
    task: can(me, "tasks.own", "tasks.all"),
    woCollect: can(me, "workorders.own", "workorders.collect", "finance.receivables"),
  };
  const seeAllCustomers = can(me, "customers.view");
  const needProducts = allow.sale || allow.stock;

  // Müşteriler: listeyi görebilen herkes için tümü; göremeyen (ör. teknisyen) yalnız kendi açık işlerinin müşterileri
  const custWhere = seeAllCustomers
    ? { deletedAt: null }
    : { deletedAt: null, workOrders: { some: { technicianId: me.id, status: { in: ["ASSIGNED" as const, "POSTPONED" as const] } } } };
  const wantCustomers = seeAllCustomers || allow.customerNote;

  const wh = allow.sale ? await saleWarehouse(me.id) : null;
  const [customers, products, services, saleLevels, levels, warehouses, poses, banks, sources, techs, collect] = await Promise.all([
    wantCustomers
      ? db.customer.findMany({
          where: custWhere, take: MAX_CUSTOMERS, orderBy: { name: "asc" },
          select: {
            id: true, name: true, phone: true, phone2: true, customerNo: true,
            addresses: { where: { deletedAt: null }, select: { id: true, isPrimary: true, label: true, city: true, district: true, neighborhood: true, avenue: true, street: true, apartmentName: true, buildingNo: true, floor: true, apartmentNo: true } },
            devices: allow.workOrder ? { select: { id: true, label: true, serialNo: true } } : false,
          },
        })
      : Promise.resolve([]),
    needProducts
      ? db.product.findMany({ where: { deletedAt: null }, take: MAX_PRODUCTS, orderBy: { name: "asc" }, select: { id: true, name: true, code: true, barcode: true, salePrice: true, vatRate: true, pricesIncludeVat: true, trackMode: true, category: { select: { name: true } }, unit: { select: { name: true } } } })
      : Promise.resolve([]),
    allow.sale || allow.workOrder ? db.service.findMany({ where: { active: true }, select: { id: true, name: true, defaultPrice: true, needsTargetAddress: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    wh ? db.stockLevel.groupBy({ by: ["productId"], _sum: { quantity: true }, where: { warehouseId: wh.id } }) : Promise.resolve([]),
    allow.stock ? db.stockLevel.groupBy({ by: ["productId", "warehouseId"], _sum: { quantity: true }, where: { owner: "FIRMA" } }) : Promise.resolve([]),
    allow.stock ? db.warehouse.findMany({ where: { isActive: true, type: { not: "PROJE" } }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    allow.sale || allow.cariTahsilat || allow.woCollect ? db.posDevice.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    allow.sale || allow.woCollect ? db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, currency: "TRY" }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }) : Promise.resolve([]),
    allow.cariTahsilat ? payoutSources() : Promise.resolve([]),
    allow.assign ? technicians() : Promise.resolve([]),
    // Tahsilata gönderilmiş kapalı işler (saha ekranındaki "Tahsilat bekleyenler")
    allow.woCollect
      ? db.workOrder.findMany({
          where: { collectorId: me.id, status: { in: ["DONE", "COMPLETED"] } }, orderBy: { orderNo: "asc" },
          select: { id: true, orderNo: true, totalAmount: true, customer: { select: { name: true, phone: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
        })
      : Promise.resolve([]),
  ]);

  const saleStock = new Map(saleLevels.map((l) => [l.productId, n(l._sum.quantity)]));
  return {
    v: 1,
    at: new Date().toISOString(),
    user: { id: me.id, name: me.name },
    allow,
    customers: customers.map((c) => ({
      id: c.id, name: c.name, phone: c.phone, phone2: c.phone2, no: c.customerNo,
      addresses: c.addresses.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary)).map((a) => ({ id: a.id, line: (a.label ? a.label + ": " : "") + addressLine(a) })),
      devices: "devices" in c && Array.isArray(c.devices) ? (c.devices as { id: string; label: string; serialNo: string | null }[]).map((d) => ({ id: d.id, label: d.label + (d.serialNo ? ` · ${d.serialNo}` : "") })) : [],
    })),
    customersCut: customers.length >= MAX_CUSTOMERS,
    products: products.map((p) => {
      const price = n(p.salePrice ?? 0);
      return {
        id: p.id, name: p.name, code: p.code, barcode: p.barcode, unit: p.unit?.name ?? null, track: p.trackMode ?? null, isDevice: isDeviceCategory(p.category?.name),
        price: Math.round((p.pricesIncludeVat ? price : price * (1 + p.vatRate / 100)) * 100) / 100,
        saleStock: wh ? saleStock.get(p.id) ?? 0 : null,
      };
    }),
    services: services.map((s) => ({ id: s.id, name: s.name, price: n(s.defaultPrice ?? 0), needsTarget: s.needsTargetAddress })),
    saleWarehouse: wh,
    levels: levels.map((l) => ({ p: l.productId, w: l.warehouseId, q: n(l._sum.quantity) })),
    warehouses,
    poses,
    banks,
    sources: [...sources.map((s) => ({ id: s.id, label: s.label })), ...(allow.cariTahsilat ? poses.map((p) => ({ id: `pos:${p.id}`, label: `${p.name} · kart` })) : [])],
    technicians: techs,
    collect: collect
      .map((w) => ({ id: w.id, orderNo: w.orderNo, customer: w.customer.name, phone: w.customer.phone, rem: Math.round((n(w.totalAmount) - w.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100 }))
      .filter((w) => w.rem > 0.009),
  };
}
