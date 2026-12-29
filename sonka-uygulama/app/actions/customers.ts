"use server";
import { cariDocNo } from "@/lib/doc-counter";
import { syncRecipeFilters } from "@/lib/device-filters";
import { normHead } from "@/lib/colMap";
import { actionAt } from "@/lib/actionTime";
import { withFloor } from "@/lib/numbering";
import { splitAddressText } from "@/lib/addressText";
import { geocodeAddress, geocodeLater } from "@/lib/geocode";
import { allow } from "@/lib/rateLimit";
// Müşteri işlemleri (01-musteriler.md, 23-arayuz-kodu-bulgulari.md: customer-form, customer-card)
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can, requirePerm, type CurrentUser } from "@/lib/auth";
import { OPEN } from "@/lib/wo";
import { audit, diff } from "@/lib/audit";
import { attempt, done, fail, failKeep } from "@/lib/action";
import { bool, normPhone, optNum, optStr, str, parseDate, num } from "@/lib/format";
import { readAddress, readPlacePin } from "@/components/address";
import { readDevice } from "@/lib/device";
import { FEATURES } from "@/lib/features";
import { resolveGroup, cleanCode, loadGroupOptions } from "@/lib/customerGroups";
import { phoneError } from "@/lib/phoneCheck";

function customerFields(fd: FormData) {
  // Partner modülü kapalıyken alan gelmeyebilir: kendi müşterimiz
  const group = str(fd, "partnerId") || (FEATURES.partner ? "" : "SELF");
  // Kurumsal / bireysel seçimi kalktı (müşteri isteği, 2026-12-24): alan, unvandan ya da 10 haneli vergi numarasından türetilir
  const companyTitle = optStr(fd, "companyTitle");
  const taxNumber = optStr(fd, "taxNumber");
  return {
    name: str(fd, "name"),
    partnerId: group && group !== "SELF" ? group : null,
    phone: normPhone(optStr(fd, "phone")),
    phone2: normPhone(optStr(fd, "phone2")),
    email: optStr(fd, "email"),
    isCompany: !!companyTitle || (taxNumber ?? "").replace(/\D/g, "").length === 10,
    companyTitle,
    taxNumber,
    taxOffice: optStr(fd, "taxOffice"),
    nationalId: optStr(fd, "nationalId"),
    notesText: optStr(fd, "notes"),
    ...cariType(fd),
    ...cariTerms(fd),
  };
}

/** [WOLVOX] Cari türü: müşteri, tedarikçi ya da ikisi. Alan formda yoksa kayıttaki değer korunur. */
function cariType(fd: FormData): { isCustomer?: boolean; isSupplier?: boolean } {
  const t = str(fd, "cariType");
  if (t === "TEDARIKCI") return { isCustomer: false, isSupplier: true };
  if (t === "IKISI") return { isCustomer: true, isSupplier: true };
  if (t === "MUSTERI") return { isCustomer: true, isSupplier: false };
  return {};
}

/** [WOLVOX] CARI.VADE_GUN / ISKONTO_ORAN / DOVIZ_BIRIMI. Alan formda yoksa kayıttaki değer korunur. */
function cariTerms(fd: FormData): { dueDays?: number | null; discountRate?: number | null; currency?: string; isEmployee?: boolean; priceListId?: string | null } {
  if (!fd.has("currency")) return {};
  const due = optNum(fd, "dueDays"), disc = optNum(fd, "discountRate");
  const cur = str(fd, "currency");
  return {
    dueDays: due == null ? null : Math.max(0, Math.min(3650, Math.round(due))),
    discountRate: disc == null ? null : Math.max(0, Math.min(100, disc)),
    currency: ["TRY", "USD", "EUR", "GBP"].includes(cur) ? cur : "TRY",
    isEmployee: bool(fd, "isEmployee"),
    ...(fd.has("priceListId") ? { priceListId: str(fd, "priceListId") || null } : {}),
  };
}

/** [WOLVOX] CARI.GRUBU / ARA_GRUBU / ALT_GRUBU ve OZEL_KODU1-3. Alan formda yoksa kayıttaki değer korunur. */
async function groupFields(fd: FormData) {
  if (!fd.has("customerGroupId")) return {};
  const g = await resolveGroup(db, str(fd, "customerGroupId") || null);
  if (!g) return null;
  return { ...g, specialCode1: cleanCode(optStr(fd, "specialCode1")), specialCode2: cleanCode(optStr(fd, "specialCode2")), specialCode3: cleanCode(optStr(fd, "specialCode3")) };
}

/** Telefon ve 2. telefon hane denetimi (lib/phoneCheck): hatalıysa mesaj. Düzenlemede değişmeyen numara
 *  denetlenmez; eski kayıtlar (ör. + olmadan yazılmış yurt dışı numarası) başka alan düzeltilirken engellenmez. */
const phonesError = (fd: FormData, before?: { phone: string | null; phone2: string | null }) => {
  // Düzenleme formu kayıtlı numarayı başına 0 koyarak gösterir ("123" → "0123")
  const same = (k: "phone" | "phone2") => { const d = str(fd, k).replace(/\D/g, ""); return !!before && (normPhone(d) === before[k] || d.replace(/^0/, "") === (before[k] ?? "")); };
  const check = (k: "phone" | "phone2", label?: string) => (same(k) ? null : phoneError(str(fd, k), label));
  return check("phone") ?? check("phone2", "2. telefon");
};

/** Aynı telefonda başka müşteri var mı (Sonka'da kırmızı uyarı) */
async function findSimilarCustomers(phone: string | null, exceptId?: string) {
  if (!phone) return null;
  return db.customer.findFirst({ where: { deletedAt: null, id: exceptId ? { not: exceptId } : undefined, OR: [{ phone }, { phone2: phone }] }, select: { id: true, name: true } });
}

export async function createCustomer(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const g = await groupFields(fd);
  if (!g) return failKeep("Seçilen müşteri grubu bulunamadı; listeyi yenileyip yeniden seçin", fd);
  const f = { ...customerFields(fd), ...g };
  if (!f.name) return failKeep("Ad soyad / unvan zorunlu", fd);
  const phErr = phonesError(fd);
  if (phErr) return failKeep(phErr, fd);
  if (FEATURES.partner && !str(fd, "partnerId")) return failKeep("Müşteri grubunu seçin", fd);
  const dup = await findSimilarCustomers(f.phone);
  if (dup && !bool(fd, "allowDuplicate")) return failKeep(`Bu telefon "${dup.name}" müşterisinde kayıtlı. Yine de kaydetmek için "Aynı telefonla kaydet" kutusunu işaretleyin.`, fd);
  const addr = readAddress(fd);
  const pin = readPlacePin(fd);
  const deviceName = optStr(fd, "deviceName");
  const c = await db.$transaction(async (tx) => {
    const last = await tx.customer.findFirst({ where: { customerNo: { not: null } }, orderBy: { customerNo: "desc" }, select: { customerNo: true } });
    return tx.customer.create({
      data: {
        ...f, customerNo: await withFloor(tx, "customerNo", (last?.customerNo ?? 0) + 1), createdAt: actionAt(),
        addresses: addr.city && addr.district ? { create: { ...addr, isPrimary: true, ...(pin ?? { geoPrecision: "NONE" }) } } : undefined,
        devices: deviceName ? { create: { label: deviceName } } : undefined,
      },
    });
  });
  await audit(me, "CREATE", "Customer", { entityId: c.id, label: c.name, customerId: c.id });
  if (!pin) geocodeLater((await db.customerAddress.findMany({ where: { customerId: c.id }, select: { id: true } })).map((x) => x.id));
  const back = str(fd, "back");
  if (back === "wo") redirect(`/is-emirleri/yeni?customerId=${c.id}`);
  if (back === "sale") redirect(`/satis/yeni?customerId=${c.id}`);
  return done("Müşteri kaydedildi", `/musteriler/${c.id}`);
}

export async function updateCustomer(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  const before = await db.customer.findUniqueOrThrow({ where: { id }, include: { addresses: { where: { isPrimary: true } } } });
  const g = await groupFields(fd);
  if (!g) return failKeep("Seçilen müşteri grubu bulunamadı; listeyi yenileyip yeniden seçin", fd);
  const f = { ...customerFields(fd), ...g };
  if (!f.name) return failKeep("Ad soyad / unvan zorunlu", fd);
  const phErr = phonesError(fd, before);
  if (phErr) return failKeep(phErr, fd);
  const dup = await findSimilarCustomers(f.phone, id);
  if (dup && !bool(fd, "allowDuplicate")) return failKeep(`Bu telefon "${dup.name}" müşterisinde kayıtlı. Yine de kaydetmek için "Aynı telefonla kaydet" kutusunu işaretleyin.`, fd);
  const addr = readAddress(fd);
  const addrId = await db.$transaction(async (tx) => {
    await tx.customer.update({ where: { id }, data: f });
    const prim = before.addresses[0];
    if (!addr.city || !addr.district) return null;
    if (prim) {
      const moved = (["city", "district", "neighborhood", "avenue", "street", "buildingNo"] as const).some((k) => (prim[k] ?? null) !== (addr[k] ?? null));
      await tx.customerAddress.update({ where: { id: prim.id }, data: { ...addr, ...(moved && prim.geoSource !== "TECHNICIAN" ? { geoSource: null, geoPrecision: "NONE" as const } : {}) } });
      return moved ? prim.id : null;
    }
    return (await tx.customerAddress.create({ data: { ...addr, customerId: id, isPrimary: true } })).id;
  });
  geocodeLater([addrId]);
  const labels = { name: "Ad soyad", phone: "Telefon", phone2: "İkinci telefon", email: "E-posta", partnerId: "Müşteri grubu", taxNumber: "Vergi no", taxOffice: "Vergi dairesi", nationalId: "TC kimlik no", notesText: "Not", isCompany: "Kurumsal", companyTitle: "Firma unvanı", isCustomer: "Müşteri", isSupplier: "Tedarikçi", dueDays: "Vade (gün)", discountRate: "İskonto %", currency: "Döviz", isEmployee: "Personel carisi", priceListId: "Fiyat listesi", groupId: "Grup", midGroupId: "Ara grup", subGroupId: "Alt grup", specialCode1: "Özel kod 1", specialCode2: "Özel kod 2", specialCode3: "Özel kod 3" };
  // grup alanları kimlik yerine adla yazılsın
  const changes = diff(before as never, f, labels);
  const gIds = changes.filter((x) => /groupId$/i.test(x.field)).flatMap((x) => [x.before, x.after]).filter((x): x is string => !!x);
  if (gIds.length) {
    const names = new Map((await db.customerGroup.findMany({ where: { id: { in: gIds } }, select: { id: true, name: true } })).map((x) => [x.id, x.name]));
    for (const x of changes) if (/groupId$/i.test(x.field)) { x.before = x.before ? names.get(String(x.before)) ?? x.before : null; x.after = x.after ? names.get(String(x.after)) ?? x.after : null; }
  }
  await audit(me, "UPDATE", "Customer", { entityId: id, label: f.name, customerId: id, changes });
  return done("Müşteri güncellendi", `/musteriler/${id}`);
}

/** Servis, satış, kiralama, proje, teklif, fatura veya ödeme linki olan müşteri silinemez (para ve belge bütünlüğü).
 *  Cihaz, adres, not, bakım hatırlatması, görev ve arama listesi kayıtları birlikte silinir; santral aramaları ve SMS geçmişi
 *  numarayla kalır, yalnız müşteri bağı kaldırılır. */
export async function deleteCustomer(fd: FormData) {
  const me = await requirePerm("customers.delete");
  const id = str(fd, "id");
  const c = await db.customer.findUnique({ where: { id }, include: { _count: { select: { workOrders: true, sales: true, rentals: true, projects: true, quotes: true, invoices: true, paymentLinks: true, accountMovements: true, externalServices: true, cheques: true, salesOrders: true, waybills: true, maintContracts: true, purchaseOrders: true } } } });
  if (!c || c.deletedAt) return fail("Müşteri bulunamadı");
  const k = c._count;
  const why = [k.workOrders && `${k.workOrders} servis`, k.sales && `${k.sales} satış`, k.rentals && `${k.rentals} kiralama`, k.projects && `${k.projects} proje`, k.quotes && `${k.quotes} teklif`, k.invoices && `${k.invoices} fatura`, k.paymentLinks && `${k.paymentLinks} ödeme linki`, k.accountMovements && `${k.accountMovements} cari hareket`, k.externalServices && `${k.externalServices} dış servis`, k.cheques && `${k.cheques} çek / senet`, k.salesOrders && `${k.salesOrders} sipariş`, k.waybills && `${k.waybills} irsaliye`, k.maintContracts && `${k.maintContracts} bakım sözleşmesi`, k.purchaseOrders && `${k.purchaseOrders} satın alma siparişi`].filter(Boolean);
  if (why.length) return fail(`Bu müşterinin ${why.join(", ")} kaydı var; silinemez (kasa, belge ve hakediş bütünlüğü).`);
  await attempt(async () => {
    await db.$transaction([
      db.maintenanceReminder.deleteMany({ where: { customerId: id } }),
      db.task.deleteMany({ where: { customerId: id } }),
      db.callTask.deleteMany({ where: { customerId: id } }),
      db.call.updateMany({ where: { customerId: id }, data: { customerId: null } }),
      db.clickToCall.updateMany({ where: { customerId: id }, data: { customerId: null } }),
      db.smsLog.updateMany({ where: { customerId: id }, data: { customerId: null } }),
      db.lead.updateMany({ where: { customerId: id }, data: { customerId: null } }),
      db.priceList.deleteMany({ where: { customerId: id } }),
      db.customer.delete({ where: { id } }),
    ]);
  });
  await audit(me, "DELETE", "Customer", { entityId: id, label: c.name, customerId: id });
  return done("Müşteri silindi", "/musteriler/sorgula");
}

/**
 * Müşteri düzenleme yetkisi olmayan teknisyen yalnız kendisine atanmış açık işin (ya da tahsilata gönderildiği işin)
 * müşterisine / adresine dokunabilir; başka müşterilere not yazamaz, konumlarını değiştiremez.
 */
async function customerTouchable(me: CurrentUser, t: { customerId?: string; addressId?: string }): Promise<boolean> {
  if (can(me, "customers.edit")) return true;
  if (t.customerId && can(me, "workorders.viewAll")) return true;
  if (!can(me, "workorders.own") || !(t.customerId || t.addressId)) return false;
  const n = await db.workOrder.count({
    where: {
      ...(t.customerId ? { customerId: t.customerId } : { addressId: t.addressId }),
      OR: [{ technicianId: me.id, status: { in: OPEN } }, { collectorId: me.id }],
    },
  });
  return n > 0;
}

export async function addCustomerNote(fd: FormData) {
  const me = await requirePerm("customers.edit", "workorders.own", "workorders.viewAll");
  const customerId = str(fd, "customerId");
  const text = str(fd, "text");
  if (!text) return fail("Not boş olamaz");
  if (!(await customerTouchable(me, { customerId }))) return fail("Bu müşteriye not ekleme yetkiniz yok");
  const note = await db.customerNote.create({ data: { customerId, authorId: me.id, text, createdAt: actionAt() } });
  await audit(me, "CREATE", "CustomerNote", { entityId: note.id, label: text.slice(0, 60), customerId });
  return done();
}

/** Notu yalnız sistem yöneticisi düzeltir / siler (01-musteriler.md) */
export async function deleteCustomerNote(fd: FormData) {
  const me = await requirePerm("customers.edit");
  if (!me.isSuper) return fail("Notu yalnız sistem yöneticisi silebilir");
  const id = str(fd, "id");
  const n = await db.customerNote.delete({ where: { id } });
  await audit(me, "DELETE", "CustomerNote", { entityId: id, label: n.text.slice(0, 60), customerId: n.customerId });
  return done();
}

export async function updateCustomerNote(fd: FormData) {
  const me = await requirePerm("customers.edit", "workorders.own", "workorders.viewAll");
  if (!me.isSuper) return fail("Notu yalnız sistem yöneticisi düzeltebilir");
  const id = str(fd, "id");
  const text = str(fd, "text");
  if (!text) return fail("Not boş olamaz");
  const before = await db.customerNote.findUnique({ where: { id } });
  if (!before) return fail("Not bulunamadı");
  if (before.text === text) return done();
  await db.customerNote.update({ where: { id }, data: { text } });
  await audit(me, "UPDATE", "CustomerNote", { entityId: id, label: text.slice(0, 60), customerId: before.customerId, changes: [{ field: "text", before: before.text, after: text }] });
  return done("Not düzeltildi");
}

export async function addCustomerDevice(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const customerId = str(fd, "customerId");
  const label = str(fd, "label");
  if (!label) return fail("Cihaz adı yazın");
  let serialNo = optStr(fd, "serialNo");
  if (bool(fd, "autoSerial") || serialNo === "OTOMATIK") serialNo = generateDeviceSerial();
  if (!(await db.customer.count({ where: { id: customerId, deletedAt: null } }))) return fail("Müşteri bulunamadı");
  return attempt(async () => {
    const product = await db.product.findFirst({ where: { name: label, deletedAt: null }, select: { id: true } });
    const dev = await db.customerDevice.create({ data: { customerId, label, serialNo, productId: product?.id ?? null, ...(await readDevice(fd, customerId)) } });
    await db.$transaction((tx) => syncRecipeFilters(tx, dev.id)); // [MÜŞTERİ 2026-12-24] reçetedeki filtreler
    await audit(me, "CREATE", "CustomerDevice", { entityId: dev.id, label, customerId });
    return done("Cihaz eklendi", fd.get("openCard") === "on" ? `/musteriler/cihaz/${dev.id}` : undefined);
  });
}

function generateDeviceSerial() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `SN${ymd}${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export async function deleteCustomerDevice(fd: FormData) {
  const me = await requirePerm("customers.deleteSub");
  const id = str(fd, "id");
  const used = await db.workOrder.count({ where: { customerDeviceId: id } });
  const dev = await db.customerDevice.findUniqueOrThrow({ where: { id } });
  if (used) await db.workOrder.updateMany({ where: { customerDeviceId: id }, data: { customerDeviceId: null } });
  await db.customerDevice.delete({ where: { id } });
  await audit(me, "DELETE", "CustomerDevice", { entityId: id, label: dev.label, customerId: dev.customerId });
  return done("Cihaz silindi", `/musteriler/${dev.customerId}#cihazlar`);
}

export async function updateCustomerAddress(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const customerId = str(fd, "customerId");
  const id = optStr(fd, "id");
  const addr = readAddress(fd);
  if (!addr.city || !addr.district) return fail("İl ve ilçe zorunlu");
  const label = optStr(fd, "label");
  const pin = readPlacePin(fd);
  let addrId = id;
  if (id) await db.customerAddress.update({ where: { id }, data: { ...addr, label, ...(pin ?? {}) } });
  else {
    const hasPrimary = await db.customerAddress.count({ where: { customerId, isPrimary: true, deletedAt: null } });
    addrId = (await db.customerAddress.create({ data: { ...addr, label, customerId, isPrimary: hasPrimary === 0, ...(pin ?? {}) } })).id;
  }
  if (!pin) geocodeLater([addrId]);
  await audit(me, id ? "UPDATE" : "CREATE", "CustomerAddress", { entityId: id, label: label ?? "Adres", customerId });
  return done(id ? "Adres güncellendi" : "Adres eklendi");
}

/** Silinen adres eski işlerde görünmeye devam eder (soft-delete) */
export async function removeCustomerAddress(fd: FormData) {
  const me = await requirePerm("customers.deleteSub");
  const id = str(fd, "id");
  const a = await db.customerAddress.findUniqueOrThrow({ where: { id } });
  if (a.isPrimary) return fail("Ana adres silinemez; önce başka bir adresi ana adres yapın");
  await db.customerAddress.update({ where: { id }, data: { deletedAt: new Date() } });
  await audit(me, "DELETE", "CustomerAddress", { entityId: id, label: a.label ?? "Adres", customerId: a.customerId });
  return done("Adres silindi");
}

/** "Adresten bul": adres metninden konumu yeniden bulur (elle kaydedilen konumun yerine geçer). */
export async function locateAddress(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  if (!(await allow(`geo:user:${me.id}`, 30, 60_000))) return fail("Çok sık istendi; bir dakika sonra deneyin");
  const h = await geocodeAddress(id, true);
  if (!h) return fail("Bu adres haritada bulunamadı; konumu haritadan elle seçin");
  const a = await db.customerAddress.findUniqueOrThrow({ where: { id } });
  await audit(me, "UPDATE", "CustomerAddress", { entityId: id, label: "Konum adresten bulundu", customerId: a.customerId });
  return done(h.precision === "EXACT" ? "Konum bulundu" : "Yaklaşık konum bulundu (bina düzeyinde değil)");
}

/** Haritada konum: elle seçilen ya da teknisyenin "Buradayım" düğmesiyle yazılan konum. */
export async function saveAddressPin(fd: FormData) {
  const me = await requirePerm("customers.edit", "workorders.own");
  const id = str(fd, "id");
  const lat = num(fd, "lat"), lng = num(fd, "lng");
  if (!lat || !lng) return fail("Haritada bir nokta seçin");
  if (!(await customerTouchable(me, { addressId: id }))) return fail("Bu adresin konumunu değiştirme yetkiniz yok");
  const a = await db.customerAddress.update({ where: { id }, data: { lat, lng, geoPrecision: "EXACT", geoSource: "MANUAL" } });
  await audit(me, "UPDATE", "CustomerAddress", { entityId: id, label: "Konum kaydedildi", customerId: a.customerId });
  return done("Konum kaydedildi");
}

export async function setPrimaryAddress(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  const a = await db.customerAddress.findUniqueOrThrow({ where: { id } });
  await audit(me, "UPDATE", "CustomerAddress", { entityId: id, label: `${a.label ?? "Adres"} ana adres yapıldı`, customerId: a.customerId });
  await db.$transaction([
    db.customerAddress.updateMany({ where: { customerId: a.customerId }, data: { isPrimary: false } }),
    db.customerAddress.update({ where: { id }, data: { isPrimary: true } }),
  ]);
  return done("Ana adres değişti");
}

/** Toplu ekle: kayıtlı telefonlar atlanır (01-musteriler.md) */
export async function bulkCreateCustomers(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const group = str(fd, "partnerId") || (FEATURES.partner ? "" : "SELF");
  if (!group) return fail("Müşteri grubunu seçin");
  let rows: { firma: string; ad: string; tel: string; tel2: string; adres: string; ilce: string; il: string; aciklama: string; grup?: string; ok1?: string; ok2?: string; ok3?: string;
    kod?: string; eposta?: string; vergiDairesi?: string; vergiNo?: string; tckn?: string; tur?: string; bakiye?: number }[] = [];
  try { rows = JSON.parse(str(fd, "rows")); } catch { return fail("Dosya okunamadı"); }
  if (!Array.isArray(rows) || rows.length === 0) return fail("Eklenecek satır yok");
  if (rows.length > 5000) return fail("Bir seferde en çok 5000 satır eklenebilir");
  const partnerId = group === "SELF" ? null : group;
  // [2026-12-23] Açılış bakiyesi (Wolvox'tan aktarım): bakiye > 0 cari bize borçlu, < 0 biz cariye borçluyuz
  const openingRaw = str(fd, "openingDate");
  const openingDate = /^\d{4}-\d{2}-\d{2}$/.test(openingRaw) ? new Date(`${openingRaw}T12:00:00+03:00`) : null;
  if (rows.some((r) => Number(r.bakiye)) && (!openingDate || Number.isNaN(+openingDate))) return fail("Açılış bakiyesi tarihini seçin");
  // açılış bakiyesi cari harekettir; Cari hareketler ekranındaki izin gerekir
  if (rows.some((r) => Number(r.bakiye)) && !can(me, "cari.manage")) return fail("Açılış bakiyesi yazmak için \"Cari hareket gir\" izni gerekir; bakiye sütununu boş bırakıp yeniden yükleyin");
  const all = await db.customer.findMany({ where: { deletedAt: null }, select: { id: true, phone: true, phone2: true, taxNumber: true, nationalId: true } });
  const existing = new Set(all.flatMap((c) => [c.phone, c.phone2]).filter(Boolean) as string[]);
  // var olan cari: telefonu ya da vergi / TC no aynı olan (yeniden açılmaz; açılış bakiyesi yoksa yazılır)
  const byKey = new Map<string, string>();
  for (const c of all) for (const k of [c.phone, c.phone2, c.taxNumber && `v:${c.taxNumber}`, c.nationalId && `t:${c.nationalId}`]) if (k) byKey.set(k, c.id);
  // [WOLVOX] Excel'den cari aktarımında grup ve özel kod sütunları (TK_ExcelCariF): grup tanımdaki adla ya da "Üst › Alt" yoluyla eşleşir
  const gOpts = await loadGroupOptions(db);
  const gKey = (x: string) => x.toLocaleLowerCase("tr").split(/\s*[›>/\\]\s*/).map((p) => p.trim()).filter(Boolean).join("›");
  const byPath = new Map(gOpts.map((g) => [gKey(g.path), g.id]));
  const byName = new Map<string, string | null>();
  for (const g of gOpts) { const k = gKey(g.name); byName.set(k, byName.has(k) ? null : g.id); } // aynı ad iki yerde varsa yalnız yolla eşleşir
  const defaultGroup = str(fd, "defaultGroupId") || null;
  const groupCache = new Map<string, Awaited<ReturnType<typeof resolveGroup>>>();
  const groupOf = async (id: string | null) => {
    if (!id) return { groupId: null, midGroupId: null, subGroupId: null };
    if (!groupCache.has(id)) groupCache.set(id, await resolveGroup(db, id));
    return groupCache.get(id) ?? { groupId: null, midGroupId: null, subGroupId: null };
  };
  let unknownGroup = 0;
  const last = await db.customer.aggregate({ _max: { customerNo: true } });
  let no = (await withFloor(db, "customerNo", (last._max.customerNo ?? 0) + 1)) - 1;
  let added = 0, skipped = 0, opened = 0, openSkipped = 0, badTax = 0;
  const toGeocode: string[] = [];
  const opening = async (customerId: string, bal: number, kod: string) => {
    if (!openingDate || !(Math.abs(bal) >= 0.005)) return;
    if (await db.accountMovement.findFirst({ where: { customerId, kind: "ACILIS" }, select: { id: true } })) { openSkipped++; return; }
    await db.$transaction(async (tx) => {
      await tx.accountMovement.create({ data: {
        customerId, date: openingDate, debit: bal > 0 ? Math.round(bal * 100) / 100 : 0, credit: bal < 0 ? Math.round(-bal * 100) / 100 : 0,
        kind: "ACILIS", auto: false, docNo: await cariDocNo(tx, null), note: `Açılış bakiyesi (Excel)${kod ? ` · önceki kod ${kod.slice(0, 30)}` : ""}`, userId: me.id,
      } });
    });
    opened++;
  };
  for (const r of rows) {
    const firma = String(r.firma || "").trim();
    const name = String(firma && !r.ad ? firma : r.ad || firma || "").trim();
    if (!name) { skipped++; continue; }
    const phone = normPhone(r.tel), phone2 = normPhone(r.tel2);
    const vkn = String(r.vergiNo ?? "").replace(/\D/g, ""), tc = String(r.tckn ?? "").replace(/\D/g, "");
    const taxNumber = vkn.length === 10 ? vkn : null;
    const nationalId = tc.length === 11 ? tc : vkn.length === 11 ? vkn : null;
    if ((vkn && vkn.length !== 10 && vkn.length !== 11) || (tc && tc.length !== 11)) badTax++;
    const bal = Number(r.bakiye) || 0;
    const kod = String(r.kod ?? "").trim();
    // Vergi no'lu firma: faturada alıcı adı ticari ünvan olmalı; ad soyadı yetkili kişi olarak eklenir
    const asFirm = !!firma && !!taxNumber;
    const cariName = asFirm ? firma : name;
    const known = (phone && byKey.get(phone)) || (phone2 && byKey.get(phone2)) || (taxNumber && byKey.get(`v:${taxNumber}`)) || (nationalId && byKey.get(`t:${nationalId}`)) || null;
    if (known) { await opening(known, bal, kod); skipped++; continue; }
    if ((phone && existing.has(phone)) || (phone2 && existing.has(phone2))) { skipped++; continue; }
    const city = String(r.il || "").trim(), district = String(r.ilce || "").trim();
    const gText = String(r.grup ?? "").trim();
    let gId: string | null = defaultGroup;
    if (gText) { gId = byPath.get(gKey(gText)) ?? byName.get(gKey(gText)) ?? null; if (!gId) unknownGroup++; }
    const created = await db.customer.create({
      data: {
        customerNo: ++no, name: cariName, partnerId, phone, phone2,
        ...(asFirm && r.ad ? { contacts: { create: { name: String(r.ad).trim().slice(0, 120), isPrimary: true, phone } } } : {}),
        notesText: [r.aciklama?.trim(), kod ? `Önceki program cari kodu: ${kod.slice(0, 30)}` : null].filter(Boolean).join("\n") || null,
        email: String(r.eposta ?? "").trim().slice(0, 120) || null, taxNumber, nationalId, taxOffice: String(r.vergiDairesi ?? "").trim().slice(0, 120) || null,
        ...(/tedarik|satici|saglayici|her ?ikisi/.test(normHead(r.tur ?? "")) ? { isSupplier: true, isCustomer: !/^(tedarik|satici|saglayici)/.test(normHead(r.tur ?? "")) } : {}),
        ...(await groupOf(gId)), specialCode1: cleanCode(String(r.ok1 ?? "")), specialCode2: cleanCode(String(r.ok2 ?? "")), specialCode3: cleanCode(String(r.ok3 ?? "")),
        isCompany: (!!firma && !!r.ad) || !!taxNumber, companyTitle: firma && (r.ad || asFirm) ? firma : null,
        addresses: { create: { isPrimary: true, city: city || "—", district: district || "—", ...splitAddressText(String(r.adres || "").trim()) } },
      },
      select: { id: true, addresses: { select: { id: true } } },
    });
    if (city && district) toGeocode.push(...created.addresses.map((a) => a.id));
    if (phone) { existing.add(phone); byKey.set(phone, created.id); }
    if (taxNumber) byKey.set(`v:${taxNumber}`, created.id);
    if (nationalId) byKey.set(`t:${nationalId}`, created.id);
    await opening(created.id, bal, kod);
    added++;
  }
  await audit(me, "BULK_CREATE", "Customer", { label: `Toplu cari ekleme${opened ? ` · ${opened} açılış bakiyesi` : ""}`, count: added });
  geocodeLater(toGeocode);
  return done(`${added} cari eklendi${skipped ? `, ${skipped} satır zaten kayıtlı olduğu için atlandı` : ""}${opened ? `, ${opened} açılış bakiyesi yazıldı` : ""}${openSkipped ? `; ${openSkipped} caride açılış bakiyesi zaten vardı, yazılmadı` : ""}${badTax ? `; ${badTax} satırda vergi / TC no hane sayısı yanlış, boş bırakıldı` : ""}${unknownGroup ? `; ${unknownGroup} satırın grubu tanımlı olmadığı için boş kaldı` : ""}`, "/musteriler/sorgula");
}

/** Numara ile ara: kayıtsız numarada hızlı kayıt (15 "/santral/ara"). Ad zorunlu; il ve ilçe girilirse adres açılır,
 *  girilmezse adres metni nota eklenir. Kayıttan sonra aynı sayfaya döner; orada "Müşteri kartı" ve "Servis aç" çıkar. */
export async function quickCreateCustomer(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const name = str(fd, "name");
  const phone = normPhone(optStr(fd, "phone"));
  if (!name) return fail("Ad soyad / unvan zorunlu");
  const phErr = phoneError(str(fd, "phone"), "Numara");
  if (phErr) return fail(phErr);
  if (!phone) return fail("Numara geçersiz");
  const dup = await findSimilarCustomers(phone);
  if (dup) return fail(`Bu numara "${dup.name}" müşterisinde kayıtlı.`);
  if (!(await allow(`quickCustomer:${me.id}`, 30, 60 * 60 * 1000))) return fail("Çok fazla kayıt denemesi; biraz sonra tekrar deneyin");
  const city = optStr(fd, "city"), district = optStr(fd, "district"), addressText = optStr(fd, "address") ?? "", note = optStr(fd, "notes");
  const withAddr = !!(city && district);
  const notesText = [note, !withAddr && addressText ? `Adres: ${addressText}` : null].filter(Boolean).join("\n") || null;
  const c = await db.$transaction(async (tx) => {
    const last = await tx.customer.findFirst({ where: { customerNo: { not: null } }, orderBy: { customerNo: "desc" }, select: { customerNo: true } });
    return tx.customer.create({
      data: {
        name, phone, notesText, customerNo: await withFloor(tx, "customerNo", (last?.customerNo ?? 0) + 1),
        addresses: withAddr ? { create: { isPrimary: true, city: city!, district: district!, ...splitAddressText(addressText), geoPrecision: "NONE" } } : undefined,
      },
    });
  });
  await audit(me, "CREATE", "Customer", { entityId: c.id, label: c.name, customerId: c.id });
  if (withAddr) geocodeLater((await db.customerAddress.findMany({ where: { customerId: c.id }, select: { id: true } })).map((x) => x.id));
  return done("Müşteri kaydedildi", `/santral/ara?no=${phone}&yeni=1`);
}

/** [WOLVOX] CARI_YETKILI: yetkili kişi ekle / sil */
export async function addCustomerContact(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const customerId = str(fd, "customerId");
  const name = str(fd, "name");
  if (!name) return fail("Yetkilinin adını yazın");
  const isPrimary = bool(fd, "isPrimary");
  await db.$transaction(async (tx) => {
    if (isPrimary) await tx.customerContact.updateMany({ where: { customerId }, data: { isPrimary: false } });
    await tx.customerContact.create({ data: { customerId, name, title: optStr(fd, "title"), phone: normPhone(optStr(fd, "phone")), email: optStr(fd, "email"), note: optStr(fd, "note"), isPrimary } });
  });
  await audit(me, "CREATE", "CustomerContact", { label: `Yetkili eklendi: ${name}`, customerId });
  return done("Yetkili eklendi");
}

export async function deleteCustomerContact(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const k = await db.customerContact.findUnique({ where: { id: str(fd, "id") } });
  if (!k) return done();
  await db.customerContact.delete({ where: { id: k.id } });
  await audit(me, "DELETE", "CustomerContact", { label: `Yetkili silindi: ${k.name}`, customerId: k.customerId });
  return done("Yetkili silindi");
}
