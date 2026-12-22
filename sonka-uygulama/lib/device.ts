import "server-only";
// [MÜŞTERİ 10a] Cihaz kartı form alanları (ekleme ve düzenleme ortak).
import { db } from "./db";
import { UserError } from "./action";
import { addMonths, optNum, optStr, parseDate, str } from "./format";
import { DEVICE_KIND } from "./service-core";
import { FEATURES } from "./features";

/** Formdaki kart alanları. Garanti: bitiş tarihi ya da başlangıç + süre (ay). */
export async function readDevice(fd: FormData, customerId: string) {
  const kind = str(fd, "kind");
  const months = (k: string, max: number) => {
    const v = optNum(fd, k);
    if (v == null) return null;
    if (!Number.isInteger(v) || v < 1 || v > max) throw new UserError(`${k === "maintenanceMonths" ? "Bakım periyodu" : "Garanti süresi"} 1 ile ${max} ay arasında tam sayı olmalı`);
    return v;
  };
  const date = (k: string, label: string) => {
    const raw = str(fd, k);
    const v = parseDate(raw);
    if (raw && !v) throw new UserError(`${label} okunamadı`);
    return v;
  };
  const installedAt = date("installedAt", "Kurulum tarihi");
  const commissionedAt = date("commissionedAt", "Devreye alma tarihi");
  // Cihazda garanti kapalıyken (FEATURES.cihazGaranti) garanti alanları okunmaz ve kayıtlı değerler değişmez
  const g = FEATURES.cihazGaranti;
  const warrantyStart = g ? date("warrantyStart", "Garanti başlangıcı") ?? (fd.has("warrantyStart") ? null : undefined) : undefined;
  let warrantyEnd = g ? date("warrantyEnd", "Garanti bitişi") : undefined;
  const wm = g ? months("warrantyMonths", 240) : null;
  if (!warrantyEnd && wm) {
    const from = warrantyStart ?? installedAt ?? commissionedAt;
    if (!from) throw new UserError("Garanti süresinden bitişi hesaplamak için garanti başlangıcı ya da kurulum tarihi girin");
    warrantyEnd = addMonths(from, wm);
  }
  if (warrantyStart && warrantyEnd && warrantyEnd < warrantyStart) throw new UserError("Garanti bitişi başlangıçtan önce olamaz");
  const addressId = optStr(fd, "addressId");
  if (addressId && !(await db.customerAddress.count({ where: { id: addressId, customerId, deletedAt: null } }))) throw new UserError("Seçilen adres bu müşteriye ait değil");
  return {
    kind: kind in DEVICE_KIND ? kind : "CIHAZ",
    brand: optStr(fd, "brand"), model: optStr(fd, "model"), capacity: optStr(fd, "capacity"), specs: optStr(fd, "specs"),
    installedAt, commissionedAt, ...(g ? { warrantyStart: warrantyStart ?? null, warrantyEnd } : {}), addressId,
    maintenanceMonths: months("maintenanceMonths", 120), note: optStr(fd, "note"),
  };
}

