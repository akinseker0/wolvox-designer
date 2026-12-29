"use server";
// Partner ekranı işlemleri (14-partnerler.md "Partner ekranı"). Her işlem yalnız kullanıcının bağlı olduğu partner firmanın kayıtlarında çalışır.
import { phoneError } from "@/lib/phoneCheck";
import { withFloor } from "@/lib/numbering";
import { redirect } from "next/navigation";
import type { PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { attempt, done, fail, failKeep, UserError } from "@/lib/action";
import { normPhone, optStr, parseDate, str } from "@/lib/format";
import { readAddress } from "@/components/address";
import { geocodeLater } from "@/lib/geocode";
import { nextOrderNo } from "@/lib/ledger";
import { EVENT, snapshotOf } from "@/lib/wo";
import { woEvent } from "@/lib/ledger";
import { requirePartner } from "@/lib/partnerPortal";
import { applyPartnerCollected } from "@/lib/partnerCollect";

const key = (s: string) => s.trim().toLocaleLowerCase("tr");
const trDate = (s: string) => {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s.trim());
  return m ? parseDate(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T09:00`) : parseDate(s.trim());
};

async function newCustomerNo(tx: Parameters<Parameters<typeof db.$transaction>[0]>[0]) {
  const last = await tx.customer.aggregate({ _max: { customerNo: true } });
  return withFloor(tx, "customerNo", (last._max.customerNo ?? 0) + 1);
}

/** Partner yeni müşteri ekler: müşteri grubu her zaman kendi firması */
export async function partnerCreateCustomer(fd: FormData) {
  const { me, partner } = await requirePartner();
  const name = str(fd, "name");
  const phone = normPhone(optStr(fd, "phone"));
  if (!name) return failKeep("Ad soyad / unvan zorunlu", fd);
  const phErr = phoneError(str(fd, "phone"));
  if (phErr) return failKeep(phErr, fd);
  const addr = readAddress(fd);
  if (!addr.city || !addr.district) return failKeep("İl ve ilçe zorunlu", fd);
  if (phone) {
    const dup = await db.customer.findFirst({ where: { deletedAt: null, partnerId: partner.id, OR: [{ phone }, { phone2: phone }] }, select: { name: true } });
    if (dup) return failKeep(`Bu telefon "${dup.name}" müşterinizde kayıtlı`, fd);
  }
  const c = await db.$transaction(async (tx) => tx.customer.create({
    data: { customerNo: await newCustomerNo(tx), name, phone, email: optStr(fd, "email"), partnerId: partner.id, addresses: { create: { ...addr, isPrimary: true, geoPrecision: "NONE" } } },
  }));
  await audit(me, "CREATE", "Customer", { entityId: c.id, label: `${c.name} (partner: ${partner.name})`, customerId: c.id });
  geocodeLater((await db.customerAddress.findMany({ where: { customerId: c.id }, select: { id: true } })).map((x) => x.id));
  if (str(fd, "back") === "wo") redirect(`/ortak/isler/yeni?customerId=${c.id}&ok=${encodeURIComponent("Müşteri kaydedildi")}`);
  return done("Müşteri kaydedildi", "/ortak/musteriler");
}

/** Partnerin açtığı iş MERKEZ'e düşer; teknisyeni firma atar */
export async function partnerCreateWorkOrder(fd: FormData) {
  const { me, partner } = await requirePartner();
  const customerId = str(fd, "customerId");
  const serviceId = str(fd, "serviceId");
  const scheduledAt = parseDate(str(fd, "scheduledAt"));
  if (!customerId) return fail("Müşteri seçin");
  if (!serviceId) return fail("Hizmet seçin");
  if (!scheduledAt) return fail("İstenen tarihi seçin");
  const id = await attempt(async () => db.$transaction(async (tx) => {
    const customer = await tx.customer.findFirst({ where: { id: customerId, partnerId: partner.id, deletedAt: null } });
    if (!customer) throw new UserError("Müşteri bulunamadı");
    const service = await tx.service.findFirst({ where: { id: serviceId, active: true } });
    if (!service) throw new UserError("Hizmet bulunamadı");
    const addressId = optStr(fd, "addressId");
    const address = addressId
      ? await tx.customerAddress.findFirst({ where: { id: addressId, customerId, deletedAt: null } })
      : await tx.customerAddress.findFirst({ where: { customerId, deletedAt: null }, orderBy: { isPrimary: "desc" } });
    if (addressId && !address) throw new UserError("Adres bu müşteriye ait değil");
    const description = optStr(fd, "description");
    const wo = await tx.workOrder.create({
      data: {
        orderNo: await nextOrderNo(tx), customerId, partnerId: partner.id, addressId: address?.id ?? null, addressSnapshot: snapshotOf(address as never),
        serviceId, technicianId: null, sellerId: null, createdById: me.id, status: "CENTER", scheduledAt, description,
      },
    });
    await woEvent(tx, wo.id, me.id, EVENT.CREATED, [`Partner açtı: ${partner.name}`, description].filter(Boolean).join(" · "));
    return wo.id;
  }));
  await audit(me, "CREATE", "WorkOrder", { entityId: id, customerId, label: `Partner servis (${partner.name})` });
  return done("Servis kaydedildi, firma personel atayacak", `/ortak/isler/${id}`);
}

/** "Ödeme alındı": müşterinin kalan borcunu partner tahsil etti */
export async function partnerMarkCollected(fd: FormData) {
  const { me, partner } = await requirePartner();
  const id = str(fd, "id");
  const pm = str(fd, "paymentMethod");
  if (!["CASH", "CARD", "TRANSFER"].includes(pm)) return fail("Ödeme şeklini seçin");
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      const wo = await tx.workOrder.findFirst({ where: { id, partnerId: partner.id } });
      if (!wo) throw new UserError("Servis bulunamadı");
      if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yalnız yapılmış serviste ödeme alınır");
      if (wo.partnerCollectedAt) throw new UserError("Bu servisin ödemesi zaten alındı olarak işaretli");
      const rem = await applyPartnerCollected(tx, { ...wo, partnerId: partner.id }, pm as PaymentMethod, me.id, `İşaretleyen: ${me.name}`);
      await audit(me, "UPDATE", "WorkOrder", { entityId: id, customerId: wo.customerId, label: `#${wo.orderNo} partner ödeme aldı (${rem.toFixed(2)} TL)` });
    });
  });
  return done("Ödeme alındı olarak kaydedildi", "/ortak/tahsilat");
}

type Row = { ad?: string; tel?: string; il?: string; ilce?: string; adres?: string; hizmet?: string; tarih?: string; aciklama?: string };

/** Toplu ekle (Excel): müşteri telefondan yalnız bu partnerin müşterileri içinde tanınır, yoksa açılır; işler MERKEZ'e düşer */
export async function partnerBulkWorkOrders(fd: FormData) {
  const { me, partner } = await requirePartner();
  let rows: Row[];
  try { rows = JSON.parse(str(fd, "rows") || "[]"); } catch { return fail("Dosya okunamadı"); }
  if (!Array.isArray(rows) || !rows.length) return fail("Eklenecek satır yok");
  if (rows.length > 500) return fail("Bir seferde en çok 500 satır");
  const services = await db.service.findMany({ where: { active: true }, select: { id: true, name: true } });
  const errs: string[] = [];
  const ok = rows.map((r, i) => {
    const line = `Satır ${i + 2}`;
    const service = services.find((s) => key(s.name) === key(r.hizmet ?? ""));
    const scheduledAt = r.tarih?.trim() ? trDate(r.tarih) : new Date();
    const phone = normPhone(r.tel ?? null);
    if (!service) errs.push(`${line}: ${r.hizmet?.trim() ? `"${r.hizmet}" hizmeti yok` : "hizmet boş"}`);
    if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) errs.push(`${line}: tarih okunamadı`);
    if (!r.ad?.trim() && !phone) errs.push(`${line}: ad ya da telefon gerekli`);
    return { r, service, scheduledAt, phone };
  });
  if (errs.length) return fail(`Dosya kaydedilmedi, ${errs.length} sorun var. ${errs.slice(0, 5).join(" · ")}${errs.length > 5 ? " …" : ""}`);
  const phones = [...new Set(ok.map((x) => x.phone).filter((x): x is string => !!x))];
  const mine = phones.length ? await db.customer.findMany({ where: { deletedAt: null, partnerId: partner.id, OR: [{ phone: { in: phones } }, { phone2: { in: phones } }] }, select: { id: true, phone: true, phone2: true } }) : [];
  const byPhone = new Map<string, string>();
  for (const c of mine) for (const p of [c.phone, c.phone2]) if (p && !byPhone.has(p)) byPhone.set(p, c.id);
  // Yeni müşteri için il/ilçe şart
  const missing = ok.map((x, i) => ({ x, i })).filter(({ x }) => !(x.phone && byPhone.has(x.phone)) && (!x.r.il?.trim() || !x.r.ilce?.trim() || !x.r.ad?.trim()));
  if (missing.length) return fail(`Dosya kaydedilmedi: yeni müşteride ad, il ve ilçe gerekli (${missing.slice(0, 5).map((m) => `satır ${m.i + 2}`).join(", ")})`);
  let created = 0, newCustomers = 0;
  await attempt(async () => db.$transaction(async (tx) => {
    for (const x of ok) {
      let customerId = x.phone ? byPhone.get(x.phone) : undefined;
      if (!customerId) {
        const c = await tx.customer.create({ data: { customerNo: await newCustomerNo(tx), name: x.r.ad!.trim(), phone: x.phone, partnerId: partner.id, addresses: { create: { isPrimary: true, city: x.r.il!.trim(), district: x.r.ilce!.trim(), addressNote: x.r.adres?.trim() || null } } } });
        customerId = c.id;
        if (x.phone) byPhone.set(x.phone, c.id);
        newCustomers++;
      }
      const address = await tx.customerAddress.findFirst({ where: { customerId, deletedAt: null }, orderBy: { isPrimary: "desc" } });
      const wo = await tx.workOrder.create({
        data: { orderNo: await nextOrderNo(tx), customerId, partnerId: partner.id, addressId: address?.id ?? null, addressSnapshot: snapshotOf(address as never), serviceId: x.service!.id, technicianId: null, sellerId: null, createdById: me.id, status: "CENTER", scheduledAt: x.scheduledAt!, description: x.r.aciklama?.trim() || null },
      });
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, `Partner toplu ekleme: ${partner.name}`);
      created++;
    }
  }, { timeout: 120000 }));
  await audit(me, "BULK_CREATE", "WorkOrder", { label: `Partner toplu servis (${partner.name})`, count: created });
  return done(`${created} servis eklendi (${newCustomers} yeni müşteri), firma personel atayacak`, "/ortak/isler");
}
