"use server";
import { cfgSealed } from "@/lib/integrationCfg";
import bcrypt from "bcryptjs";
import { Prisma, type CurrencyCode } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm, requireSuper, sessionCutoff, setSession, type CurrentUser } from "@/lib/auth";
import { audit, diff } from "@/lib/audit";
import { bool, num, optNum, optStr, parseDate, str, normPhone } from "@/lib/format";
import { BANK_KIND } from "@/lib/bank-labels";
import { mainPosOf } from "@/lib/ledger";
import { attempt, done, fail, UserError } from "@/lib/action";
import { getSettings, setSetting } from "@/lib/settings";
import { readAddress } from "@/components/address";
import { saveUpload, removeUpload } from "@/lib/upload";
import { ALL_PERMS, OWN_SCOPE, ROLE_DEFAULTS, VISIBLE_PERM_GROUPS, effectivePerms } from "@/lib/perms";
import { INTEGRATIONS, PAY_KEYS, SMS_KEYS } from "@/lib/integrations";
import { MENU, DEFAULT_ICON, validIcon, type MenuOverride } from "@/lib/menu";
import { CO_ADDR, CO_KEYS } from "@/lib/company";
import { DOC_TYPES, isDocType, thisYear } from "@/lib/doc-counter";
import { FEATURES } from "@/lib/features";
import { kullaniciPersonelKarti } from "@/lib/personelKarti";
import { setNegBlocked } from "@/lib/negStock";

const all = (fd: FormData, k: string) => fd.getAll(k).map((v) => (typeof v === "string" ? v.trim() : ""));

/* ───────────── Genel ayarlar ───────────── */

export async function saveCompany(fd: FormData) {
  const me = await requirePerm("settings.general");
  const name = str(fd, "companyName");
  if (!name) return fail("Firma adı boş olamaz");
  const types = all(fd, "phoneType"), numbers = all(fd, "phoneNumber"), pnotes = all(fd, "phoneNote");
  const phones = numbers.map((number, i) => ({ type: types[i] || "LANDLINE", number, note: pnotes[i] || "" })).filter((p) => p.number);
  const mails = all(fd, "emailAddr"), mnotes = all(fd, "emailNote");
  const emails = mails.map((email, i) => ({ email, note: mnotes[i] || "" })).filter((e) => e.email);
  if (emails.some((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.email))) return fail("E-posta adreslerinden biri geçersiz");
  const mersis = str(fd, "companyMersisNo").replace(/\s+/g, "");
  if (mersis && !/^\d{16}$/.test(mersis)) return fail("MERSİS no 16 haneli rakam olmalı");
  const ticSicil = str(fd, "companyTradeRegistryNo").replace(/\s+/g, " ").trim();
  if (ticSicil && !/^[0-9A-Za-zÇĞİÖŞÜçğıöşü./ -]{1,30}$/.test(ticSicil)) return fail("Ticaret sicil no en çok 30 karakter olmalı; rakam, harf, nokta, eğik çizgi ve tire kullanılabilir");
  const addr = readAddress(fd, "co_");
  // Alt bilgi bağlantıları yalnız http(s) adresi olabilir (javascript: gibi adresler engellenir)
  const links = { footerSupportUrl: str(fd, "footerSupportUrl"), footerDeveloperUrl: str(fd, "footerDeveloperUrl") };
  if (Object.values(links).some((l) => l && !/^https?:\/\/[^\s<>"]+$/i.test(l))) return fail("Destek ve yazılımcı bağlantısı http:// veya https:// ile başlamalı");
  // [MÜŞTERİ 2026-12-25] Google yorum bağlantısı (değerlendirme sayfasının son adımındaki düğme)
  const googleReviewUrl = str(fd, "googleReviewUrl").trim();
  if (googleReviewUrl && !/^https:\/\/[^\s<>"]+$/i.test(googleReviewUrl)) return fail("Google yorum bağlantısı https:// ile başlamalı");
  const next: Record<string, unknown> = {
    companyName: name, companyPhones: phones, companyEmails: emails,
    companyWebsite: str(fd, "companyWebsite"), companyTaxOffice: str(fd, "companyTaxOffice"), companyTaxNumber: str(fd, "companyTaxNumber"),
    companyMersisNo: mersis, companyTradeRegistryNo: ticSicil,
    quoteValidDays: Math.max(1, Math.round(num(fd, "quoteValidDays") || 15)), quoteTerms: str(fd, "quoteTerms"),
    quotePaymentTerms: str(fd, "quotePaymentTerms"), quoteDeliveryTerms: str(fd, "quoteDeliveryTerms"), quoteWarrantyTerms: str(fd, "quoteWarrantyTerms"),
    ...links, footerDeveloperName: str(fd, "footerDeveloperName"), googleReviewUrl,
    woMaxPhotos: Math.min(20, Math.max(1, Math.round(num(fd, "woMaxPhotos") || 4))),
  };
  for (const [k, key] of Object.entries(CO_ADDR)) next[key] = (addr as Record<string, string | null>)[k] ?? "";
  const before = await getSettings(CO_KEYS);
  for (const [key, value] of Object.entries(next)) {
    if (JSON.stringify(before[key] ?? null) === JSON.stringify(value)) continue;
    await setSetting(key, value);
    await audit(me, "UPDATE", "Setting", { entityId: key, label: key, changes: [{ field: key, before: before[key] ?? null, after: value }] });
  }
  return done("Genel ayarlar kaydedildi");
}

export async function saveLogo(fd: FormData) {
  const me = await requirePerm("settings.general");
  return attempt(async () => {
    const file = fd.get("logo");
    let url: string;
    try { url = await saveUpload(file as File, "logo"); } catch (e) { throw new UserError((e as Error).message); }
    const old = (await getSettings(["companyLogoKey"])).companyLogoKey as string | undefined;
    await setSetting("companyLogoKey", url);
    if (old) await removeUpload(old);
    await audit(me, "UPDATE", "Setting", { entityId: "companyLogoKey", label: "companyLogoKey", changes: [{ field: "companyLogoKey", before: old ?? null, after: url }] });
    return done("Logo kaydedildi");
  });
}

export async function removeLogo() {
  const me = await requirePerm("settings.general");
  const old = (await getSettings(["companyLogoKey"])).companyLogoKey as string | undefined;
  if (old) { await removeUpload(old); await db.setting.delete({ where: { key: "companyLogoKey" } }); }
  await audit(me, "UPDATE", "Setting", { entityId: "companyLogoKey", label: "companyLogoKey", changes: [{ field: "companyLogoKey", before: old ?? null, after: null }] });
  return done("Logo kaldırıldı");
}

/** Giriş güvenliği: kullanıcı başına SMS kodu / doğrulama uygulaması. Kapatıp açmak uygulama eşlemesini sıfırlar. */
export async function saveLoginSecurity(fd: FormData) {
  const me = await requirePerm("users.manage");
  const smsReady = (await db.integrationSetting.count({ where: { key: { in: SMS_KEYS }, enabled: true } })) > 0;
  const users = await db.user.findMany({ where: { id: { in: all(fd, "uid") } }, include: { role: true } });
  let changed = 0;
  for (const u of users) {
    if (u.role.code === "SUPERADMIN" && !me.isSuper) continue;
    if (u.id !== me.id && !(await guardUserPower(me, u.id).then(() => true, () => false))) continue;
    const sms = smsReady && !!u.phone && bool(fd, `sms_${u.id}`);
    const totp = bool(fd, `totp_${u.id}`);
    if (sms === u.smsOtpEnabled && totp === u.totpEnabled) continue;
    await db.user.update({ where: { id: u.id }, data: { smsOtpEnabled: sms, totpEnabled: totp, ...(totp ? {} : { totpSecret: null, totpConfirmed: false, totpLastStep: null }) } });
    await audit(me, "UPDATE", "User", { entityId: u.id, label: u.name, changes: diff({ smsOtpEnabled: u.smsOtpEnabled, totpEnabled: u.totpEnabled }, { smsOtpEnabled: sms, totpEnabled: totp }, { smsOtpEnabled: "SMS kodu", totpEnabled: "Doğrulama uygulaması" }) });
    changed++;
  }
  return done(changed ? `${changed} kullanıcının giriş güvenliği değişti` : "Değişiklik yok");
}

/** Doğrulama uygulaması eşlemesini sıfırlar (telefonunu kaybeden kullanıcı): kullanıcı bir sonraki girişte yeni QR kodu okutur. */
export async function resetUserTotp(fd: FormData) {
  const me = await requirePerm("users.manage");
  const id = str(fd, "resetTotp");
  const u = await db.user.findUnique({ where: { id }, include: { role: true } });
  if (!u) return fail("Kullanıcı bulunamadı");
  if (u.role.code === "SUPERADMIN" && !me.isSuper) return fail("Süperadmin hesabını yalnız süperadmin değiştirebilir");
  if (u.id !== me.id) { try { await guardUserPower(me, u.id); } catch (e) { return fail((e as Error).message); } }
  if (!u.totpEnabled) return fail("Bu kullanıcıda doğrulama uygulaması açık değil");
  await db.user.update({ where: { id }, data: { totpSecret: null, totpConfirmed: false, totpLastStep: null } });
  await audit(me, "UPDATE", "User", { entityId: id, label: `${u.name}: doğrulama uygulaması sıfırlandı` });
  return done(`${u.name} bir sonraki girişte QR kodunu yeniden okutacak`);
}

/* ───────────── Şubeler ───────────── */

export async function saveBranch(fd: FormData) {
  const me = await requirePerm("settings.general");
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  if (!name) return fail("Şube adı boş olamaz");
  const a = readAddress(fd);
  const data = {
    name, managerId: optStr(fd, "managerId"), phone: normPhone(optStr(fd, "phone")), phone2: normPhone(optStr(fd, "phone2")), email: optStr(fd, "email"),
    province: a.city || null, district: a.district || null, neighborhood: a.neighborhood, street: a.avenue, alley: a.street, buildingName: a.apartmentName,
    buildingNo: a.buildingNo, floor: a.floor, apartmentNo: a.apartmentNo, directions: a.addressNote, note: optStr(fd, "note"),
  };
  if (id) {
    const old = await db.branch.findUnique({ where: { id } });
    if (!old) return fail("Şube bulunamadı");
    await db.branch.update({ where: { id }, data });
    await audit(me, "UPDATE", "Branch", { entityId: id, label: name, changes: diff(old as unknown as Record<string, unknown>, data, { name: "Şube adı", managerId: "Sorumlu", phone: "Telefon", phone2: "İkinci telefon", email: "E-posta", note: "Not" }) });
  } else {
    const b = await db.branch.create({ data });
    await audit(me, "CREATE", "Branch", { entityId: b.id, label: name });
  }
  return done("Şube kaydedildi", "/ayarlar/subeler");
}

export async function deleteBranch(fd: FormData) {
  const me = await requirePerm("settings.general");
  const b = await db.branch.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { users: true, warehouses: true } } } });
  if (!b) return fail("Şube bulunamadı");
  if (b.isMain) return fail("Ana şube silinemez");
  if (b._count.users || b._count.warehouses) return fail("Bu şubeye bağlı kullanıcı veya depo var; önce onları başka şubeye alın");
  await db.branch.delete({ where: { id: b.id } });
  await audit(me, "DELETE", "Branch", { entityId: b.id, label: b.name });
  return done("Şube silindi", "/ayarlar/subeler");
}

/* ───────────── Kullanıcılar ───────────── */

/** Teknisyen (saha personeli) yetkili roldeki kullanıcıya kasa açar; varsa dokunmaz. Kişiye ait depo açılmaz (müşteri isteği). */
async function ensureStaffBoxes(userId: string) {
  const u = await db.user.findUniqueOrThrow({ where: { id: userId }, include: { role: { include: { permissions: true } }, permOverrides: true, cashbox: true, vanWarehouse: true } });
  if (!effectivePerms(u.role.permissions.map((p) => p.permission), u.permOverrides).has("staff.technician")) return;
  if (!u.cashbox) await db.cashbox.create({ data: { type: "TECHNICIAN", name: `${u.name} Kasası`, technicianId: u.id } });
}

async function superCount() {
  return db.user.count({ where: { isActive: true, role: { code: "SUPERADMIN" } } });
}

function guardSuper(me: CurrentUser, targetRoleCode: string) {
  if (targetRoleCode === "SUPERADMIN" && !me.isSuper) throw new UserError("Süperadmin hesaplarını yalnız süperadmin değiştirebilir");
}

/**
 * Yetki yükseltme koruması: süperadmin olmayan yönetici, kendisinde olmayan bir yetkiye sahip roldeki kullanıcıya
 * (şifre, ikinci adım, rol, durum) dokunamaz ve kimseye kendisinde olmayan yetkiyi veremez. Yoksa daha yetkili bir
 * kullanıcının şifresini değiştirip onun yerine girebilir ya da kendine güçlü bir hesap açabilirdi.
 */
async function guardRolePower(me: CurrentUser, roleId: string) {
  if (me.isSuper) return;
  const r = await db.role.findUnique({ where: { id: roleId }, include: { permissions: true } });
  if (!r) return;
  guardSuper(me, r.code);
  assertSubset(me, r.permissions.map((p) => p.permission), "Bu roldeki kullanıcıları yalnız bu yetkilerin hepsine sahip biri ya da süperadmin değiştirebilir");
}

/** Var olan kullanıcıya dokunma koruması: rolünün ve kişiye özel yetkilerinin hepsi sizde olmalı (süperadmin hariç). */
async function guardUserPower(me: CurrentUser, userId: string) {
  if (me.isSuper) return;
  const u = await db.user.findUnique({ where: { id: userId }, include: { role: { include: { permissions: true } }, permOverrides: true } });
  if (!u) return;
  guardSuper(me, u.role.code);
  assertSubset(me, effectivePerms(u.role.permissions.map((p) => p.permission), u.permOverrides), "Bu kullanıcıyı yalnız onun yetkilerinin hepsine sahip biri ya da süperadmin değiştirebilir");
}

/** Rol değişince artık bir şey değiştirmeyen kişiye özel kayıtları siler (rolde zaten olanı verme, rolde olmayanı alma). */
async function pruneOverrides(userId: string) {
  const u = await db.user.findUnique({ where: { id: userId }, include: { role: { include: { permissions: true } }, permOverrides: true } });
  if (!u) return;
  const rp = new Set(u.role.permissions.map((p) => p.permission));
  const dead = u.permOverrides.filter((o) => o.granted === rp.has(o.permission)).map((o) => o.permission);
  if (dead.length) await db.userPermission.deleteMany({ where: { userId, permission: { in: dead } } });
}

function assertSubset(me: CurrentUser, perms: Iterable<string>, msg: string) {
  if (me.isSuper) return;
  const missing = [...perms].filter((p) => !me.perms.has(p) && !OWN_SCOPE.has(p));
  if (missing.length) throw new UserError(`${msg} (sizde olmayan: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""})`);
}

export async function saveUser(fd: FormData) {
  const me = await requirePerm("users.manage");
  return attempt(async () => {
    const id = optStr(fd, "id");
    const name = str(fd, "name");
    const email = str(fd, "email").toLowerCase();
    if (!name) throw new UserError("Ad boş olamaz");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new UserError("Geçerli bir e-posta yazın");
    const role = await db.role.findUnique({ where: { id: str(fd, "roleId") } });
    if (!role) throw new UserError("Rol seçin");
    guardSuper(me, role.code);
    await guardRolePower(me, role.id);
    // Partner modülü kapalıyken Partner rolü yeni kullanıcıya verilmez (eski partner kullanıcısı rolünü korur)
    if (!FEATURES.partner && role.code === "PARTNER" && (!id || (await db.user.findUnique({ where: { id }, select: { roleId: true } }))?.roleId !== role.id)) throw new UserError("Rol seçin");
    const partnerId = role.code === "PARTNER" ? optStr(fd, "partnerId") : null;
    if (role.code === "PARTNER" && !partnerId) throw new UserError("Partner rolündeki kullanıcı için partner firma seçin");
    const branchId = optStr(fd, "branchId");
    const dupe = await db.user.findUnique({ where: { email } });
    if (dupe && dupe.id !== id) throw new UserError("Bu e-posta ile kayıtlı bir kullanıcı var");
    const data = { name, email, phone: normPhone(optStr(fd, "phone")), roleId: role.id, partnerId, branchId };

    if (id) {
      const old = await db.user.findUnique({ where: { id }, include: { role: true } });
      if (!old) throw new UserError("Kullanıcı bulunamadı");
      guardSuper(me, old.role.code);
      if (old.id !== me.id) await guardUserPower(me, old.id);
      if (old.id === me.id && old.roleId !== role.id) throw new UserError("Kendi rolünüzü değiştiremezsiniz");
      if (old.role.code === "SUPERADMIN" && role.code !== "SUPERADMIN" && old.isActive && (await superCount()) <= 1) throw new UserError("Son süperadminin rolü değiştirilemez");
      await db.user.update({ where: { id }, data });
      await audit(me, "UPDATE", "User", { entityId: id, label: name, changes: diff(old as unknown as Record<string, unknown>, data, { name: "Ad", email: "E-posta", phone: "Telefon", roleId: "Rol", partnerId: "Partner firma", branchId: "Şube" }) });
      if (old.roleId !== role.id) await pruneOverrides(id);
      await ensureStaffBoxes(id);
      // Rolü yönetici / partnerden çalışan rolüne geçen hesaba personel kartı (kartı varsa dokunmaz)
      if (old.roleId !== role.id) await kullaniciPersonelKarti(id);
      return done("Kullanıcı kaydedildi", "/ayarlar/kullanicilar");
    }
    const p1 = str(fd, "password"), p2 = str(fd, "passwordConfirm");
    if (p1.length < 8) throw new UserError("Şifre en az 8 karakter olmalı");
    if (p1 !== p2) throw new UserError("Şifreler aynı değil");
    const u = await db.user.create({ data: { ...data, passwordHash: await bcrypt.hash(p1, 10) } });
    await audit(me, "CREATE", "User", { entityId: u.id, label: name });
    await ensureStaffBoxes(u.id);
    // [MÜŞTERİ 2026-12-18] yeni girişe bağlı personel kartı (yönetici ve partner hariç)
    await kullaniciPersonelKarti(u.id);
    return done("Kullanıcı eklendi", "/ayarlar/kullanicilar");
  });
}

export async function setUserPassword(fd: FormData) {
  const me = await requirePerm("users.manage");
  return attempt(async () => {
    const u = await db.user.findUnique({ where: { id: str(fd, "id") }, include: { role: true } });
    if (!u) throw new UserError("Kullanıcı bulunamadı");
    guardSuper(me, u.role.code);
    if (u.id !== me.id) await guardUserPower(me, u.id);
    const p1 = str(fd, "password"), p2 = str(fd, "passwordConfirm");
    if (p1.length < 8) throw new UserError("Şifre en az 8 karakter olmalı");
    if (p1 !== p2) throw new UserError("Şifreler aynı değil");
    await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(p1, 10), sessionsValidAfter: sessionCutoff() } });
    if (u.id === me.id && !me.impersonatorId) await setSession({ uid: me.id });
    await audit(me, "UPDATE", "User", { entityId: u.id, label: u.name, changes: [{ field: "password", label: "Şifre", before: "•••", after: "•••" }] });
    return done(`${u.name} için şifre değişti`);
  });
}

export async function toggleUserActive(fd: FormData) {
  const me = await requirePerm("users.manage");
  return attempt(async () => {
    const u = await db.user.findUnique({ where: { id: str(fd, "id") }, include: { role: true } });
    if (!u) throw new UserError("Kullanıcı bulunamadı");
    if (u.id === me.id) throw new UserError("Kendi hesabınızı pasif yapamazsınız");
    guardSuper(me, u.role.code);
    await guardUserPower(me, u.id);
    if (u.isActive && u.role.code === "SUPERADMIN" && (await superCount()) <= 1) throw new UserError("Son süperadmin pasif yapılamaz");
    await db.user.update({ where: { id: u.id }, data: { isActive: !u.isActive } });
    await audit(me, "UPDATE", "User", { entityId: u.id, label: u.name, changes: [{ field: "isActive", label: "Durum", before: u.isActive ? "Aktif" : "Pasif", after: u.isActive ? "Pasif" : "Aktif" }] });
    return done(`${u.name} ${u.isActive ? "pasif" : "aktif"} yapıldı`);
  });
}

/** Sil: hiçbir kaydı yoksa siler; işi, kasa/stok hareketi veya geçmiş kaydı varsa pasif yapar (16-ayarlar.md). */
export async function deleteUser(fd: FormData) {
  const me = await requirePerm("users.manage");
  return attempt(async () => {
    const u = await db.user.findUnique({ where: { id: str(fd, "id") }, include: { role: true, cashbox: true, vanWarehouse: true } });
    if (!u) throw new UserError("Kullanıcı bulunamadı");
    if (u.id === me.id) throw new UserError("Kendi hesabınızı silemezsiniz");
    guardSuper(me, u.role.code);
    await guardUserPower(me, u.id);
    if (u.role.code === "SUPERADMIN" && u.isActive && (await superCount()) <= 1) throw new UserError("Son süperadmin silinemez");
    try {
      await db.$transaction(async (tx) => {
        if (u.cashbox) await tx.cashbox.delete({ where: { id: u.cashbox.id } });
        if (u.vanWarehouse) await tx.warehouse.delete({ where: { id: u.vanWarehouse.id } });
        await tx.user.delete({ where: { id: u.id } });
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2003" || e.code === "P2014")) {
        await db.user.update({ where: { id: u.id }, data: { isActive: false } });
        await audit(me, "UPDATE", "User", { entityId: u.id, label: u.name, changes: [{ field: "isActive", label: "Durum", before: u.isActive ? "Aktif" : "Pasif", after: "Pasif" }] });
        return done(`${u.name} kayıtlı servisleri veya hareketleri olduğu için silinmedi, pasif yapıldı`);
      }
      throw e;
    }
    await audit(me, "DELETE", "User", { entityId: u.id, label: u.name });
    return done("Kullanıcı silindi");
  });
}

/* ───────────── Roller ───────────── */

function roleCode(name: string) {
  const map: Record<string, string> = { ç: "C", ğ: "G", ı: "I", ö: "O", ş: "S", ü: "U", Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U" };
  const base = name.replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => map[c]).toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 24) || "ROL";
  return `${base}_${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export async function saveRole(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const id = optStr(fd, "id");
    const name = str(fd, "name");
    if (!name) throw new UserError("Rol adı boş olamaz");
    const description = optStr(fd, "description");
    if (id) {
      const old = await db.role.findUnique({ where: { id } });
      if (!old) throw new UserError("Rol bulunamadı");
      if (old.code === "SUPERADMIN" && !me.isSuper) throw new UserError("Süperadmin rolünü yalnız süperadmin değiştirebilir");
      await db.role.update({ where: { id }, data: { name, description } });
      await audit(me, "UPDATE", "Role", { entityId: id, label: name, changes: diff(old as unknown as Record<string, unknown>, { name, description }, { name: "Rol adı", description: "Açıklama" }) });
      return done("Rol kaydedildi");
    }
    const from = optStr(fd, "copyFrom");
    let perms: string[] = [];
    if (from) {
      const src = await db.role.findUnique({ where: { id: from }, include: { permissions: true } });
      if (src?.code === "SUPERADMIN" || src?.code === "PARTNER") throw new UserError("Süperadmin ve Partner rolünden kopyalanamaz");
      perms = src?.permissions.map((p) => p.permission) ?? [];
      assertSubset(me, perms, "Yalnız sizde olan yetkileri taşıyan bir rolden kopyalayabilirsiniz");
    }
    const typed = optStr(fd, "code")?.toUpperCase();
    if (typed && !/^[A-Z][A-Z0-9_]{1,29}$/.test(typed)) throw new UserError("Kod harfle başlamalı; yalnız A-Z, 0-9 ve _ (en fazla 30 karakter)");
    if (typed && (await db.role.findUnique({ where: { code: typed } }))) throw new UserError("Bu kodla bir rol zaten var");
    const r = await db.role.create({ data: { code: typed ?? roleCode(name), name, description, permissions: { create: perms.map((permission) => ({ permission })) } } });
    await audit(me, "CREATE", "Role", { entityId: r.id, label: name });
    return done("Rol eklendi", `/personel/yetkiler/${r.id}`);
  });
}

type RoleWithPerms = { id: string; code: string; name: string; permissions: { permission: string }[] };

/** Bir rolün istenen yetki kümesine göre eklenecek/kaldırılacak yetkileri bulur; kurallar tek yerde. */
function planRolePerms(me: CurrentUser, r: RoleWithPerms, wanted: unknown[]) {
  if (r.code === "SUPERADMIN") throw new UserError("Süperadmin her şeye erişir, kısıtlanamaz");
  if (r.code === "PARTNER") throw new UserError("Partner rolü yalnız partner ekranını görür; yetkileri değiştirilemez");
  const want = new Set(wanted.filter((p): p is string => typeof p === "string" && ALL_PERMS.includes(p)));
  const had = new Set(r.permissions.map((p) => p.permission));
  if (r.id === me.roleId && had.has("roles.manage") && !want.has("roles.manage")) throw new UserError("Kendi rolünüzden roller yetkisini kaldıramazsınız");
  const add = [...want].filter((p) => !had.has(p));
  // Kimse kendisinde olmayan yetkiyi (kendi rolüne de) veremez; aksi halde roller yetkisi tam yönetici olmak demekti
  assertSubset(me, add, `"${r.name}" rolüne yalnız sizde olan yetkileri verebilirsiniz`);
  return { add, del: [...had].filter((p) => !want.has(p)) };
}

const ownRoleNote = (me: CurrentUser, roleId: string, add: string[]) =>
  roleId === me.roleId && add.length ? " Kendi rolünüze yetki verdiniz; bu yetkiler sizde de hemen açıldı." : "";

export async function saveRolePerms(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const r = await db.role.findUnique({ where: { id: str(fd, "id") }, include: { permissions: true } });
    if (!r) throw new UserError("Rol bulunamadı");
    const { add, del } = planRolePerms(me, r, fd.getAll("perm"));
    await db.$transaction([
      db.rolePermission.deleteMany({ where: { roleId: r.id, permission: { in: del } } }),
      db.rolePermission.createMany({ data: add.map((permission) => ({ roleId: r.id, permission })) }),
    ]);
    if (add.length || del.length) await audit(me, "UPDATE", "Role", { entityId: r.id, label: r.name, changes: [{ field: "permissions", label: "Yetkiler", before: del.join(", ") || "—", after: add.join(", ") || "—" }] });
    return done(add.length || del.length ? `Yetkiler kaydedildi (${add.length} açıldı, ${del.length} kapandı).${ownRoleNote(me, r.id, add)}` : "Değişiklik yok");
  });
}

/** Yetki tablosu: tüm rollerin işaretleri tek "Yetkileri kaydet" ile birlikte kaydedilir (19-yetki-matrisi.md satır 6). */
export async function saveAllRolePerms(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const ids = [...new Set(fd.getAll("role").map(String))];
    if (!ids.length) throw new UserError("Kaydedilecek rol yok");
    const roles = await db.role.findMany({ where: { id: { in: ids } }, include: { permissions: true } });
    if (roles.length !== ids.length) throw new UserError("Rol bulunamadı; sayfayı yenileyin");
    const plans = roles.map((r) => ({ r, ...planRolePerms(me, r, fd.getAll(`p_${r.id}`)) })).filter((x) => x.add.length || x.del.length);
    if (!plans.length) return done("Değişiklik yok");
    await db.$transaction(plans.flatMap(({ r, add, del }) => [
      db.rolePermission.deleteMany({ where: { roleId: r.id, permission: { in: del } } }),
      db.rolePermission.createMany({ data: add.map((permission) => ({ roleId: r.id, permission })) }),
    ]));
    for (const { r, add, del } of plans) await audit(me, "UPDATE", "Role", { entityId: r.id, label: r.name, changes: [{ field: "permissions", label: "Yetkiler", before: del.join(", ") || "—", after: add.join(", ") || "—" }] });
    const a = plans.reduce((t, x) => t + x.add.length, 0), k = plans.reduce((t, x) => t + x.del.length, 0);
    const own = plans.find((x) => x.r.id === me.roleId);
    return done(`${plans.length} rolün yetkileri kaydedildi (${a} açıldı, ${k} kapandı).${own ? ownRoleNote(me, own.r.id, own.add) : ""}`);
  });
}

export async function copyRole(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const src = await db.role.findUnique({ where: { id: str(fd, "id") }, include: { permissions: true } });
    if (!src) throw new UserError("Rol bulunamadı");
    if (src.code === "SUPERADMIN" || src.code === "PARTNER") throw new UserError("Süperadmin ve Partner rolü kopyalanamaz");
    assertSubset(me, src.permissions.map((p) => p.permission), "Yalnız sizde olan yetkileri taşıyan bir rolü kopyalayabilirsiniz");
    const name = `${src.name} (kopya)`;
    const r = await db.role.create({ data: { code: roleCode(name), name, description: src.description, permissions: { create: src.permissions.map((p) => ({ permission: p.permission })) } } });
    await audit(me, "CREATE", "Role", { entityId: r.id, label: name });
    return done("Rol kopyalandı", `/personel/yetkiler/${r.id}`);
  });
}

export async function resetRole(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const r = await db.role.findUnique({ where: { id: str(fd, "id") } });
    if (!r) throw new UserError("Rol bulunamadı");
    const def = ROLE_DEFAULTS[r.code] ?? null;
    if (!def) throw new UserError("Bu rolün sistem ilk ayarı yok");
    assertSubset(me, def, "İlk ayar sizde olmayan yetkiler içeriyor; yalnız süperadmin sıfırlayabilir");
    await db.$transaction([
      db.rolePermission.deleteMany({ where: { roleId: r.id } }),
      db.rolePermission.createMany({ data: def.map((permission) => ({ roleId: r.id, permission })) }),
    ]);
    await audit(me, "UPDATE", "Role", { entityId: r.id, label: r.name, changes: [{ field: "permissions", label: "Yetkiler", before: "—", after: "Sistemin ilk ayarı" }] });
    return done("Rol sistemin ilk ayarına döndü");
  });
}

export async function deleteRole(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const r = await db.role.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { users: true } } } });
    if (!r) throw new UserError("Rol bulunamadı");
    if (r.isSystem || r.isDefault) throw new UserError("Sistem rolleri silinemez");
    if (r._count.users) throw new UserError("Bu rolde kullanıcı var; önce kullanıcıları başka role alın");
    await db.role.delete({ where: { id: r.id } });
    await audit(me, "DELETE", "Role", { entityId: r.id, label: r.name });
    return done("Rol silindi", "/personel/yetkiler");
  });
}

/* ───────────── Menü düzeni ───────────── */

export async function saveMenuLayout(fd: FormData) {
  const me = await requirePerm("roles.manage");
  const keys = all(fd, "key").filter((k) => MENU.some((m) => m.key === k));
  const items: MenuOverride[] = keys.map((key, i) => {
    const m = MENU.find((x) => x.key === key)!;
    const icon = str(fd, `icon_${key}`);
    const parent = key === "settings" || key === "home" ? "" : str(fd, `parent_${key}`);
    const kids = all(fd, `kid_${key}`).filter((h) => m.children?.some((c) => c.href === h)).map((href, j) => ({
      href, order: Number(fd.get(`kidOrder_${key}_${href}`)) || j + 1, label: str(fd, `kidLabel_${key}_${href}`) || undefined, hidden: bool(fd, `kidHidden_${key}_${href}`) ? true : m.children?.find((c) => c.href === href)?.tabOnly ? false : undefined,
    }));
    return {
      key, order: Number(fd.get(`order_${key}`)) || i + 1, label: str(fd, `label_${key}`) || undefined,
      hidden: key === "settings" ? false : bool(fd, `hidden_${key}`), favorite: bool(fd, `fav_${key}`),
      favOrder: Number(fd.get(`favOrder_${key}`)) || undefined,
      icon: validIcon(icon) && icon !== DEFAULT_ICON[key] ? icon : undefined,
      parentKey: parent && parent !== key && MENU.some((x) => x.key === parent) ? parent : undefined,
      kids: kids.length ? kids : undefined,
    };
  });
  // Taşınan menünün altına başka menü taşınmaz (tek seviye)
  for (const it of items) if (it.parentKey && items.find((x) => x.key === it.parentKey)?.parentKey) it.parentKey = undefined;
  const move = str(fd, "move");
  if (move) {
    const [key, dir] = move.split(":");
    items.sort((a, b) => a.order - b.order);
    const i = items.findIndex((x) => x.key === key), j = dir === "up" ? i - 1 : i + 1;
    if (i >= 0 && j >= 0 && j < items.length) [items[i], items[j]] = [items[j], items[i]];
    items.forEach((x, k) => (x.order = k + 1));
  }
  await setSetting("menu.layout", items);
  await audit(me, "UPDATE", "Setting", { entityId: "menu.layout", label: "menu.layout" });
  return done(move ? undefined : "Menü düzeni kaydedildi");
}

export async function resetMenuLayout() {
  const me = await requirePerm("roles.manage");
  await db.setting.deleteMany({ where: { key: "menu.layout" } });
  await audit(me, "UPDATE", "Setting", { entityId: "menu.layout", label: "menu.layout", changes: [{ field: "menu.layout", before: "özel", after: "varsayılan" }] });
  return done("Menü varsayılana döndü");
}

/* ───────────── Banka hesapları ───────────── */

const CURRENCIES: CurrencyCode[] = ["TRY", "USD", "EUR", "GBP"] as CurrencyCode[];

export async function saveBank(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  return attempt(async () => {
    const id = optStr(fd, "id");
    const name = str(fd, "name");
    if (!name) throw new UserError("Banka adı boş olamaz");
    const currency = str(fd, "currency") as CurrencyCode;
    if (!CURRENCIES.includes(currency)) throw new UserError("Hesap türü seçin");
    const iban = optStr(fd, "iban")?.replace(/\s+/g, "").toUpperCase() ?? null;
    if (iban && !/^TR\d{24}$/.test(iban)) throw new UserError("IBAN TR ile başlayan 26 karakter olmalı");
    const data = {
      name, branch: optStr(fd, "branch"), accountHolder: optStr(fd, "accountHolder"), currency, accountNo: optStr(fd, "accountNo"), iban,
      showOnDocs: bool(fd, "showOnDocs"), isDefault: bool(fd, "isDefault"), notes: optStr(fd, "notes"),
      kind: BANK_KIND[str(fd, "kind")] ? str(fd, "kind") : "VADESIZ", bankName: optStr(fd, "bankName"), parentId: optStr(fd, "parentId"),
      creditLimit: optNum(fd, "creditLimit"), interestRate: optNum(fd, "interestRate"), openedAt: parseDate(str(fd, "openedAt")), closedAt: parseDate(str(fd, "closedAt")),
    };
    const card = data.kind === "KREDI_KARTI";
    const dayOf = (k: string) => { const v = optNum(fd, k); return v == null ? null : Math.trunc(v); };
    // [MÜŞTERİ 2026-12-24] türe göre gizlenen alanlar da gönderilir: tür değişince kayıtlı değer silinmez (yalnız kartta denetlenir)
    const statementDay = dayOf("statementDay"), dueDay = dayOf("dueDay");
    if (card && !(statementDay && statementDay >= 1 && statementDay <= 28)) throw new UserError("Kredi kartı için hesap kesim gününü girin (1-28)");
    if (card && !(dueDay && dueDay >= 1 && dueDay <= 28)) throw new UserError("Kredi kartı için son ödeme gününü girin (1-28)");
    const last4raw = optStr(fd, "last4");
    if (card && last4raw && !/^\d{4}$/.test(last4raw)) throw new UserError("Kartın yalnız son 4 hanesini yazın (kart numarası saklanmaz)");
    const last4 = last4raw && /^\d{4}$/.test(last4raw) ? last4raw : null;
    Object.assign(data, { statementDay: statementDay && statementDay >= 1 && statementDay <= 28 ? statementDay : null, dueDay: dueDay && dueDay >= 1 && dueDay <= 28 ? dueDay : null, last4, cardHolderUserId: optStr(fd, "cardHolderUserId"), ...(card ? { showOnDocs: false } : {}) });
    if (id) {
      const cur = await db.bankAccount.findUnique({ where: { id }, include: { _count: { select: { movements: true, cardTxs: true, posDevices: true } } } });
      if (cur && card && cur.kind !== "KREDI_KARTI" && (cur._count.movements || cur._count.posDevices)) throw new UserError("Para hareketi ya da kartla ödeme bilgisi olan hesap kredi kartına çevrilemez; kart için yeni hesap açın");
      if (cur && !card && cur.kind === "KREDI_KARTI" && cur._count.cardTxs) throw new UserError("Hareketi olan kredi kartının türü değiştirilemez");
    }
    if (card && data.parentId) throw new UserError("Kredi kartı alt hesap olarak açılmaz");
    if (data.parentId && data.parentId === id) throw new UserError("Hesap kendisinin alt hesabı olamaz");
    if (data.parentId) {
      const parent = await db.bankAccount.findUnique({ where: { id: data.parentId }, select: { parentId: true } });
      if (!parent) throw new UserError("Ana hesap bulunamadı");
      if (parent.parentId) throw new UserError("Alt hesabın altına hesap açılmaz; ana hesabı seçin");
    }
    const saved = await db.$transaction(async (tx) => {
      if (data.isDefault) await tx.bankAccount.updateMany({ where: { currency, isDefault: true, ...(id ? { NOT: { id } } : {}) }, data: { isDefault: false } });
      const b = id ? await tx.bankAccount.update({ where: { id }, data }) : await tx.bankAccount.create({ data });
      // [MÜŞTERİ 2026-12-24] kartla ödeme bilgisi (isteğe bağlı) banka hesabının kartında; arkada bankaya bağlı POS kaydında tutulur
      if (!card && fd.has("posCommissionRate")) {
        const rate = optNum(fd, "posCommissionRate"), valorDays = Math.max(0, Math.round(optNum(fd, "posValorDays") ?? 0));
        if (rate != null && !(rate >= 0 && rate < 100)) throw new UserError("Kart komisyonu 0 ile 100 arasında olmalı");
        const main = await mainPosOf(tx, b.id);
        if (main) await tx.posDevice.update({ where: { id: main.id }, data: { commissionRate: rate, valorDays } });
        else if (rate != null || valorDays) await tx.posDevice.create({ data: { name: b.name, bankAccountId: b.id, commissionRate: rate, valorDays } });
      }
      return b;
    });
    await audit(me, id ? "UPDATE" : "CREATE", "BankAccount", { entityId: saved.id, label: name });
    return done("Banka hesabı kaydedildi", "/finans/bankalar");
  });
}

export async function deleteBank(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  const b = await db.bankAccount.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { posDevices: true, movements: true, cardTxs: true } } } });
  if (!b) return fail("Banka hesabı bulunamadı");
  if (b._count.cardTxs) return fail("Bu kartta hareket var; silinemez, kapanış tarihi girerek kapatın");
  if (b._count.movements) return fail("Bu hesapta para hareketi var; silinemez");
  const posIds = (await db.posDevice.findMany({ where: { bankAccountId: b.id }, select: { id: true } })).map((x) => x.id);
  if (posIds.length && (await db.payment.count({ where: { posDeviceId: { in: posIds } } }) || await db.rentalPayment.count({ where: { posDeviceId: { in: posIds } } })))
    return fail("Bu hesapla kartla ödeme alınmış; silinemez, kapanış tarihi girerek kapatın");
  await db.$transaction(async (tx) => {
    // kartla ödeme bilgisi (komisyon, taksit oranları) hesapla birlikte silinir
    if (posIds.length) { await tx.posRate.deleteMany({ where: { posDeviceId: { in: posIds } } }); await tx.posDevice.deleteMany({ where: { id: { in: posIds } } }); }
    await tx.bankAccount.delete({ where: { id: b.id } });
  });
  await audit(me, "DELETE", "BankAccount", { entityId: b.id, label: b.name });
  return done("Banka hesabı silindi", "/finans/bankalar");
}

/* ───────────── Entegrasyonlar ───────────── */

/** Gizli alan boş gelirse eski değer korunur; gizli değerler hiçbir sayfaya geri yazılmaz ve işlem geçmişine girmez. */
export async function saveIntegration(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  return attempt(async () => {
    const def = INTEGRATIONS.find((i) => i.key === str(fd, "key"));
    if (!def) throw new UserError("Bilinmeyen entegrasyon");
    const old = await db.integrationSetting.findUnique({ where: { key: def.key } });
    const oldCfg = (old?.config ?? {}) as Record<string, unknown>;
    const cfg: Record<string, unknown> = {};
    const changes: { field: string; label: string; before: unknown; after: unknown }[] = [];
    for (const f of def.fields) {
      const raw = str(fd, f.k);
      let v: unknown = raw;
      if (f.secret && !raw) v = oldCfg[f.k] ?? "";
      else if (f.secret) v = raw; // aşağıda şifrelenir
      else if (f.type === "number") v = raw === "" ? "" : Number(raw.replace(",", "."));
      if (f.type === "bank" && raw && !(await db.bankAccount.findUnique({ where: { id: raw } }))) throw new UserError("Banka hesabı bulunamadı");
      if (f.type === "select" && f.options && !f.options.some(([k]) => k === raw)) v = f.def ?? f.options[0]?.[0] ?? "";
      if (def.key === "EFATURA" && /Url$/.test(f.k) && raw && !/^https:\/\/[^\s/]+/i.test(raw)) throw new UserError(`${f.label}: https:// ile başlayan bir adres olmalı`);
      cfg[f.k] = v;
      if ((oldCfg[f.k] ?? "") !== v) changes.push({ field: f.k, label: f.label, before: f.secret ? (oldCfg[f.k] ? "kayıtlı" : "—") : oldCfg[f.k] ?? "", after: f.secret ? (v ? "kayıtlı" : "—") : v });
    }
    // Servis adresinin sunucusu değiştiyse kayıtlı şifre/anahtarlar yeni adrese kendiliğinden gitmesin: yeniden girilmeli
    const hostOf = (v: unknown) => { try { return new URL(String(v)).host.toLowerCase(); } catch { return ""; } };
    const movedUrl = def.fields.find((f) => !f.secret && /url$/i.test(f.k) && !/portal/i.test(f.k)
      && hostOf(cfg[f.k] || f.def || "") !== hostOf(oldCfg[f.k] || f.def || "") && hostOf(cfg[f.k] || f.def || ""));
    const keptSecret = def.fields.some((f) => f.secret && !str(fd, f.k) && oldCfg[f.k]);
    if (movedUrl && keptSecret) throw new UserError(`${movedUrl.label} değişti: güvenlik için şifre ve anahtar alanlarını da yeniden yazın`);
    const enabled = bool(fd, "enabled");
    const testMode = def.testMode ? bool(fd, "testMode") : true;
    await db.$transaction(async (tx) => {
      if (enabled && SMS_KEYS.includes(def.key)) await tx.integrationSetting.updateMany({ where: { key: { in: SMS_KEYS.filter((k) => k !== def.key) } }, data: { enabled: false } });
      const isDefault = enabled ? old?.isDefault ?? false : false;
      await tx.integrationSetting.upsert({
        where: { key: def.key },
        update: { enabled, testMode, isDefault, config: cfgSealed(def.key, cfg) as Prisma.InputJsonValue },
        create: { key: def.key, enabled, testMode, isDefault, config: cfgSealed(def.key, cfg) as Prisma.InputJsonValue },
      });
    });
    if (old?.enabled !== enabled) changes.push({ field: "enabled", label: "Aktif", before: old?.enabled ? "Evet" : "Hayır", after: enabled ? "Evet" : "Hayır" });
    await audit(me, old ? "UPDATE" : "CREATE", "IntegrationSetting", { entityId: def.key, label: def.label, changes });
    return done(`${def.label} kaydedildi`);
  });
}

export async function setDefaultPayProvider(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const key = str(fd, "provider");
  if (!PAY_KEYS.includes(key)) return fail("Sağlayıcı seçin");
  const s = await db.integrationSetting.findUnique({ where: { key } });
  if (!s?.enabled) return fail("Kapalı sağlayıcı varsayılan yapılamaz");
  await db.$transaction([
    db.integrationSetting.updateMany({ where: { key: { in: PAY_KEYS } }, data: { isDefault: false } }),
    db.integrationSetting.update({ where: { key }, data: { isDefault: true } }),
  ]);
  await audit(me, "UPDATE", "IntegrationSetting", { entityId: key, label: "Varsayılan ödeme sağlayıcısı", changes: [{ field: "isDefault", before: null, after: key }] });
  return done("Varsayılan ödeme sağlayıcısı kaydedildi");
}

/* ───────────── Partner firmalar ───────────── */

export async function savePartner(fd: FormData) {
  const me = await requirePerm("partners.manage");
  return attempt(async () => {
    const id = optStr(fd, "id");
    const name = str(fd, "name");
    if (!name) throw new UserError("Firma adı boş olamaz");
    const email = optStr(fd, "email");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new UserError("E-posta geçersiz");
    const data = { name, city: optStr(fd, "city"), phone: normPhone(optStr(fd, "phone")), email, notes: optStr(fd, "notes") };
    if (id) {
      const old = await db.partner.findUnique({ where: { id } });
      if (!old) throw new UserError("Partner bulunamadı");
      const upd = { ...data, autoStockTransfer: bool(fd, "autoStockTransfer") };
      await db.partner.update({ where: { id }, data: upd });
      await audit(me, "UPDATE", "Partner", { entityId: id, label: name, changes: diff(old as unknown as Record<string, unknown>, upd, { name: "Firma adı", city: "İl", phone: "Telefon", email: "E-posta", notes: "Not", autoStockTransfer: "Otomatik stok transferi" }) });
      return done("Partner kaydedildi", "/ayarlar/partnerler");
    }
    const p = await db.$transaction(async (tx) => {
      const p = await tx.partner.create({ data });
      await tx.cashbox.create({ data: { type: "PARTNER", name: `${name} Kasası`, partnerId: p.id } });
      await tx.warehouse.create({ data: { type: "PARTNER", name: `${name} Deposu`, partnerId: p.id } });
      return p;
    });
    await audit(me, "CREATE", "Partner", { entityId: p.id, label: name });
    return done("Partner eklendi; kasası ve deposu açıldı", "/ayarlar/partnerler");
  });
}

export async function deletePartner(fd: FormData) {
  const me = await requirePerm("partners.manage");
  return attempt(async () => {
    const p = await db.partner.findUnique({
      where: { id: str(fd, "id") },
      include: { _count: { select: { customers: true, users: true, workOrders: true, settlements: true } }, cashbox: { include: { _count: { select: { movements: true } } } }, warehouse: { include: { _count: { select: { levels: true, movements: true } } } } },
    });
    if (!p) throw new UserError("Partner bulunamadı");
    const c = p._count;
    const [earn, loans] = await Promise.all([db.earning.count({ where: { partnerId: p.id } }), db.partnerLoan.count({ where: { partnerId: p.id } })]);
    if (earn || loans || c.customers || c.users || c.workOrders || c.settlements || p.cashbox?._count.movements || p.warehouse?._count.levels || p.warehouse?._count.movements)
      throw new UserError("Bu partnerin müşterisi, kullanıcısı, servisi, kasa veya stok hareketi var; silinemez");
    await db.$transaction(async (tx) => {
      if (p.cashbox) await tx.cashbox.delete({ where: { id: p.cashbox.id } });
      if (p.warehouse) await tx.warehouse.delete({ where: { id: p.warehouse.id } });
      await tx.partner.delete({ where: { id: p.id } });
    });
    await audit(me, "DELETE", "Partner", { entityId: p.id, label: p.name });
    return done("Partner silindi", "/ayarlar/partnerler");
  });
}

/* ───────────── Belge numaraları (Wolvox: Fiş / fatura sayaçları) ───────────── */

export async function saveDocCounter(fd: FormData) {
  const me = await requirePerm("settings.general");
  const id = optStr(fd, "id");
  await attempt(async () => {
    const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
    const docType = str(fd, "docType");
    const name = str(fd, "name");
    if (!/^[A-Z0-9_-]{1,20}$/.test(code)) throw new UserError("Sayaç kodu 1-20 harf / rakam olmalı (ör. SF)");
    if (!isDocType(docType)) throw new UserError("Belge türünü seçin");
    if (!name) throw new UserError("Açıklama yazın");
    const digits = Math.trunc(num(fd, "digits"));
    const next = Math.trunc(num(fd, "next"));
    if (!(digits >= 1 && digits <= 12)) throw new UserError("Basamak sayısı 1 ile 12 arasında olmalı");
    if (!(next >= 1)) throw new UserError("Sıradaki numara 1 ya da daha büyük olmalı");
    const prefix = str(fd, "prefix"), suffix = str(fd, "suffix");
    if (prefix.length > 10 || suffix.length > 10) throw new UserError("Başına ve sonuna eklenen en çok 10 karakter olabilir");
    const isDefault = bool(fd, "isDefault"), active = bool(fd, "active");
    if (isDefault && !active) throw new UserError("Pasif sayaç varsayılan olamaz");
    const data = { code, docType, name, series: optStr(fd, "series"), prefix, suffix, digits, next, yearly: bool(fd, "yearly"), isDefault, active };
    const dup = await db.docCounter.findFirst({ where: { code, ...(id ? { NOT: { id } } : {}) } });
    if (dup) throw new UserError(`${code} kodlu sayaç zaten var`);
    await db.$transaction(async (tx) => {
      // Bir belge türünde tek varsayılan olur (Wolvox: VARSAYILAN)
      if (isDefault) await tx.docCounter.updateMany({ where: { docType, ...(id ? { NOT: { id } } : {}) }, data: { isDefault: false } });
      if (id) {
        const old = await tx.docCounter.findUnique({ where: { id } });
        if (!old) throw new UserError("Sayaç bulunamadı");
        // Yıllık sayaç yeni açıldıysa ya da sıradaki numara elle değiştiyse girilen numara bu yılın numarası sayılır
        await tx.docCounter.update({ where: { id }, data: { ...data, ...(data.yearly && (next !== old.next || !old.yearly) ? { year: thisYear() } : {}) } });
        await audit(me, "UPDATE", "DocCounter", { entityId: id, label: `${code} · ${DOC_TYPES[docType]}`, changes: diff(old as unknown as Record<string, unknown>, data, { code: "Kod", name: "Açıklama", prefix: "Başına ekle", suffix: "Sonuna ekle", digits: "Basamak", next: "Sıradaki numara", yearly: "Yıl ekle", isDefault: "Varsayılan", active: "Kullanımda" }) });
      } else {
        const c = await tx.docCounter.create({ data: { ...data, year: data.yearly ? thisYear() : null } });
        await audit(me, "CREATE", "DocCounter", { entityId: c.id, label: `${code} · ${DOC_TYPES[docType]}` });
      }
    });
  });
  return done("Sayaç kaydedildi", "/ayarlar/belge-numaralari");
}

/**
 * [MÜŞTERİ REVİZE 2026-12-17] Kişiye özel yetki: her yetki için "rolden" (kayıt yok), "ver" ya da "al".
 * Yalnız kullanıcı yönetimi yetkisiyle; süperadmine ve kendi hesabınıza uygulanmaz. Süperadmin olmayan yönetici
 * yalnız kendisinde olan yetkileri verip alabilir. Değişiklik işlem geçmişine yazılır.
 */
export async function saveUserPerms(fd: FormData) {
  const me = await requireSuper();
  return attempt(async () => {
    const u = await db.user.findUnique({ where: { id: str(fd, "id") }, include: { role: { include: { permissions: true } }, permOverrides: true, employee: { select: { id: true } } } });
    if (!u) throw new UserError("Kullanıcı bulunamadı");
    if (u.id === me.id) throw new UserError("Kendi yetkilerinizi değiştiremezsiniz; başka bir yönetici değiştirebilir");
    if (u.role.code === "SUPERADMIN") throw new UserError("Süperadmin her yetkiye sahiptir; kişiye özel yetki uygulanmaz");
    if (u.role.code === "PARTNER") throw new UserError("Partner rolündeki kullanıcıya kişiye özel yetki verilmez");
    await guardUserPower(me, u.id);
    // [MÜŞTERİ 2026-12-28] Rol (hazır yetkiler) bu kartta seçilir; işaretli kutular kişinin yetkileri, rolden farkı kişiye özel kaydedilir
    const role = await db.role.findUnique({ where: { id: str(fd, "preset") || u.roleId }, include: { permissions: true } });
    if (!role || role.code === "SUPERADMIN" || role.code === "PARTNER") throw new UserError("Rol seçin");
    const roleChanged = role.id !== u.roleId;
    if (roleChanged) await guardRolePower(me, role.id);
    const rp = new Set(role.permissions.map((p) => p.permission));
    const visible = VISIBLE_PERM_GROUPS.flatMap((g) => g.perms.map((p) => p.key));
    const want = new Set(fd.getAll("perm").map(String).filter((k) => visible.includes(k)));
    const before = new Map(u.permOverrides.map((o) => [o.permission, o.granted]));
    const after = new Map<string, boolean>();
    // Ekranda görünmeyen (kapalı modül) kayıtlar olduğu gibi kalır; rolde zaten olanı veren / olmayanı alan kayıt tutulmaz
    for (const [k, v] of before) if (!visible.includes(k) && v !== rp.has(k)) after.set(k, v);
    for (const k of visible) if (want.has(k) !== rp.has(k)) after.set(k, want.has(k));
    const oldEff = effectivePerms(u.role.permissions.map((p) => p.permission), u.permOverrides);
    const newEff = effectivePerms(rp, [...after].map(([permission, granted]) => ({ permission, granted })));
    const changed = visible.filter((k) => oldEff.has(k) !== newEff.has(k));
    const touched = [...new Set([...before.keys(), ...after.keys()])].filter((k) => before.get(k) !== after.get(k));
    if (!roleChanged && !touched.length) return done("Değişiklik yok");
    assertSubset(me, changed, "Yalnız sizde olan yetkileri verip alabilirsiniz");
    const label = new Map(VISIBLE_PERM_GROUPS.flatMap((g) => g.perms.map((p) => [p.key, p.label] as const)));
    await db.$transaction([
      ...(roleChanged ? [db.user.update({ where: { id: u.id }, data: { roleId: role.id } })] : []),
      db.userPermission.deleteMany({ where: { userId: u.id } }),
      db.userPermission.createMany({ data: [...after].map(([permission, granted]) => ({ userId: u.id, permission, granted })) }),
    ]);
    await audit(me, "UPDATE", "User", { entityId: u.id, label: `${u.name}: yetkiler`, changes: [
      ...(roleChanged ? [{ field: "roleId", label: "Rol", before: u.role.name, after: role.name }] : []),
      ...changed.map((k) => ({ field: `perm.${k}`, label: label.get(k) ?? k, before: oldEff.has(k) ? "Var" : "Yok", after: newEff.has(k) ? "Var" : "Yok" })),
    ] });
    await ensureStaffBoxes(u.id);
    if (roleChanged) await kullaniciPersonelKarti(u.id);
    return done(changed.length ? `${u.name}: ${changed.length} yetki değişti` : `${u.name}: rol ${role.name} oldu`, u.employee ? `/personel/${u.employee.id}#yetkiler` : `/ayarlar/kullanicilar/${u.id}`);
  });
}

/** [2026-12-22] Eksi stok: kapalıysa (varsayılan) işlem yapılır ve uyarı verilir; açıksa stok eksiye düşecekse çıkış durur (iş emri hariç). */
export async function saveNegStock(fd: FormData) {
  const me = await requirePerm("settings.general");
  const v = bool(fd, "block");
  await setNegBlocked(v);
  await audit(me, "UPDATE", "Setting", { label: `Eksi stok: ${v ? "engelle" : "yalnız uyar"}` });
  return done(v ? "Stok eksiye düşecekse işlem durdurulacak" : "Stok eksiye düşerse yalnız uyarı verilecek");
}
