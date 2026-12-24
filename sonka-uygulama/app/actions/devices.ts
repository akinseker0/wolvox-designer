"use server";
// [MÜŞTERİ 10a] Cihaz / su arıtma sistemi kartı ve değişen parçaları (filtre aşamaları).
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit, diff } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { addMonths, optNum, optStr, parseDate, str } from "@/lib/format";
import { readDevice } from "@/lib/device";
import type { Prisma } from "@prisma/client";
import { syncRecipeFilters } from "@/lib/device-filters";

const back = (id: string) => `/musteriler/cihaz/${id}`;

/** [MÜŞTERİ 2026-12-24] Kart elle değiştirildi: satış / fatura iptalinde kendiliğinden silinmez. */
const touched = (deviceId: string) => db.customerDevice.update({ where: { id: deviceId }, data: { editedAt: new Date() } });

export async function updateCustomerDevice(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  return attempt(async () => {
    const before = await db.customerDevice.findUnique({ where: { id } });
    if (!before) throw new UserError("Cihaz bulunamadı");
    const label = str(fd, "label");
    if (!label) throw new UserError("Cihaz adı yazın");
    const data = { label, serialNo: optStr(fd, "serialNo"), active: fd.get("active") === "on", ...(await readDevice(fd, before.customerId)) };
    await db.customerDevice.update({ where: { id }, data: { ...data, editedAt: new Date() } }); // elle değişen kart satış / fatura iptalinde silinmez
    // [MÜŞTERİ 2026-12-24] kurulum tarihi ilk kez girildiyse reçetedeki filtreler eklenir, tarihi boş parçalar hesaplanır
    if (!before.installedAt && data.installedAt) await db.$transaction((tx) => syncRecipeFilters(tx, id));
    await audit(me, "UPDATE", "CustomerDevice", { entityId: id, label, customerId: before.customerId, changes: diff(before as never, { ...data } as never) });
    return done("Cihaz kartı kaydedildi", back(id));
  });
}

async function deviceOf(id: string) {
  const dev = await db.customerDevice.findUnique({ where: { id }, select: { id: true, customerId: true, label: true } });
  if (!dev) throw new UserError("Cihaz bulunamadı");
  return dev;
}

function readComponent(fd: FormData) {
  const name = str(fd, "name");
  const productId = optStr(fd, "productId");
  const period = optNum(fd, "periodMonths");
  if (period != null && (!Number.isInteger(period) || period < 1 || period > 120)) throw new UserError("Değişim periyodu 1 ile 120 ay arasında tam sayı olmalı");
  const raw = str(fd, "lastChangedAt");
  const last = parseDate(raw);
  if (raw && !last) throw new UserError("Son değişim tarihi okunamadı");
  if (last && last > new Date()) throw new UserError("Son değişim tarihi ileri bir tarih olamaz");
  const due = str(fd, "nextDueAt");
  const nextDueAt = parseDate(due) ?? (last && period ? addMonths(last, period) : null);
  return { name, productId, periodMonths: period, lastChangedAt: last, nextDueAt };
}

export async function addDeviceComponent(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const deviceId = str(fd, "deviceId");
  return attempt(async () => {
    const dev = await deviceOf(deviceId);
    const c = readComponent(fd);
    let name = c.name;
    if (c.productId) {
      const p = await db.product.findFirst({ where: { id: c.productId, deletedAt: null }, select: { name: true, changeMonths: true } });
      if (!p) throw new UserError("Seçilen ürün bulunamadı");
      name ||= p.name;
      // [MÜŞTERİ 2026-12-24] periyot boşsa stok kartındaki "kaç ayda bir değişir" gelir
      if (c.periodMonths == null && p.changeMonths) {
        c.periodMonths = p.changeMonths;
        if (c.lastChangedAt && !str(fd, "nextDueAt")) c.nextDueAt = addMonths(c.lastChangedAt, p.changeMonths);
      }
    }
    if (!name) throw new UserError("Parça / filtre adı yazın ya da ürün seçin");
    const sort = await db.deviceComponent.count({ where: { deviceId } });
    const row = await db.deviceComponent.create({ data: { ...c, name, deviceId, sort } });
    await touched(deviceId);
    await audit(me, "CREATE", "DeviceComponent", { entityId: row.id, label: `${dev.label} · ${name}`, customerId: dev.customerId });
    return done("Parça eklendi", back(deviceId));
  });
}

export async function updateDeviceComponent(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  const row = await db.deviceComponent.findUnique({ where: { id }, include: { device: { select: { id: true, customerId: true, label: true } } } });
  if (!row) return fail("Parça bulunamadı");
  return attempt(async () => {
    const c = readComponent(fd);
    const data: Prisma.DeviceComponentUncheckedUpdateInput = { name: c.name || row.name, periodMonths: c.periodMonths, lastChangedAt: c.lastChangedAt, nextDueAt: c.nextDueAt, active: fd.get("active") === "on" };
    await db.deviceComponent.update({ where: { id }, data });
    await touched(row.deviceId);
    await audit(me, "UPDATE", "DeviceComponent", { entityId: id, label: `${row.device.label} · ${row.name}`, customerId: row.device.customerId });
    return done("Parça kaydedildi", back(row.deviceId));
  });
}

/** Bugün değiştirildi (servis olmadan yerinde değişim): son değişim bugün, sonraki = bugün + periyot. */
export async function markComponentChanged(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  const row = await db.deviceComponent.findUnique({ where: { id }, include: { device: { select: { customerId: true, label: true } } } });
  if (!row) return fail("Parça bulunamadı");
  const now = new Date();
  await db.deviceComponent.update({ where: { id }, data: { lastChangedAt: now, nextDueAt: row.periodMonths ? addMonths(now, row.periodMonths) : null } });
  await touched(row.deviceId);
  await audit(me, "UPDATE", "DeviceComponent", { entityId: id, label: `${row.device.label} · ${row.name} değiştirildi` , customerId: row.device.customerId });
  return done("Değişim kaydedildi", back(row.deviceId));
}

export async function deleteDeviceComponent(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const id = str(fd, "id");
  const row = await db.deviceComponent.findUnique({ where: { id }, include: { device: { select: { customerId: true, label: true } } } });
  if (!row) return fail("Parça bulunamadı");
  await db.deviceComponent.delete({ where: { id } });
  await touched(row.deviceId);
  await audit(me, "DELETE", "DeviceComponent", { entityId: id, label: `${row.device.label} · ${row.name}`, customerId: row.device.customerId });
  return done("Parça silindi", back(row.deviceId));
}

/** Ürünün reçetesindeki (ya da seçilen ürünlerin) sarf parçalarını cihaza parça olarak ekler. */
export async function addComponentsFromProduct(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const deviceId = str(fd, "deviceId");
  return attempt(async () => {
    const dev = await deviceOf(deviceId);
    const full = await db.customerDevice.findUniqueOrThrow({ where: { id: deviceId }, select: { productId: true, installedAt: true, components: { select: { productId: true } } } });
    if (!full.productId) throw new UserError("Cihaz katalogdaki bir ürüne bağlı değil; parçaları tek tek ekleyin");
    const recipe = await db.recipe.findFirst({ where: { productId: full.productId, active: true }, include: { lines: { include: { product: { select: { id: true, name: true, changeMonths: true } } } } } });
    if (!recipe?.lines.length) throw new UserError("Ürünün aktif reçetesi yok; parçaları tek tek ekleyin");
    const have = new Set(full.components.map((c) => c.productId));
    const add = recipe.lines.filter((l) => l.product && !have.has(l.product.id));
    if (!add.length) throw new UserError("Reçetedeki parçaların hepsi zaten ekli");
    const start = full.components.length;
    await db.deviceComponent.createMany({ data: add.map((l, i) => { const m = l.product!.changeMonths; return { deviceId, productId: l.product!.id, name: l.product!.name, sort: start + i, periodMonths: m, lastChangedAt: full.installedAt, nextDueAt: full.installedAt && m ? addMonths(full.installedAt, m) : null }; }) });
    await touched(deviceId);
    await audit(me, "CREATE", "DeviceComponent", { entityId: deviceId, label: `${dev.label} · reçeteden ${add.length} parça`, customerId: dev.customerId });
    const missing = add.filter((l) => !l.product!.changeMonths).length;
    return done(missing ? `${add.length} parça eklendi; ${missing} parçanın değişim periyodunu girin` : `${add.length} parça eklendi`, back(deviceId));
  });
}
