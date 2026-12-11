import "server-only";
import type { Prisma, WorkOrderStatus } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { addMonths, isoDate, n, parseDate } from "./format";
import { applyStock, mainWarehouseId, vanWarehouseId } from "./ledger";
import { UserError } from "./action";

type Tx = Prisma.TransactionClient;

export const LISTS: Record<string, { title: string; statuses: WorkOrderStatus[] | null }> = {
  tum: { title: "Tüm iş emirleri", statuses: null },
  merkez: { title: "Merkez", statuses: ["CENTER"] },
  atanan: { title: "Atanan", statuses: ["ASSIGNED"] },
  yapilan: { title: "Yapılan", statuses: ["DONE"] },
  tamamlanan: { title: "Tamamlanan", statuses: ["COMPLETED"] },
  ertelenen: { title: "Ertelenen", statuses: ["POSTPONED"] },
  iptal: { title: "İptal", statuses: ["CANCELLED"] },
};
export const OPEN: WorkOrderStatus[] = ["CENTER", "ASSIGNED", "POSTPONED"];

export const staffWhere = (perm: "staff.technician" | "staff.sales"): Prisma.UserWhereInput => ({
  isActive: true,
  role: { permissions: { some: { permission: perm } } },
});
export const technicians = () => db.user.findMany({ where: staffWhere("staff.technician"), select: { id: true, name: true }, orderBy: { name: "asc" } });
/** Satış temsilcisi seçilebilecekler: staff.sales yetkili aktif kullanıcılar (süperadmin her yetkiye sahip olduğu için dahil). */
const SALES_WHERE: Prisma.UserWhereInput = { isActive: true, OR: [{ role: { permissions: { some: { permission: "staff.sales" } } } }, { role: { code: "SUPERADMIN" } }] };
/** keep: o kayıtta zaten seçili kişi (yetkisi sonradan kalkmış olsa da listede görünsün, kayıt bozulmasın) */
export const sellers = (keep: (string | null | undefined)[] = []) => {
  const ids = keep.filter((x): x is string => !!x);
  return db.user.findMany({ where: ids.length ? { OR: [SALES_WHERE, { id: { in: ids } }] } : SALES_WHERE, select: { id: true, name: true }, orderBy: { name: "asc" } });
};
type Reader = Pick<Prisma.TransactionClient, "user">;
export async function isStaff(tx: Reader, id: string, kind: "sales" | "technician") {
  return !!(await tx.user.findFirst({ where: { id, ...(kind === "sales" ? SALES_WHERE : staffWhere("staff.technician")) }, select: { id: true } }));
}
/** Sunucu doğrulaması: form değeri elle değiştirilse bile prim/iş yalnız uygun kişiye yazılır. */
export async function mustStaff(tx: Reader, id: string, kind: "sales" | "technician") {
  if (!(await isStaff(tx, id, kind))) throw new UserError(kind === "sales" ? "Seçilen kişi satış temsilcisi değil veya pasif" : "Seçilen kişi teknisyen değil veya pasif");
  return id;
}

/** Görebileceği işler: tümü yetkisi yoksa yalnız kendine atananlar */
export function visibleWhere(u: CurrentUser): Prisma.WorkOrderWhereInput {
  if (can(u, "workorders.viewAll")) return {};
  if (u.partnerId) return { partnerId: u.partnerId };
  // workorders.own: "Yalnız kendi açık işlerini görür" (19-yetki-matrisi.md)
  return { technicianId: u.id, status: { in: OPEN } };
}

/** Görme izni. Teknisyen yalnız kendi açık işini görür; servis formu (printForm) bugün bitirdiği işte de açılır, müşteriye verilebilsin. */
export function canSee(u: CurrentUser, wo: { technicianId: string | null; partnerId: string | null; status: WorkOrderStatus; doneAt?: Date | null; collectorId?: string | null }, opts: { printForm?: boolean } = {}) {
  if (can(u, "workorders.viewAll")) return true;
  if (u.partnerId) return wo.partnerId === u.partnerId;
  // Alacaklardan tahsilata gönderilen teknisyen o işi (kalan alınana dek) görür
  if (can(u, "workorders.own") && wo.collectorId === u.id && ["DONE", "COMPLETED"].includes(wo.status)) return true;
  if (!can(u, "workorders.own") || wo.technicianId !== u.id) return false;
  if (OPEN.includes(wo.status)) return true;
  return !!opts.printForm && wo.status === "DONE" && !!wo.doneAt && isoDate(wo.doneAt) === isoDate(new Date());
}
/** Teknisyenin kendi açık işi */
export function isOwnOpen(u: CurrentUser, wo: { technicianId: string | null; status: WorkOrderStatus }) {
  return wo.technicianId === u.id && OPEN.includes(wo.status) && can(u, "workorders.own");
}

export type WoFilter = { tarih?: string; bas?: string; bit?: string; ilce?: string; grup?: string; atanan?: string; hizmet?: string; q?: string };

export function filterWhere(f: WoFilter): Prisma.WorkOrderWhereInput {
  const and: Prisma.WorkOrderWhereInput[] = [];
  const from = parseDate(f.bas), to = parseDate(f.bit);
  const field = f.tarih === "plan" ? "scheduledAt" : f.tarih === "kayit" ? "createdAt" : null;
  if (field && (from || to)) and.push({ [field]: { ...(from ? { gte: from } : {}), ...(to ? { lt: new Date(to.getTime() + 86400000) } : {}) } });
  if (f.ilce) and.push({ address: { district: f.ilce } });
  if (f.grup === "SELF") and.push({ partnerId: null });
  else if (f.grup) and.push({ partnerId: f.grup });
  if (f.atanan === "NONE") and.push({ technicianId: null });
  else if (f.atanan) and.push({ technicianId: f.atanan });
  if (f.hizmet) and.push({ serviceId: f.hizmet });
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const or: Prisma.WorkOrderWhereInput[] = [
      { customer: { name: { contains: q, mode: "insensitive" } } },
      { service: { name: { contains: q, mode: "insensitive" } } },
      { description: { contains: q, mode: "insensitive" } },
    ];
    if (digits.length >= 3) or.push({ customer: { phone: { contains: digits.replace(/^0/, "") } } });
    if (/^\d{5,8}$/.test(digits)) or.push({ orderNo: Number(digits) });
    and.push({ OR: or });
  }
  return and.length ? { AND: and } : {};
}

/**
 * Bir ürün kaleminin stok etkisini istenen duruma getirir: ürün, işin teknisyeninin araç deposundan düşer.
 * Teknisyen değişince eskisine geri döner, yenisinden düşer; kalem silinince/iptal edilince geri döner.
 * Partner işinde önce araçtaki partner malı kullanılır; yetmeyen kısım firma malından alınır ve
 * partnerde "Otomatik stok transferi" açıksa aynı miktar partner deposundaki partner malından merkez depoya
 * firma malı olarak geçer, kapalıysa partnere ödünç (PartnerLoan) yazılır. Firma malı da yetmezse
 * araçtaki firma stoğu eksiye düşer (Eksi stok ekranından giderilir).
 */
export async function syncItemStock(tx: Tx, itemId: string, userId: string | null, opts: { remove?: boolean } = {}) {
  const item = await tx.workOrderItem.findUnique({
    where: { id: itemId },
    include: { workOrder: { select: { id: true, technicianId: true, status: true, orderNo: true, partnerId: true } } },
  });
  if (!item || item.kind !== "PRODUCT" || !item.catalogId || item.fromSale) return;
  const productId = item.catalogId;
  const wo = item.workOrder;
  type K = { warehouseId: string; owner: "FIRMA" | "PARTNER"; ownerPartnerId: string | null };
  const key = (k: K) => `${k.warehouseId}|${k.owner}|${k.ownerPartnerId ?? ""}`;
  const parse = (s: string): K => { const [w, o, p] = s.split("|"); return { warehouseId: w, owner: o as K["owner"], ownerPartnerId: p || null }; };

  const moves = await tx.stockMovement.groupBy({ by: ["warehouseId", "owner", "ownerPartnerId"], where: { refType: "WorkOrderItem", refId: itemId }, _sum: { quantity: true } });
  const current = new Map(moves.map((m) => [key({ warehouseId: m.warehouseId, owner: m.owner as K["owner"], ownerPartnerId: m.ownerPartnerId }), n(m._sum.quantity)]));
  const openLoan = await tx.partnerLoan.findFirst({ where: { workOrderItemId: itemId, closedAt: null } });

  const active = !opts.remove && wo.status !== "CANCELLED" && item.result !== "CANCELLED";
  const van = active ? await vanWarehouseId(tx, wo.technicianId) : null;
  const qty = n(item.quantity);
  const wanted = new Map<string, number>();
  let loanQty = 0;
  let loanWh: string | null = null;
  const add = (k: K, q: number) => { if (Math.abs(q) > 0.0001) wanted.set(key(k), (wanted.get(key(k)) ?? 0) + q); };

  if (van && qty > 0) {
    if (!wo.partnerId) {
      add({ warehouseId: van, owner: "FIRMA", ownerPartnerId: null }, -qty);
    } else {
      const pk: K = { warehouseId: van, owner: "PARTNER", ownerPartnerId: wo.partnerId };
      // Bu kalemin şu an kullandığı partner malı da "elde" sayılır (yeniden hesapta kendini engellemesin).
      const lvl = await tx.stockLevel.findFirst({ where: { productId, warehouseId: van, owner: "PARTNER", ownerPartnerId: wo.partnerId } });
      const avail = Math.max(0, n(lvl?.quantity) - (current.get(key(pk)) ?? 0));
      const fromPartner = Math.min(qty, avail);
      add(pk, -fromPartner);
      const rest = Math.round((qty - fromPartner) * 1000) / 1000;
      if (rest > 0) {
        add({ warehouseId: van, owner: "FIRMA", ownerPartnerId: null }, -rest);
        const partner = await tx.partner.findUnique({ where: { id: wo.partnerId }, select: { autoStockTransfer: true, warehouse: { select: { id: true } } } });
        const main = await mainWarehouseId(tx);
        let transfer = 0;
        if (partner?.autoStockTransfer && partner.warehouse && main) {
          const ppk: K = { warehouseId: partner.warehouse.id, owner: "PARTNER", ownerPartnerId: wo.partnerId };
          const plvl = await tx.stockLevel.findFirst({ where: { productId, warehouseId: ppk.warehouseId, owner: "PARTNER", ownerPartnerId: wo.partnerId } });
          const pavail = Math.max(0, n(plvl?.quantity) - (current.get(key(ppk)) ?? 0));
          transfer = Math.min(rest, pavail);
          add(ppk, -transfer);
          add({ warehouseId: main, owner: "FIRMA", ownerPartnerId: null }, transfer);
        }
        loanQty = Math.round((rest - transfer) * 1000) / 1000;
        loanWh = van;
      }
    }
  }

  for (const ks of new Set([...current.keys(), ...wanted.keys()])) {
    const delta = (wanted.get(ks) ?? 0) - (current.get(ks) ?? 0);
    if (Math.abs(delta) > 0.0001) {
      const k = parse(ks);
      const isVan = k.warehouseId === van;
      await applyStock(tx, {
        productId, warehouseId: k.warehouseId, quantity: delta, kind: isVan || !van ? (delta < 0 ? "OUT" : "IN") : "TRANSFER",
        owner: k.owner, ownerPartnerId: k.ownerPartnerId,
        refType: "WorkOrderItem", refId: itemId,
        note: `İş emri #${wo.orderNo} · ${item.name}${k.owner === "PARTNER" && !isVan ? " · otomatik stok transferi" : ""}${k.owner === "FIRMA" && !isVan ? " · partnerden firmaya geçti" : ""}`,
        userId,
      });
    }
  }

  // Ödünç: kalemin açık ödüncünü istenen miktara getir (kapatılmış ödünçe dokunulmaz)
  if (loanQty > 0 && wo.partnerId) {
    if (openLoan) await tx.partnerLoan.update({ where: { id: openLoan.id }, data: { quantity: loanQty, warehouseId: loanWh, partnerId: wo.partnerId } });
    else await tx.partnerLoan.create({ data: { partnerId: wo.partnerId, productId, quantity: loanQty, workOrderId: wo.id, workOrderItemId: itemId, warehouseId: loanWh } });
  } else if (openLoan) {
    await tx.partnerLoan.delete({ where: { id: openLoan.id } });
  }
}

export async function syncAllItems(tx: Tx, workOrderId: string, userId: string | null) {
  const items = await tx.workOrderItem.findMany({ where: { workOrderId, kind: "PRODUCT" }, select: { id: true } });
  for (const i of items) await syncItemStock(tx, i.id, userId);
}

export const EVENT: Record<string, string> = {
  CREATED: "Oluşturma", ASSIGNED: "Teknisyen atandı", CENTER: "Merkeze alındı", POSTPONED: "Ertelendi", CANCELLED: "İptal",
  DONE: "İş yapıldı", COMPLETED: "Tamamlandı", REOPENED: "Yeniden açıldı", EDITED: "Düzenlendi", CORRECTION: "Düzeltme",
  PAYMENT: "Tahsilat", EARNING_FIXED: "Hakediş düzeltildi", EARNING_REMOVED: "Hakediş silindi", RESCHEDULED: "Plan değişti",
  PHOTO: "Fotoğraf", INVOICE: "Fatura", LOCATION: "Konum kaydedildi", PARTNER_COLLECTED: "Partner tahsil etti", ITEM: "Kalem", COLLECTOR: "Tahsilata gönderildi",
};

/** İş emrine adresin o anki kopyası (adres sonradan değişse de iş emrinde eski hali kalır) */
export function snapshotOf(a: Record<string, unknown> | null) {
  if (!a) return undefined;
  const { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } = a;
  return { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } as Prisma.InputJsonValue;
}

/** Satış montajı: satıştaki ürünler işe "satıştan" kalemi olarak gelir (ücretsiz, değiştirilemez; stok ve ciro satışta sayılır). */
export async function addSaleItems(tx: Tx, workOrderId: string, saleId: string) {
  const lines = await tx.saleLine.findMany({ where: { saleId, productId: { not: null } }, include: { product: { select: { name: true } } } });
  const have = await tx.workOrderItem.count({ where: { workOrderId, fromSale: true } });
  if (have || !lines.length) return 0;
  await tx.workOrderItem.createMany({
    data: lines.map((l) => ({ workOrderId, kind: "PRODUCT", catalogId: l.productId, name: l.name ?? l.product?.name ?? "Ürün", quantity: l.quantity, unitPrice: 0, unitCost: null, fromSale: true })),
  });
  return lines.length;
}

/**
 * Periyodik bakım (04-periyodik-bakim.md): iş bitince (Yapıldı) hizmette periyot varsa bitiş + N ay hatırlatma.
 * Yalnız kendi müşterilerimiz (partner işi ve partner müşterisi hariç). Aynı adreste tek açık hatırlatma:
 * eskisi bu işe "dönüştü" sayılır. Aynı iş için ikinci kez çağrılırsa bir şey yapmaz.
 */
export async function scheduleMaintenance(tx: Tx, workOrderId: string) {
  const wo = await tx.workOrder.findUnique({ where: { id: workOrderId }, include: { service: true, customer: { select: { partnerId: true } } } });
  if (!wo || !wo.service.maintenanceMonths || wo.partnerId || wo.customer.partnerId) return;
  if (await tx.maintenanceReminder.count({ where: { sourceWorkOrderId: wo.id } })) return;
  const addressId = wo.targetAddressId ?? wo.addressId;
  const dueDate = addMonths(wo.doneAt ?? new Date(), wo.service.maintenanceMonths);
  await tx.maintenanceReminder.updateMany({ where: { customerId: wo.customerId, addressId, status: "OPEN" }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
  await tx.maintenanceReminder.create({ data: { customerId: wo.customerId, addressId, dueDate, sourceWorkOrderId: wo.id } });
}

/** İş yeniden açılınca bu işin açtığı bakım hatırlatması kapanır (iş tekrar bitince yenisi açılır). */
export async function undoMaintenance(tx: Tx, workOrderId: string, reason: string) {
  await tx.maintenanceReminder.updateMany({ where: { sourceWorkOrderId: workOrderId, status: "OPEN" }, data: { status: "CANCELLED", closeReason: reason, sourceWorkOrderId: null } });
}
