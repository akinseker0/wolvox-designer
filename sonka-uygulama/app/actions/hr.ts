"use server";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requirePerm } from "@/lib/auth";
import { attempt, done, fail, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { n, normPhone, num, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove } from "@/lib/ledger";
import { monthBounds, monthKey, validMonth } from "@/lib/finance";
import { BLOOD_TYPES, EDUCATION_LEVELS, EMPLOYMENT_TYPES, tcValid } from "@/lib/hrLabels";
import { removeUpload, saveUpload } from "@/lib/upload";
import { balances, fullName, LEAVE_TYPES, MOVE_TYPES, salaryAt, leaveStatus, trYear, workDays } from "@/lib/hr";

type Tx = Prisma.TransactionClient;
const r2 = (x: number) => Math.round(x * 100) / 100;

async function source(tx: Tx, v: string): Promise<{ cashboxId?: string; bankAccountId?: string; method: PaymentMethod; label: string }> {
  const [k, id] = v.split(":");
  if (k === "box" && id) { const b = await tx.cashbox.findUnique({ where: { id } }); if (b) return { cashboxId: b.id, method: "CASH", label: b.name }; }
  if (k === "bank" && id) {
    const b = await tx.bankAccount.findUnique({ where: { id } });
    if (b?.kind === "KREDI_KARTI") throw new UserError("Personel ödemesi kredi kartından yapılmaz");
    // personel tutarları TL; dövizli hesaptan ödeme önce TL hesaba aktarılarak yapılır
    if (b && b.currency !== "TRY") throw new UserError(`${b.name} ${b.currency} hesabı; personel ödemesini TL kasa ya da bankadan yapın`);
    if (b) return { bankAccountId: b.id, method: "TRANSFER", label: b.name };
  }
  throw new UserError("Kasa veya banka seçin");
}

/** [MÜŞTERİ 2026-12-28] "sınır koyma ne yazılırsa o": yıllık izin hakkı yazıldığı gibi kaydedilir. Yalnız sayı olmayan
 *  ya da veritabanı alanına (Decimal 5,1: en çok 9999,9 ve tek ondalık) sığmayan değer reddedilir; sessizce yuvarlanmaz. */
function leaveRight(fd: FormData): number {
  const raw = str(fd, "annualLeaveDays").replace(/\s/g, "").replace(",", ".");
  if (!raw) throw new UserError("Yıllık izin hakkını yazın");
  if (!/^-?\d+(\.\d+)?$/.test(raw)) throw new UserError("Yıllık izin hakkı bir sayı olmalı");
  if (/\.\d{2,}$/.test(raw.replace(/0+$/, ""))) throw new UserError("Yıllık izin hakkında virgülden sonra en çok bir hane olabilir (ör. 14,5)");
  const x = Number(raw);
  if (Math.abs(x) > 9999.9) throw new UserError("Yıllık izin hakkı en çok 9999,9 gün yazılabilir");
  return x;
}

const pick = (v: string | null, allowed: string[]) => (v && allowed.includes(v) ? v : null);

function cleanIban(v: string | null) {
  if (!v) return null;
  const s = v.replace(/\s+/g, "").toUpperCase();
  if (!/^TR\d{24}$/.test(s)) throw new UserError("IBAN TR ile başlayan 26 karakter olmalı");
  return s;
}

// ─────────── [MÜŞTERİ 13a] Personel kartı ───────────
export async function saveEmployee(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const id = optStr(fd, "id");
  const saved = await attempt(async () => {
    const firstName = str(fd, "firstName").slice(0, 60), lastName = str(fd, "lastName").slice(0, 60);
    if (!firstName || !lastName) throw new UserError("Ad ve soyadı yazın");
    const code = optStr(fd, "code")?.slice(0, 30) ?? null;
    if (code && (await db.employee.findFirst({ where: { code, ...(id ? { id: { not: id } } : {}) } }))) throw new UserError(`${code} sicil numarası başka personelde`);
    const userId = optStr(fd, "userId");
    if (userId) {
      if (!(await db.user.findUnique({ where: { id: userId }, select: { id: true } }))) throw new UserError("Kullanıcı bulunamadı");
      const other = await db.employee.findFirst({ where: { userId, ...(id ? { id: { not: id } } : {}) } });
      if (other) throw new UserError(`Bu giriş hesabı ${fullName(other)} kartına bağlı`);
    }
    const branchId = optStr(fd, "branchId");
    const startDate = parseDate(str(fd, "startDate")), endDate = parseDate(str(fd, "endDate"));
    if (startDate && endDate && endDate < startDate) throw new UserError("Çıkış tarihi giriş tarihinden önce olamaz");
    const leave = leaveRight(fd), carry = num(fd, "leaveCarryOver");
    if (!(carry >= -60 && carry <= 200)) throw new UserError("Devreden izin günlerini kontrol edin");
    const mail = optStr(fd, "email");
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw new UserError("E-posta adresini kontrol edin");
    const data = {
      firstName, lastName, code, userId, branchId, title: optStr(fd, "title")?.slice(0, 80) ?? null,
      phone: normPhone(optStr(fd, "phone")) ?? optStr(fd, "phone"), mobile: normPhone(optStr(fd, "mobile")) ?? optStr(fd, "mobile"), email: mail,
      address: optStr(fd, "address")?.slice(0, 300) ?? null, emergencyName: optStr(fd, "emergencyName")?.slice(0, 80) ?? null,
      emergencyPhone: normPhone(optStr(fd, "emergencyPhone")) ?? optStr(fd, "emergencyPhone"), startDate, endDate,
      employmentType: pick(optStr(fd, "employmentType"), Object.keys(EMPLOYMENT_TYPES)), educationLevel: pick(optStr(fd, "educationLevel"), Object.keys(EDUCATION_LEVELS)),
      driverLicense: optStr(fd, "driverLicense")?.slice(0, 20) ?? null,
      annualLeaveDays: leave, leaveCarryOver: carry, note: optStr(fd, "note")?.slice(0, 500) ?? null,
      active: id ? fd.get("active") === "on" && !endDate : !endDate,
    };
    // Banka ve IBAN (maaşın gideceği hesap) yalnız maaş yetkisiyle değişir; değişiklik denetim kaydına önce / sonra yazılır
    const before = id ? await db.employee.findUnique({ where: { id }, select: { bankName: true, iban: true } }) : null;
    if (id && !before) throw new UserError("Personel bulunamadı");
    const bank = can(me, "hr.salary") ? { bankName: optStr(fd, "bankName")?.slice(0, 80) ?? null, iban: cleanIban(optStr(fd, "iban")) } : { bankName: before?.bankName ?? null, iban: before?.iban ?? null };
    // Kimlik ve özlük bilgileri (T.C. no, doğum, SGK, kan grubu) yalnız hr.manage ile; bu işlem zaten hr.manage ister
    const tcNo = optStr(fd, "tcNo")?.replace(/\s+/g, "") ?? null;
    if (tcNo && !tcValid(tcNo)) throw new UserError("T.C. kimlik numarası geçersiz");
    const birthDate = parseDate(str(fd, "birthDate"));
    if (birthDate && (birthDate > new Date() || birthDate.getFullYear() < 1920)) throw new UserError("Doğum tarihini kontrol edin");
    const ident = { tcNo, birthDate, birthPlace: optStr(fd, "birthPlace")?.slice(0, 60) ?? null, sgkNo: optStr(fd, "sgkNo")?.slice(0, 30) ?? null, bloodType: pick(optStr(fd, "bloodType"), BLOOD_TYPES) };
    const e = id ? await db.employee.update({ where: { id }, data: { ...data, ...ident, ...bank } }) : await db.employee.create({ data: { ...data, ...ident, ...bank } });
    const mask = (v: string | null | undefined) => (v ? `…${v.slice(-4)}` : "boş");
    const changes = (before?.iban ?? null) !== bank.iban || (before?.bankName ?? null) !== bank.bankName
      ? [{ field: "iban", label: "Banka / IBAN", before: `${before?.bankName ?? ""} ${mask(before?.iban)}`.trim(), after: `${bank.bankName ?? ""} ${mask(bank.iban)}`.trim() }] : [];
    await audit(me, id ? "UPDATE" : "CREATE", "Employee", { entityId: e.id, label: `Personel: ${fullName(e)}${id && changes.length ? " · banka / IBAN değişti" : ""}`, changes });
    return e.id;
  });
  return done("Kaydedildi", `/personel/${saved}`);
}

/** [MÜŞTERİ 2026-12-28] "izinlerde 14 gün vermiş ben değiştiremiyorum": İzinler sayfasında yıllık izin hakkı yerinde değişir.
 *  Yalnız yıllık hak yazılır; devreden izin olduğu gibi kalır. Sınır yok (leaveRight). */
export async function saveLeaveRight(fd: FormData) {
  const me = await requirePerm("hr.manage");
  return attempt(async () => {
    const e = await db.employee.findUnique({ where: { id: str(fd, "id") } });
    if (!e) throw new UserError("Personel bulunamadı");
    const leave = leaveRight(fd);
    const old = n(e.annualLeaveDays as never);
    if (old === leave) return done("Değişiklik yok");
    await db.employee.update({ where: { id: e.id }, data: { annualLeaveDays: leave } });
    const g = (v: number) => `${v.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} gün`;
    await audit(me, "UPDATE", "Employee", { entityId: e.id, label: `${fullName(e)} · yıllık izin hakkı`, changes: [{ field: "annualLeaveDays", label: "Yıllık izin hakkı", before: g(old), after: g(leave) }] });
    return done(`${fullName(e)}: yıllık izin hakkı ${g(leave)}`);
  });
}

/** Personel fotoğrafı: yükle ya da kaldır (remove=1). Görme: personel görme yetkisi; değiştirme: hr.manage. */
export async function setEmployeePhoto(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const e = await db.employee.findUnique({ where: { id: str(fd, "id") } });
  if (!e) return fail("Personel bulunamadı");
  if (fd.get("remove") === "1") {
    if (e.photoUrl) await removeUpload(e.photoUrl);
    await db.employee.update({ where: { id: e.id }, data: { photoUrl: null } });
    await audit(me, "UPDATE", "Employee", { entityId: e.id, label: `${fullName(e)} · fotoğraf kaldırıldı` });
    return done("Fotoğraf kaldırıldı");
  }
  let url: string;
  try { url = await saveUpload(fd.get("file") as File, "personel-foto"); } catch (x) { return fail((x as Error).message); }
  if (e.photoUrl) await removeUpload(e.photoUrl);
  await db.employee.update({ where: { id: e.id }, data: { photoUrl: url } });
  await audit(me, "UPDATE", "Employee", { entityId: e.id, label: `${fullName(e)} · fotoğraf` });
  return done("Fotoğraf eklendi");
}

export async function deleteEmployee(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const id = str(fd, "id");
  const e = await db.employee.findUnique({ where: { id }, include: { _count: { select: { movements: true, salaries: true, leaves: true, assets: true } } } });
  if (!e) return fail("Personel bulunamadı", "/personel");
  if (e._count.movements || e._count.salaries || e._count.leaves || e._count.assets) return fail("Maaş, ödeme, izin ya da zimmet kaydı olan personel silinmez; çıkış tarihi girip pasife alın");
  if (await db.attachment.count({ where: { entityType: "Employee", entityId: id } })) return fail("Özlük belgesi olan personel silinmez; önce belgeleri silin");
  await db.employee.delete({ where: { id } });
  await audit(me, "DELETE", "Employee", { entityId: id, label: `Personel silindi: ${fullName(e)}` });
  return done("Silindi", "/personel");
}

// Departmanlar müşteri isteğiyle kalktı (2026-12-17); tablo ve eski kayıtlar duruyor.

// ─────────── [MÜŞTERİ 13a.5] Maaş ───────────
export async function addSalary(fd: FormData) {
  const me = await requirePerm("hr.salary");
  const employeeId = str(fd, "employeeId");
  const back = `/personel/${employeeId}`;
  await attempt(async () => {
    const e = await db.employee.findUnique({ where: { id: employeeId } });
    if (!e) throw new UserError("Personel bulunamadı");
    const amount = r2(num(fd, "amount")), cost = optStr(fd, "employerCost") ? r2(num(fd, "employerCost")) : null;
    if (!(amount > 0)) throw new UserError("Maaş tutarını girin");
    if (cost != null && !(cost >= 0)) throw new UserError("İşveren maliyeti sıfır ya da daha büyük olmalı");
    const validFrom = parseDate(str(fd, "validFrom"));
    if (!validFrom) throw new UserError("Geçerlilik tarihini seçin");
    await db.employeeSalary.create({ data: { employeeId, amount, salaryType: str(fd, "salaryType") === "BRUT" ? "BRUT" : "NET", employerCost: cost, validFrom, note: optStr(fd, "note") } });
    await audit(me, "CREATE", "EmployeeSalary", { entityId: employeeId, label: `${fullName(e)} maaşı ${tl(amount)} (${validFrom.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} itibarıyla)` });
  });
  return done("Maaş kaydedildi", back);
}

export async function deleteSalary(fd: FormData) {
  const me = await requirePerm("hr.salary");
  const s = await db.employeeSalary.findUnique({ where: { id: str(fd, "id") }, include: { employee: true } });
  if (!s) return fail("Kayıt bulunamadı");
  await db.employeeSalary.delete({ where: { id: s.id } });
  await audit(me, "DELETE", "EmployeeSalary", { entityId: s.employeeId, label: `${fullName(s.employee)} maaş kaydı silindi (${tl(s.amount)})` });
  return done("Silindi", `/personel/${s.employeeId}`);
}

// ─────────── [MÜŞTERİ 13b.1-5] Personel hareketleri ───────────
export async function addMovement(fd: FormData) {
  const me = await requirePerm("hr.salary");
  const employeeId = str(fd, "employeeId");
  const type = str(fd, "type");
  await attempt(async () => {
    const t = MOVE_TYPES[type];
    if (!t) throw new UserError("Hareket türünü seçin");
    const e = await db.employee.findUnique({ where: { id: employeeId }, include: { movements: { select: { type: true, amount: true } } } });
    if (!e) throw new UserError("Personel bulunamadı");
    const date = parseDate(str(fd, "date")) ?? new Date();
    if (date.getTime() > Date.now() + 40 * 86400000) throw new UserError("Tarih çok ileri");
    const period = /^\d{4}-\d{2}$/.test(str(fd, "period")) ? str(fd, "period") : monthKey(date);
    let amount = r2(num(fd, "amount"));
    let hours: number | null = null, hourlyRate: number | null = null;
    if (type === "FAZLA_MESAI" && num(fd, "hours") > 0) {
      hours = r2(num(fd, "hours")); hourlyRate = r2(num(fd, "hourlyRate"));
      if (!(hours <= 300) || !(hourlyRate > 0)) throw new UserError("Saat ve saat ücretini girin");
      amount = r2(hours * hourlyRate);
    }
    if (!(amount > 0)) throw new UserError("Tutar girin");
    const bal = balances(e.movements);
    if (type === "AVANS_MAHSUP" && amount > bal.advance + 0.009) throw new UserError(`Açık avans ${tl(bal.advance)}; mahsup bundan fazla olamaz`);
    const src = t.cash ? str(fd, "source") : "";
    if (t.cash && !src) throw new UserError("Ödemenin yapıldığı kasa ya da bankayı seçin");
    await db.$transaction(async (tx) => {
      const m = await tx.employeeMovement.create({ data: { employeeId, type, date, period, amount, hours, hourlyRate, source: src || null, note: optStr(fd, "note")?.slice(0, 200) ?? null, createdById: me.id } });
      if (t.cash) {
        const s = await source(tx, src);
        await cashMove(tx, { cashboxId: s.cashboxId, bankAccountId: s.bankAccountId, method: s.method, amount: -amount, kind: type === "AVANS" ? "PERSONEL_AVANS" : "PERSONEL_ODEME", refType: "EmployeeMovement", refId: m.id, note: `${fullName(e)} · ${t.label}`, userId: me.id });
        if (e.userId) await tx.cashMovement.updateMany({ where: { refType: "EmployeeMovement", refId: m.id }, data: { staffUserId: e.userId } });
      }
    });
    await audit(me, "CREATE", "EmployeeMovement", { entityId: employeeId, label: `${fullName(e)} · ${t.label} ${tl(amount)}${hours ? ` (${hours} saat)` : ""}` });
  });
  return done("Kaydedildi", fd.get("back") === "odemeler" ? `/personel/odemeler?ay=${validMonth(str(fd, "period"))}` : `/personel/${employeeId}`);
}

export async function deleteMovement(fd: FormData) {
  const me = await requirePerm("hr.salary");
  const m = await db.employeeMovement.findUnique({ where: { id: str(fd, "id") }, include: { employee: { include: { movements: { select: { id: true, type: true, amount: true } } } } } });
  if (!m) return fail("Kayıt bulunamadı");
  // avans silinince açık avans eksiye düşmesin
  if (m.type === "AVANS") {
    const rest = balances(m.employee.movements.filter((x) => x.id !== m.id));
    if (rest.advance < -0.009) return fail("Bu avanstan mahsup yapılmış; önce mahsubu silin");
  }
  await db.$transaction(async (tx) => {
    const moves = await tx.cashMovement.findMany({ where: { refType: "EmployeeMovement", refId: m.id } });
    const net = moves.reduce((s, x) => s + n(x.amount), 0);
    if (Math.abs(net) > 0.009) {
      const x = moves[0];
      await cashMove(tx, { cashboxId: x.cashboxId, bankAccountId: x.bankAccountId, amount: -net, method: x.method, kind: "DUZELTME", refType: "EmployeeMovement", refId: m.id, note: `${x.note ?? ""} · silindi`, userId: me.id });
    }
    await tx.employeeMovement.delete({ where: { id: m.id } });
  });
  await audit(me, "DELETE", "EmployeeMovement", { entityId: m.employeeId, label: `${fullName(m.employee)} · ${MOVE_TYPES[m.type]?.label ?? m.type} ${tl(m.amount)} silindi` });
  return done("Silindi");
}

/** [MÜŞTERİ 13b.1] Toplu maaş tahakkuku: aktif personelin o ay geçerli maaşı (ve işveren maliyeti) yazılır; o ay tahakkuku olan atlanır */
export async function accrueSalaries(fd: FormData) {
  const me = await requirePerm("hr.salary");
  const month = validMonth(str(fd, "month"));
  const back = `/personel/odemeler?ay=${month}`;
  const b = monthBounds(month);
  const lastDay = new Date(b.to.getTime() - 1);
  const emps = await db.employee.findMany({ where: { active: true, OR: [{ startDate: null }, { startDate: { lt: b.to } }] }, include: { salaries: true, movements: { where: { period: month, type: { in: ["MAAS_TAHAKKUK", "SGK"] } }, select: { type: true } } } });
  let k = 0, skipped = 0, noSalary = 0;
  await db.$transaction(async (tx) => {
    for (const e of emps) {
      const s = salaryAt(e.salaries, lastDay);
      if (!s) { noSalary++; continue; }
      if (e.movements.some((m) => m.type === "MAAS_TAHAKKUK")) { skipped++; continue; }
      await tx.employeeMovement.create({ data: { employeeId: e.id, type: "MAAS_TAHAKKUK", date: lastDay, period: month, amount: s.amount, note: `${month} maaşı (${s.salaryType === "BRUT" ? "brüt" : "net"})`, createdById: me.id } });
      if (s.employerCost && n(s.employerCost) > 0 && !e.movements.some((m) => m.type === "SGK")) await tx.employeeMovement.create({ data: { employeeId: e.id, type: "SGK", date: lastDay, period: month, amount: s.employerCost, note: `${month} işveren maliyeti`, createdById: me.id } });
      k++;
    }
  });
  await audit(me, "CREATE", "EmployeeMovement", { label: `${month} maaş tahakkuku: ${k} personel`, count: k });
  if (!k) return fail(noSalary && !skipped ? "Maaşı tanımlı aktif personel yok" : "Bu ay tahakkuk edilecek personel kalmadı", back);
  return done(`${k} personelin maaşı tahakkuk edildi${skipped ? `, ${skipped} zaten vardı` : ""}${noSalary ? `, ${noSalary} kişinin maaşı tanımlı değil` : ""}`, back);
}

// ─────────── [MÜŞTERİ 13b.6-7] İzin ───────────
export async function addLeave(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const employeeId = str(fd, "employeeId");
  await attempt(async () => {
    const e = await db.employee.findUnique({ where: { id: employeeId }, include: { leaves: true } });
    if (!e) throw new UserError("Personel bulunamadı");
    const type = str(fd, "type");
    if (!LEAVE_TYPES[type]) throw new UserError("İzin türünü seçin");
    const startDate = parseDate(str(fd, "startDate")), endDate = parseDate(str(fd, "endDate"));
    if (!startDate || !endDate) throw new UserError("Başlangıç ve bitiş tarihini seçin");
    if (endDate < startDate) throw new UserError("Bitiş başlangıçtan önce olamaz");
    if (+endDate - +startDate > 366 * 86400000) throw new UserError("İzin bir yıldan uzun olamaz");
    const overlap = e.leaves.find((l) => l.startDate <= endDate && l.endDate >= startDate);
    if (overlap) throw new UserError(`Bu tarihlerde zaten ${LEAVE_TYPES[overlap.type].toLocaleLowerCase("tr-TR")} kaydı var`);
    const days = optStr(fd, "days") ? Math.round(num(fd, "days") * 2) / 2 : workDays(startDate, endDate);
    if (!(days > 0) || days > 366) throw new UserError("Gün sayısını kontrol edin");
    if (type === "YILLIK") {
      // yeni izin devredenin yılını değiştirebilir (ilk yıllık izin kaydı): denetim yeni kayıtla birlikte yapılır
      const st = leaveStatus(e, [...e.leaves, { type, days: 0, startDate }], trYear(startDate));
      if (days > st.left + 0.001) throw new UserError(`Kalan yıllık izin ${st.left} gün; fazlası için ücretsiz izin girin`);
    }
    await db.leaveRecord.create({ data: { employeeId, type, startDate, endDate, days, note: optStr(fd, "note")?.slice(0, 200) ?? null } });
    await audit(me, "CREATE", "LeaveRecord", { entityId: employeeId, label: `${fullName(e)} · ${LEAVE_TYPES[type]} ${days} gün` });
  });
  return done("İzin kaydedildi");
}

export async function deleteLeave(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const l = await db.leaveRecord.findUnique({ where: { id: str(fd, "id") }, include: { employee: true } });
  if (!l) return fail("Kayıt bulunamadı");
  await db.leaveRecord.delete({ where: { id: l.id } });
  await audit(me, "DELETE", "LeaveRecord", { entityId: l.employeeId, label: `${fullName(l.employee)} · ${LEAVE_TYPES[l.type] ?? l.type} silindi` });
  return done("Silindi");
}

// ─────────── [MÜŞTERİ 13b.8] Zimmet ───────────
export async function addAsset(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const employeeId = str(fd, "employeeId");
  await attempt(async () => {
    const e = await db.employee.findUnique({ where: { id: employeeId } });
    if (!e) throw new UserError("Personel bulunamadı");
    const name = str(fd, "name").slice(0, 100);
    if (!name) throw new UserError("Demirbaş adını yazın");
    const productId = optStr(fd, "productId");
    if (productId && !(await db.product.findUnique({ where: { id: productId }, select: { id: true } }))) throw new UserError("Ürün bulunamadı");
    const serialNo = optStr(fd, "serialNo")?.slice(0, 60) ?? null;
    if (serialNo) {
      const other = await db.assetAssignment.findFirst({ where: { serialNo: { equals: serialNo }, returnedAt: null }, include: { employee: true } });
      if (other) throw new UserError(`${serialNo} seri numaralı demirbaş ${fullName(other.employee)} üzerinde`);
    }
    await db.assetAssignment.create({ data: { employeeId, name, serialNo, productId, givenAt: parseDate(str(fd, "givenAt")) ?? new Date(), note: optStr(fd, "note")?.slice(0, 200) ?? null } });
    await audit(me, "CREATE", "AssetAssignment", { entityId: employeeId, label: `${fullName(e)} · zimmet: ${name}${serialNo ? ` (${serialNo})` : ""}` });
  });
  return done("Zimmet kaydedildi", `/personel/${employeeId}`);
}

export async function returnAsset(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const a = await db.assetAssignment.findUnique({ where: { id: str(fd, "id") }, include: { employee: true } });
  if (!a) return fail("Kayıt bulunamadı");
  if (a.returnedAt) return fail("Zaten iade alınmış");
  const at = parseDate(str(fd, "returnedAt")) ?? new Date();
  if (at < a.givenAt) return fail("İade tarihi veriliş tarihinden önce olamaz");
  await db.assetAssignment.update({ where: { id: a.id }, data: { returnedAt: at } });
  await audit(me, "UPDATE", "AssetAssignment", { entityId: a.employeeId, label: `${fullName(a.employee)} · ${a.name} iade alındı` });
  return done("İade alındı", `/personel/${a.employeeId}`);
}

export async function deleteAsset(fd: FormData) {
  const me = await requirePerm("hr.manage");
  const a = await db.assetAssignment.findUnique({ where: { id: str(fd, "id") }, include: { employee: true } });
  if (!a) return fail("Kayıt bulunamadı");
  await db.assetAssignment.delete({ where: { id: a.id } });
  await audit(me, "DELETE", "AssetAssignment", { entityId: a.employeeId, label: `${fullName(a.employee)} · zimmet silindi: ${a.name}` });
  return done("Silindi", `/personel/${a.employeeId}`);
}
