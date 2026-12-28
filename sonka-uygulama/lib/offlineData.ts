import "server-only";
import { payBanks } from "./bank";
// İnternetsiz çalışma için telefona kaydedilen okuma verisi. Yalnız kullanıcının rolüyle internetliyken de
// görebildiği kayıtlar gelir; çıkışta telefondan silinir (components/offline-sync.tsx).
import { db } from "./db";
import { can, seesMoney, type CurrentUser } from "./auth";
import { n } from "./format";
import { addressLine } from "@/components/address";
import { saleWarehouse, isDeviceCategory } from "./sale";
import { technicians } from "./wo";
import { payoutSources } from "./finance";
import { OPEN } from "./wo";
import { getSetting } from "./settings";
import { FEATURES } from "./features";
import { MAX_PHOTOS } from "./finishWork";

/** Telefona kaydedilen servis (internetsiz servisler listesi ve detayı). */
export type OfflineJob = {
  id: string; orderNo: number; status: string; customerId: string; customer: string; phone: string | null; address: string; lat: number | null; lng: number | null;
  service: string; items: string[]; description: string | null; due: number; saleDue: number; saleNo: number | null; target: string | null; photos: number; partnerJob: boolean; scheduledAt: string | null;
  priority: string; requestType: string; appointmentAt: string | null; appointmentEnd: string | null; startedAt: string | null; fault: string | null; device: string | null;
  technician: string | null; mine: boolean;
};

const MAX_JOBS = 1500;

/** Açık servisler: herkesi gören için tümü (en çok 1500), teknisyen için kendine atanmış açık işler. */
async function offlineJobs(me: CurrentUser, all: boolean, money: boolean): Promise<OfflineJob[]> {
  const wos = await db.workOrder.findMany({
    where: all ? { status: { in: OPEN } } : { technicianId: me.id, status: { in: ["ASSIGNED", "POSTPONED"] } },
    orderBy: [{ scheduledAt: "asc" }, { appointmentAt: "asc" }, { priority: "asc" }, { orderNo: "asc" }], take: MAX_JOBS,
    include: { customer: true, address: true, service: true, items: true, technician: { select: { name: true } }, customerDevice: { select: { label: true, serialNo: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } } }, _count: { select: { photos: true } } },
  });
  const saleIds = wos.map((w) => w.saleId).filter((x): x is string => !!x);
  const sales = saleIds.length ? await db.sale.findMany({ where: { id: { in: saleIds } }, select: { id: true, saleNo: true, total: true, cancelledAt: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } }) : [];
  const targetIds = wos.map((w) => w.targetAddressId).filter((x): x is string => !!x);
  const targets = targetIds.length ? await db.customerAddress.findMany({ where: { id: { in: targetIds } } }) : [];
  return wos.map((w) => {
    const t = targets.find((x) => x.id === w.targetAddressId);
    const sale = sales.find((x) => x.id === w.saleId);
    const saleDue = sale && !sale.cancelledAt ? Math.max(0, Math.round((n(sale.total) - sale.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100) : 0;
    const woDue = Math.max(0, Math.round((n(w.totalAmount) - w.payments.reduce((s, p) => s + n(p.amount), 0)) * 100) / 100);
    return {
      id: w.id, orderNo: w.orderNo, status: w.status, customerId: w.customerId, customer: w.customer.name, phone: w.customer.phone, address: addressLine(w.address),
      lat: w.address?.lat ?? null, lng: w.address?.lng ?? null, service: w.service.name,
      items: w.items.filter((i) => i.result !== "CANCELLED").map((i) => `${i.name} × ${n(i.quantity).toLocaleString("tr-TR")}`),
      description: w.description, due: money ? Math.round((woDue + saleDue) * 100) / 100 : 0, saleDue: money ? saleDue : 0, saleNo: money && saleDue > 0 ? sale!.saleNo : null,
      target: t ? addressLine(t) : null, photos: w._count.photos, partnerJob: FEATURES.partner && !!w.partnerId, scheduledAt: w.scheduledAt?.toISOString() ?? null,
      priority: w.priority, requestType: w.requestType, appointmentAt: w.appointmentAt?.toISOString() ?? null, appointmentEnd: w.appointmentEnd?.toISOString() ?? null,
      startedAt: w.startedAt?.toISOString() ?? null, fault: w.faultText, device: w.customerDevice ? `${w.customerDevice.label}${w.customerDevice.serialNo ? " · " + w.customerDevice.serialNo : ""}` : null,
      technician: w.technician?.name ?? null, mine: w.technicianId === me.id && w.status !== "CENTER",
    };
  });
}

const MAX_CUSTOMERS = 30000;
const MAX_PRODUCTS = 20000;

export type OfflineSnapshot = Awaited<ReturnType<typeof offlineSnapshot>>;

export async function offlineSnapshot(me: CurrentUser) {
  const money = seesMoney(me);
  const allow = {
    customer: can(me, "customers.edit"),
    customerNote: can(me, "customers.edit", "workorders.own", "workorders.viewAll"),
    workOrder: can(me, "workorders.create"),
    assign: can(me, "workorders.assign"),
    sale: can(me, "sales.pos"),
    cariTahsilat: can(me, "cari.manage"),
    stock: can(me, "stock.manage"),
    task: can(me, "tasks.own", "tasks.all"),
    // [MÜŞTERİ 2026-12-25] tahsilat tutar ister: ücreti görmeyen (teknisyen) telefona tahsilat listesi almaz
    woCollect: seesMoney(me) && can(me, "workorders.own", "workorders.collect", "finance.receivables"),
    // İşi bitir: kendine atanmış açık iş (sunucuda finishWork yine kontrol eder)
    woFinish: can(me, "workorders.own"),
    taskDone: can(me, "tasks.own", "tasks.all"),
  };
  // Yalnız okuma (internetsiz liste ekranları)
  const see = {
    jobs: can(me, "workorders.viewAll", "workorders.own"),
    allJobs: can(me, "workorders.viewAll"),
    customers: can(me, "customers.view"),
    stock: can(me, "stock.viewAll", "stock.manage", "stock.ownVan"),
    allStock: can(me, "stock.viewAll", "stock.manage", "stock.ownVan"), // kişiye ait depo yok: stok gören herkes depoların hepsini görür
  };
  const seeAllCustomers = can(me, "customers.view");
  const needProducts = allow.sale || allow.stock || see.stock || allow.woFinish; // İşi bitir'de kullanılan ürün seçimi

  // Müşteriler: listeyi görebilen herkes için tümü; göremeyen (ör. teknisyen) yalnız kendi açık işlerinin müşterileri
  const custWhere = seeAllCustomers
    ? { deletedAt: null }
    : { deletedAt: null, workOrders: { some: { technicianId: me.id, status: { in: ["ASSIGNED" as const, "POSTPONED" as const] } } } };
  const wantCustomers = seeAllCustomers || allow.customerNote;

  const wh = allow.sale ? await saleWarehouse(me.id) : null;
  const van = null as { id: string; name: string } | null; // kişiye ait (araç) depo yok
  const [customers, products, services, saleLevels, levels, warehouses, banks, sources, techs, collect, jobs, tasks, vanLevels, maxPhotos] = await Promise.all([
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
    allow.sale || allow.workOrder || allow.woFinish ? db.service.findMany({ where: { active: true }, select: { id: true, name: true, defaultPrice: true, needsTargetAddress: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    wh ? db.stockLevel.groupBy({ by: ["productId"], _sum: { quantity: true }, where: { warehouseId: wh.id } }) : Promise.resolve([]),
    allow.stock || see.allStock ? db.stockLevel.groupBy({ by: ["productId", "warehouseId"], _sum: { quantity: true }, where: { owner: "FIRMA" } }) : Promise.resolve([]),
    allow.stock || see.allStock ? db.warehouse.findMany({ where: { isActive: true, type: { not: "PROJE" } }, select: { id: true, name: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }) : Promise.resolve([]),
    // [MÜŞTERİ 2026-12-24] kartla ve havaleyle ödemede banka hesabı seçilir (ayrı POS tanımı yok)
    allow.sale || allow.cariTahsilat || allow.woCollect ? payBanks() : Promise.resolve([]),
    allow.cariTahsilat ? payoutSources() : Promise.resolve([]),
    allow.assign ? technicians() : Promise.resolve([]),
    // Tahsilata gönderilmiş kapalı işler ("Tahsilat bekleyenler")
    allow.woCollect
      ? db.workOrder.findMany({
          where: { collectorId: me.id, status: { in: ["DONE", "COMPLETED"] } }, orderBy: { orderNo: "asc" },
          select: { id: true, orderNo: true, totalAmount: true, customer: { select: { name: true, phone: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
        })
      : Promise.resolve([]),
    see.jobs ? offlineJobs(me, see.allJobs, money) : Promise.resolve([]),
    allow.taskDone
      ? db.task.findMany({ where: { assignedToId: me.id, status: "OPEN" }, orderBy: { dueAt: "asc" }, take: 300, select: { id: true, title: true, dueAt: true, note: true, customer: { select: { id: true, name: true, phone: true } } } })
      : Promise.resolve([]),
    van ? db.stockLevel.groupBy({ by: ["productId"], _sum: { quantity: true }, where: { warehouseId: van.id } }) : Promise.resolve([]),
    allow.woFinish ? getSetting<number>("woMaxPhotos", MAX_PHOTOS) : Promise.resolve(MAX_PHOTOS),
  ]);

  const saleStock = new Map(saleLevels.map((l) => [l.productId, n(l._sum.quantity)]));
  return {
    v: 2,
    at: new Date().toISOString(),
    user: { id: me.id, name: me.name },
    allow,
    see,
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
        price: money ? Math.round((p.pricesIncludeVat ? price : price * (1 + p.vatRate / 100)) * 100) / 100 : 0,
        saleStock: wh ? saleStock.get(p.id) ?? 0 : null,
      };
    }),
    services: services.map((s) => ({ id: s.id, name: s.name, price: money ? n(s.defaultPrice ?? 0) : 0, needsTarget: s.needsTargetAddress })),
    money,
    saleWarehouse: wh,
    levels: levels.map((l) => ({ p: l.productId, w: l.warehouseId, q: n(l._sum.quantity) })),
    warehouses,
    banks,
    sources: [...sources.map((s) => ({ id: s.id, label: s.label })), ...(allow.cariTahsilat ? banks.map((b) => ({ id: `kart:${b.id}`, label: `${b.name} · kart` })) : [])],
    technicians: techs,
    collect: collect
      .map((w) => ({ id: w.id, orderNo: w.orderNo, customer: w.customer.name, phone: w.customer.phone, rem: Math.round((n(w.totalAmount) - w.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100 }))
      .filter((w) => w.rem > 0.009),
    jobs,
    jobsCut: jobs.length >= MAX_JOBS,
    tasks: tasks.map((t) => ({ id: t.id, title: t.title, dueAt: t.dueAt.toISOString(), note: t.note, customer: t.customer })),
    van: van ? { name: van.name, levels: vanLevels.map((l) => ({ p: l.productId, q: n(l._sum.quantity) })) } : null,
    maxPhotos: Math.min(20, Math.max(1, Math.floor(Number(maxPhotos)) || MAX_PHOTOS)),
  };
}
