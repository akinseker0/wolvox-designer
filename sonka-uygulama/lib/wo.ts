import "server-only";
import type { Prisma, WoPriority, WorkOrderStatus } from "@prisma/client";
import { syncRecipeFilters } from "@/lib/device-filters";
import { userHasPermWhere } from "./perms";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { addMonths, dayStart, isoDate, n, parseDate } from "./format";
import { applyStock, mainWarehouseId, workWarehouseId } from "./ledger";
import { UserError } from "./action";

type Tx = Prisma.TransactionClient;

export const LISTS: Record<string, { title: string; statuses: WorkOrderStatus[] | null; late?: boolean; acil?: boolean; hidden?: boolean }> = {
  tum: { title: "Tüm servisler", statuses: null },
  // [Müşteri isteği, 2026-12-21] Ana sayfadaki iki ana grup: açılan iş "Bekleyen"de, biten iş "Biten servisler"de.
  // Sekme çubuğunda görünmezler (hidden); ana sayfadaki "Tümü" ve Excel buraya gelir.
  bekleyen: { title: "Bekleyen servisler (Atanmamış, Atanan, Ertelenen)", statuses: ["CENTER", "ASSIGNED", "POSTPONED"], hidden: true },
  biten: { title: "Biten servisler (Bitti ve Kapandı)", statuses: ["DONE", "COMPLETED"], hidden: true },
  // [Müşteri isteği, 2026-12-17] Acil işaretli açık işler tek yerde
  acil: { title: "Acil servis işleri", statuses: ["CENTER", "ASSIGNED", "POSTPONED"], acil: true },
  merkez: { title: "Atanmamış", statuses: ["CENTER"] },
  geciken: { title: "Geciken", statuses: ["CENTER", "ASSIGNED", "POSTPONED"], late: true },
  atanan: { title: "Atanan", statuses: ["ASSIGNED"] },
  yapilan: { title: "Bitti", statuses: ["DONE"] },
  tamamlanan: { title: "Kapandı", statuses: ["COMPLETED"] },
  ertelenen: { title: "Ertelenen", statuses: ["POSTPONED"] },
  iptal: { title: "İptal", statuses: ["CANCELLED"] },
};
export const OPEN: WorkOrderStatus[] = ["CENTER", "ASSIGNED", "POSTPONED"];

export const staffWhere = (perm: "staff.technician" | "staff.sales"): Prisma.UserWhereInput => ({
  isActive: true,
  ...userHasPermWhere(perm),
});
/** Personel süzgecinin seçenekleri: aktif teknisyen ve satıcılar, ayrıca bir işte teknisyen ya da satıcı olarak geçen herkes (ayrılmış olsa da eski işleri bulunsun) */
export const woStaff = () => db.user.findMany({
  where: { OR: [staffWhere("staff.technician"), staffWhere("staff.sales"), { techWorkOrders: { some: {} } }, { sellerWorkOrders: { some: {} } }] },
  select: { id: true, name: true, isActive: true }, orderBy: [{ isActive: "desc" }, { name: "asc" }],
});
export const technicians = () => db.user.findMany({ where: staffWhere("staff.technician"), select: { id: true, name: true }, orderBy: { name: "asc" } });
/** Satış temsilcisi seçilebilecekler: staff.sales yetkili aktif kullanıcılar (süperadmin her yetkiye sahip olduğu için dahil). */
const SALES_WHERE: Prisma.UserWhereInput = { isActive: true, OR: [userHasPermWhere("staff.sales"), { role: { code: "SUPERADMIN" } }] };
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
  if (!(await isStaff(tx, id, kind))) throw new UserError(kind === "sales" ? "Seçilen kişi satış temsilcisi değil veya pasif" : "Seçilen kişi personel değil veya pasif");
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

export type WoFilter = { tarih?: string; bas?: string; bit?: string; ilce?: string; grup?: string; atanan?: string; personel?: string; hizmet?: string; q?: string; oncelik?: string; tur?: string; sira?: string };

/** [MÜŞTERİ 10c.4] Geciken: açık işin plan (ya da randevu) günü bugünden önce. */
export function lateWhere(now = new Date()): Prisma.WorkOrderWhereInput {
  const today = dayStart(now); // [DENETİM] İstanbul günü (sunucu UTC olabilir)
  return { status: { in: OPEN }, OR: [{ scheduledAt: { lt: today } }, { scheduledAt: null, appointmentAt: { lt: today } }] };
}

export function filterWhere(f: WoFilter): Prisma.WorkOrderWhereInput {
  const and: Prisma.WorkOrderWhereInput[] = [];
  const from = parseDate(f.bas), to = parseDate(f.bit);
  const field = f.tarih === "plan" ? "scheduledAt" : f.tarih === "kayit" ? "createdAt" : f.tarih === "randevu" ? "appointmentAt" : f.tarih === "bitis" ? "doneAt" : null;
  if (field && (from || to)) and.push({ [field]: { ...(from ? { gte: from } : {}), ...(to ? { lt: new Date(to.getTime() + 86400000) } : {}) } });
  if (f.ilce) and.push({ address: { district: f.ilce } });
  if (f.grup === "SELF") and.push({ partnerId: null });
  else if (f.grup) and.push({ partnerId: f.grup });
  if (f.atanan === "NONE") and.push({ technicianId: null });
  else if (f.atanan) and.push({ technicianId: f.atanan });
  // [Müşteri isteği, 2026-12-21] Personel süzgeci: işte teknisyen ya da satıcı olarak yer alan kişi; NONE = teknisyeni atanmamış (merkez)
  if (f.personel === "NONE") and.push({ technicianId: null });
  else if (f.personel) and.push({ OR: [{ technicianId: f.personel }, { sellerId: f.personel }] });
  if (f.hizmet) and.push({ serviceId: f.hizmet });
  if (f.oncelik === "ACIL") and.push({ priority: "ACIL" });
  else if (f.oncelik === "NORMAL") and.push({ priority: { not: "ACIL" } });
  if (f.tur) and.push({ requestType: f.tur });
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const or: Prisma.WorkOrderWhereInput[] = [
      { customer: { name: { contains: q } } },
      { service: { name: { contains: q } } },
      { description: { contains: q } },
    ];
    if (digits.length >= 3) or.push({ customer: { phone: { contains: digits.replace(/^0/, "") } } });
    if (/^\d{5,8}$/.test(digits)) or.push({ orderNo: Number(digits) });
    and.push({ OR: or });
  }
  return and.length ? { AND: and } : {};
}

/**
 * Bir ürün kaleminin stok etkisini istenen duruma getirir: ürün, işin deposundan düşer (teknisyenin şubesinin deposu,
 * yoksa merkez depo; lib/ledger.ts workWarehouseId). Kalem silinince/iptal edilince aynı depoya geri döner.
 * Eskiden teknisyen araç deposundan düşen kalemlerin hareketleri, kişisel depolar kaldırıldıktan sonra işin deposunda
 * yapılmış sayılır (stokları bir kerelik oraya taşındı, lib/veriDuzelt.ts); böylece kalem değişince fark doğru depoya işlenir.
 * Partner işinde önce araçtaki partner malı kullanılır; yetmeyen kısım firma malından alınır ve
 * partnerde "Otomatik stok transferi" açıksa aynı miktar partner deposundaki partner malından merkez depoya
 * firma malı olarak geçer, kapalıysa partnere ödünç (PartnerLoan) yazılır. Firma malı da yetmezse
 * araçtaki firma stoğu eksiye düşer (Eksi stok ekranından giderilir).
 */
export async function syncItemStock(tx: Tx, itemId: string, userId: string | null, opts: { remove?: boolean } = {}) {
  const item = await tx.workOrderItem.findUnique({
    where: { id: itemId },
    include: { workOrder: { select: { id: true, technicianId: true, status: true, orderNo: true, partnerId: true, projectId: true } } },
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
  const depot = await workWarehouseId(tx, wo.technicianId);
  // Kaldırılan kişisel (araç) depolarındaki eski hareketler işin deposunda sayılır
  if (depot) {
    const old = await tx.warehouse.findMany({ where: { type: "ARAC", id: { in: [...current.keys()].map((k) => parse(k).warehouseId) } }, select: { id: true } });
    for (const w of old) for (const ks of [...current.keys()]) {
      const k = parse(ks);
      if (k.warehouseId !== w.id) continue;
      const to = key({ ...k, warehouseId: depot });
      current.set(to, (current.get(to) ?? 0) + (current.get(ks) ?? 0));
      current.delete(ks);
    }
  }
  const van = active ? depot : null;
  const qty = n(item.quantity);
  const wanted = new Map<string, number>();
  let loanQty = 0;
  let loanWh: string | null = null;
  const add = (k: K, q: number) => { if (Math.abs(q) > 0.0001) wanted.set(key(k), (wanted.get(key(k)) ?? 0) + q); };

  // [MÜŞTERİ 2026-12-25] projeye bağlı serviste malzeme önce projenin deposundan (orada bekliyorsa), kalanı her zamanki depodan
  const projWh = van && wo.projectId && !wo.partnerId ? (await tx.warehouse.findUnique({ where: { projectId: wo.projectId }, select: { id: true } }))?.id ?? null : null;
  const tracked = projWh ? !!(await tx.product.findUnique({ where: { id: productId }, select: { trackMode: true } }))?.trackMode : false;
  if (van && qty > 0) {
    if (projWh && !tracked && projWh !== van) {
      const pk: K = { warehouseId: projWh, owner: "FIRMA", ownerPartnerId: null };
      const lvl = await tx.stockLevel.findFirst({ where: { productId, warehouseId: projWh, owner: "FIRMA", ownerPartnerId: null } });
      // bu kalemin şu an projeden aldığı miktar da "elde" sayılır
      const avail = Math.max(0, n(lvl?.quantity) - (current.get(key(pk)) ?? 0));
      const fromProj = Math.round(Math.min(qty, avail) * 1000) / 1000;
      add(pk, -fromProj);
      add({ warehouseId: van, owner: "FIRMA", ownerPartnerId: null }, -(Math.round((qty - fromProj) * 1000) / 1000));
    } else if (!wo.partnerId) {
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

  // proje değişince eski projenin deposuna dönen malzeme de giriş / çıkış sayılır (aktarma değil)
  const projDepots = new Set((await tx.warehouse.findMany({ where: { projectId: { not: null }, id: { in: [...new Set([...current.keys()].map((k) => parse(k).warehouseId))] } }, select: { id: true } })).map((w) => w.id));
  for (const ks of new Set([...current.keys(), ...wanted.keys()])) {
    const delta = (wanted.get(ks) ?? 0) - (current.get(ks) ?? 0);
    if (Math.abs(delta) > 0.0001) {
      const k = parse(ks);
      const isVan = k.warehouseId === van || (!!projWh && k.warehouseId === projWh) || projDepots.has(k.warehouseId);
      await applyStock(tx, {
        productId, warehouseId: k.warehouseId, quantity: delta, kind: isVan || !van ? (delta < 0 ? "OUT" : "IN") : "TRANSFER",
        owner: k.owner, ownerPartnerId: k.ownerPartnerId,
        refType: "WorkOrderItem", refId: itemId,
        note: `Servis #${wo.orderNo} · ${item.name}${k.owner === "PARTNER" && !isVan ? " · otomatik stok transferi" : ""}${k.owner === "FIRMA" && !isVan ? " · partnerden firmaya geçti" : ""}`,
        userId,
      });
    }
  }

  await syncItemSerials(tx, itemId, active ? van : null);

  // Ödünç: kalemin açık ödüncünü istenen miktara getir (kapatılmış ödünçe dokunulmaz)
  if (loanQty > 0 && wo.partnerId) {
    if (openLoan) await tx.partnerLoan.update({ where: { id: openLoan.id }, data: { quantity: loanQty, warehouseId: loanWh, partnerId: wo.partnerId } });
    else await tx.partnerLoan.create({ data: { partnerId: wo.partnerId, productId, quantity: loanQty, workOrderId: wo.id, workOrderItemId: itemId, warehouseId: loanWh } });
  } else if (openLoan) {
    await tx.partnerLoan.delete({ where: { id: openLoan.id } });
  }
}

/** [MÜŞTERİ 7c.8] Kalemin seri / lot numaraları işin deposundan çıkar. Önce kalemin eski numara hareketleri silinir;
 *  sonra yazılı numaralardan depoda bulunanlar çıkarılır. Numaraların depoda olduğu kalemi kaydederken denetlenir (checkItemSerials). */
async function syncItemSerials(tx: Tx, itemId: string, van: string | null) {
  // van: işin deposu (eski adıyla kaldı)
  const moves = await tx.stockMovement.findMany({ where: { refType: "WorkOrderItem", refId: itemId }, select: { id: true, warehouseId: true, quantity: true }, orderBy: { createdAt: "desc" } });
  if (moves.length) await tx.stockSerialMove.deleteMany({ where: { movementId: { in: moves.map((m) => m.id) } } });
  if (!van) return;
  const item = await tx.workOrderItem.findUnique({ where: { id: itemId }, select: { catalogId: true, serials: true, quantity: true } });
  if (!item?.catalogId || !item.serials) return;
  const p = await tx.product.findUnique({ where: { id: item.catalogId }, select: { trackMode: true } });
  if (!p?.trackMode) return;
  const codes = item.serials.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  const mv = moves.find((m) => m.warehouseId === van) ?? null;
  const per = p.trackMode === "SERI" ? 1 : n(item.quantity);
  const serials = await tx.stockSerial.findMany({ where: { productId: item.catalogId, code: { in: codes } }, select: { id: true } });
  for (const s of serials) {
    const here = await tx.stockSerialMove.aggregate({ where: { serialId: s.id, warehouseId: van }, _sum: { quantity: true } });
    if (n(here._sum.quantity) + 1e-9 >= per) await tx.stockSerialMove.create({ data: { serialId: s.id, warehouseId: van, movementId: mv?.id ?? null, quantity: -per } });
  }
}

/** Kalem kaydında seri / lot denetimi: seri sayısı = miktar, numaralar işin deposunda. Hata metni döner. */
export async function checkItemSerials(c: Tx | typeof db, o: { productId: string; technicianId: string | null; serials: string; quantity: number; itemId?: string | null }): Promise<string | null> {
  const p = await c.product.findUnique({ where: { id: o.productId }, select: { trackMode: true } });
  if (!p?.trackMode) return null;
  const codes = o.serials.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  if (!codes.length) return p.trackMode === "SERI" ? "Bu ürün seri numarasıyla izleniyor; seri numaralarını yazın" : "Bu ürün lot numarasıyla izleniyor; lot numarasını yazın";
  const dup = codes.find((x, i) => codes.indexOf(x) !== i);
  if (dup) return `${dup} iki kez yazılmış`;
  if (p.trackMode === "SERI" && codes.length !== o.quantity) return `Miktar ${o.quantity}, yazılan seri numarası ${codes.length}; ikisi aynı olmalı`;
  if (p.trackMode === "LOT" && codes.length !== 1) return "Tek lot numarası yazın";
  const van = await workWarehouseId(c as Tx, o.technicianId);
  if (!van) return null;
  const own = o.itemId ? (await c.stockMovement.findMany({ where: { refType: "WorkOrderItem", refId: o.itemId }, select: { id: true } })).map((m) => m.id) : [];
  const per = p.trackMode === "SERI" ? 1 : o.quantity;
  for (const code of codes) {
    const s = await c.stockSerial.findFirst({ where: { productId: o.productId, code }, select: { id: true } });
    const here = s ? await c.stockSerialMove.aggregate({ where: { serialId: s.id, warehouseId: van, ...(own.length ? { OR: [{ movementId: null }, { movementId: { notIn: own } }] } : {}) }, _sum: { quantity: true } }) : null;
    if (n(here?._sum.quantity) + 1e-9 < per) return p.trackMode === "SERI" ? `${code} seri numarası depoda yok` : `${code} lotundan depoda yeterli yok`;
  }
  return null;
}

export async function syncAllItems(tx: Tx, workOrderId: string, userId: string | null) {
  const items = await tx.workOrderItem.findMany({ where: { workOrderId, kind: "PRODUCT" }, select: { id: true } });
  for (const i of items) await syncItemStock(tx, i.id, userId);
}

export const EVENT: Record<string, string> = {
  CREATED: "Oluşturma", ASSIGNED: "Personel atandı", CENTER: "Merkeze alındı", POSTPONED: "Ertelendi", CANCELLED: "İptal",
  DONE: "İş yapıldı", COMPLETED: "Servis kapatıldı", REOPENED: "Yeniden açıldı", EDITED: "Düzenlendi", CORRECTION: "Düzeltme",
  PAYMENT: "Tahsilat", EARNING_FIXED: "Hakediş düzeltildi", EARNING_REMOVED: "Hakediş silindi", RESCHEDULED: "Plan değişti",
  PHOTO: "Fotoğraf", STARTED: "İşe başlandı", SIGNED: "Müşteri imzaladı", SHARED: "Belge paylaşıldı", INVOICE: "Fatura", LOCATION: "Konum kaydedildi", PARTNER_COLLECTED: "Partner tahsil etti", ITEM: "Kalem", COLLECTOR: "Parayı alacak seçildi",
};

/** Servise adresin o anki kopyası (adres sonradan değişse de serviste eski hali kalır) */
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
  const wo = await tx.workOrder.findUnique({ where: { id: workOrderId }, include: { service: true, customer: { select: { partnerId: true } }, customerDevice: { select: { id: true, maintenanceMonths: true, installedAt: true } } } });
  if (!wo) return;
  await afterDeviceWork(tx, wo);
  if (wo.maintenanceContractId) return; // sözleşmeli servisin sonraki bakımını sözleşme belirler (afterDeviceWork)
  if (!wo.service.maintenanceMonths || wo.partnerId || wo.customer.partnerId) return;
  if (await tx.maintenanceReminder.count({ where: { sourceWorkOrderId: wo.id } })) return;
  const addressId = wo.targetAddressId ?? wo.addressId;
  // [MÜŞTERİ 10a.9] cihazın kendi bakım periyodu varsa o kullanılır
  const months = wo.customerDevice?.maintenanceMonths ?? wo.service.maintenanceMonths;
  const dueDate = addMonths(wo.doneAt ?? new Date(), months);
  const deviceId = wo.customerDeviceId;
  // Aynı adreste (cihaz seçiliyse aynı cihazda) tek açık hatırlatma
  await tx.maintenanceReminder.updateMany({ where: { customerId: wo.customerId, status: "OPEN", ...(deviceId ? { OR: [{ deviceId }, { addressId, deviceId: null }] } : { addressId }) }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
  await tx.maintenanceReminder.create({ data: { customerId: wo.customerId, addressId, dueDate, sourceWorkOrderId: wo.id, deviceId, contractId: wo.maintenanceContractId } });
}

/**
 * [MÜŞTERİ 10a.7, 10b.22] İş yapılınca cihaz kartı güncellenir: kurulum tarihi boşsa dolar (montaj / kurulum işi),
 * işte kullanılan ürün cihazın bir bileşeniyse (ör. sediment filtre) son değişim ve sıradaki değişim tarihi ilerler,
 * iş bir bakım sözleşmesindense sözleşmenin gelecek bakım tarihi ilerler. Aynı iş için tekrar çağrılırsa aynı sonucu verir.
 */
async function afterDeviceWork(tx: Tx, wo: { id: string; addressId: string | null; doneAt: Date | null; customerDeviceId: string | null; requestType: string; maintenanceContractId: string | null; service: { name: string }; customerDevice: { id: string; installedAt: Date | null } | null }) {
  const at = wo.doneAt ?? new Date();
  if (wo.customerDevice) {
    if (!wo.customerDevice.installedAt && (wo.requestType === "KURULUM" || /montaj|kurulum/i.test(wo.service.name))) {
      await tx.customerDevice.update({ where: { id: wo.customerDevice.id }, data: { installedAt: at } });
      await syncRecipeFilters(tx, wo.customerDevice.id); // [MÜŞTERİ 2026-12-24] reçetedeki filtreler ve kurulumdan değişim tarihleri
    }
    const used = await tx.workOrderItem.findMany({ where: { workOrderId: wo.id, kind: "PRODUCT", catalogId: { not: null }, OR: [{ result: null }, { result: "DONE" }] }, select: { catalogId: true } });
    const ids = [...new Set(used.map((u) => u.catalogId!))];
    if (ids.length) {
      for (const c of await tx.deviceComponent.findMany({ where: { deviceId: wo.customerDevice.id, active: true, productId: { in: ids } } })) {
        if (c.lastWorkOrderId === wo.id) continue;
        await tx.deviceComponent.update({ where: { id: c.id }, data: { lastChangedAt: at, lastWorkOrderId: wo.id, nextDueAt: c.periodMonths ? addMonths(at, c.periodMonths) : null } });
      }
    }
  }
  if (wo.maintenanceContractId) {
    const k = await tx.maintenanceContract.findUnique({ where: { id: wo.maintenanceContractId }, select: { id: true, customerId: true, addressId: true, status: true, periodMonths: true, endDate: true } });
    if (k?.status === "AKTIF" && !(await tx.maintenanceReminder.count({ where: { sourceWorkOrderId: wo.id, contractId: k.id } }))) {
      const next = addMonths(at, k.periodMonths);
      const due = k.endDate && next > k.endDate ? null : next;
      await tx.maintenanceContract.update({ where: { id: k.id }, data: { nextDueAt: due } });
      // sözleşmenin açık hatırlatması bu işle karşılandı; sıradaki bakım için yenisi açılır (Periyodik bakım listesinde görünür)
      await tx.maintenanceReminder.updateMany({ where: { contractId: k.id, status: "OPEN" }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
      if (due) await tx.maintenanceReminder.create({ data: { customerId: k.customerId, addressId: k.addressId ?? wo.addressId, dueDate: due, sourceWorkOrderId: wo.id, deviceId: wo.customerDeviceId, contractId: k.id, note: "Bakım sözleşmesi" } });
    }
  }
}

/** İş yeniden açılınca bu işin açtığı bakım hatırlatması kapanır (iş tekrar bitince yenisi açılır). */
export async function undoMaintenance(tx: Tx, workOrderId: string, reason: string) {
  const own = await tx.maintenanceReminder.findMany({ where: { sourceWorkOrderId: workOrderId, status: "OPEN", contractId: { not: null } }, select: { contractId: true } });
  await tx.maintenanceReminder.updateMany({ where: { sourceWorkOrderId: workOrderId, status: "OPEN" }, data: { status: "CANCELLED", closeReason: reason, sourceWorkOrderId: null } });
  // bakım sözleşmesinin işiyse sözleşmenin gelecek bakım tarihi iş yapılmadan önceki tarihe döner ve açık hatırlatması yeniden açılır
  for (const contractId of new Set(own.map((r) => r.contractId!))) {
    const k = await tx.maintenanceContract.findUnique({ where: { id: contractId }, include: { devices: { select: { deviceId: true }, take: 1 } } });
    if (!k || k.status !== "AKTIF") continue;
    const before = await tx.maintenanceReminder.findFirst({ where: { contractId, convertedWorkOrderId: workOrderId }, orderBy: { dueDate: "desc" }, select: { dueDate: true } });
    const due = before?.dueDate ?? k.nextDueAt;
    await tx.maintenanceContract.update({ where: { id: k.id }, data: { nextDueAt: due } });
    if (due && !(await tx.maintenanceReminder.count({ where: { contractId, status: "OPEN" } })))
      await tx.maintenanceReminder.create({ data: { customerId: k.customerId, addressId: k.addressId, dueDate: due, contractId, deviceId: k.devices[0]?.deviceId ?? null, note: "Bakım sözleşmesi" } });
  }
}
