"use server";
// Potansiyel müşteriler: Excel/CSV yükleme, dağıtım, arama sonucu, müşteriye çevirme
import type { LeadStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { normPhone, optStr, parseDate, str, dayStart } from "@/lib/format";
import { readTableFileServer } from "@/lib/sheetReadServer";
import { LEAD_RESULTS, PENDING } from "@/lib/lead";
import { withFloor } from "@/lib/numbering";
import { splitAddressText } from "@/lib/addressText";
import { geocodeLater } from "@/lib/geocode";

const H = (s: string) => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
const COLS: Record<string, string[]> = {
  companyName: ["firma adı", "firma", "ad soyad", "adı soyadı", "unvan"], phone: ["telefon", "tel"], category: ["kategori"], otherPhones: ["diğer telefonlar"],
  email: ["e-posta", "eposta", "email"], website: ["web sitesi", "web"], address: ["adres"], neighborhood: ["mahalle"], district: ["ilçe"], province: ["il", "şehir"], lat: ["enlem"], lng: ["boylam"],
};

export async function uploadLeads(fd: FormData) {
  const me = await requirePerm("leads.manage");
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Dosya seçin");
  let rows: string[][];
  try { rows = await readTableFileServer(file); } catch (e) { return fail(e instanceof Error ? e.message : "Dosya okunamadı"); }
  if (rows.length < 2) return fail("Dosyada başlık satırı ve en az bir kayıt olmalı");
  const head = rows[0].map(H);
  const idx = Object.fromEntries(Object.entries(COLS).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))])) as Record<string, number>;
  if (idx.companyName < 0 || idx.phone < 0) return fail("Gerekli sütunlar: Firma adı (ya da Ad Soyad) ve Telefon");
  const assignees = fd.getAll("assignees").map(String).filter(Boolean);
  const name = str(fd, "name") || file.name.replace(/\.[^.]+$/, "");
  const pending = new Set((await db.lead.findMany({ where: { status: { in: PENDING } }, select: { phone: true } })).map((l) => l.phone));
  const seen = new Set<string>();
  const skipped = { phone: 0, dupFile: 0, dupOther: 0 };
  const data: Omit<Prisma.LeadCreateManyInput, "listId">[] = [];
  for (const r of rows.slice(1)) {
    const v = (k: string) => (idx[k] >= 0 ? r[idx[k]]?.trim() || null : null);
    const phone = normPhone(v("phone"));
    if (!phone || phone.length !== 10 || !v("companyName")) { skipped.phone++; continue; }
    if (seen.has(phone)) { skipped.dupFile++; continue; }
    if (pending.has(phone)) { skipped.dupOther++; continue; }
    seen.add(phone);
    const num = (k: string) => { const x = Number((v(k) ?? "").replace(",", ".")); return Number.isFinite(x) && v(k) ? x : null; };
    data.push({
      companyName: v("companyName")!, phone, category: v("category"), otherPhones: v("otherPhones"), email: v("email"), website: v("website"), address: v("address"),
      neighborhood: v("neighborhood"), district: v("district"), province: v("province"), lat: num("lat"), lng: num("lng"),
      assigneeId: assignees.length ? assignees[data.length % assignees.length] : null,
    });
  }
  if (!data.length) return fail(`Yüklenecek geçerli satır yok (geçersiz telefon ${skipped.phone}, dosyada tekrar ${skipped.dupFile}, başka listede bekleyen ${skipped.dupOther})`);
  const list = await db.leadList.create({ data: { name, createdById: me.id, leads: { createMany: { data } } } });
  await audit(me, "CREATE", "LeadList", { entityId: list.id, label: `${name}: ${data.length} kayıt` });
  const per = assignees.length ? ` · kişi başı ${Math.floor(data.length / assignees.length)}–${Math.ceil(data.length / assignees.length)}` : " · kimseye verilmedi";
  return done(`${data.length} kayıt yüklendi${per} · atlanan: geçersiz telefon ${skipped.phone}, dosyada tekrar ${skipped.dupFile}, başka listede bekleyen ${skipped.dupOther}`, "/musteriler/potansiyel/listeler");
}

async function myLead(id: string) {
  const me = await requirePerm("leads.callOwn", "leads.manage");
  const lead = await db.lead.findUnique({ where: { id } });
  if (!lead) throw new UserError("Kayıt bulunamadı");
  if (!can(me, "leads.manage") && lead.assigneeId !== me.id) throw new UserError("Bu firma size verilmemiş");
  return { me, lead };
}

/** Telefonu kayıtlı müşteri varsa ona bağlanır, yoksa yeni müşteri açılır. */
async function customerFor(tx: Prisma.TransactionClient, lead: { companyName: string; phone: string; email: string | null; province: string | null; district: string | null; neighborhood: string | null; address: string | null; lat: number | null; lng: number | null }) {
  const found = await tx.customer.findFirst({ where: { deletedAt: null, OR: [{ phone: lead.phone }, { phone2: lead.phone }] } });
  if (found) return found.id;
  const last = await tx.customer.findFirst({ where: { customerNo: { not: null } }, orderBy: { customerNo: "desc" }, select: { customerNo: true } });
  const c = await tx.customer.create({
    data: {
      customerNo: await withFloor(tx, "customerNo", (last?.customerNo ?? 0) + 1), name: lead.companyName, phone: lead.phone, email: lead.email, notesText: "Potansiyel müşteri listesinden",
      ...(lead.province && lead.district ? { addresses: { create: { isPrimary: true, city: lead.province, district: lead.district, ...splitAddressText(lead.address ?? ""), ...(lead.neighborhood ? { neighborhood: lead.neighborhood } : {}), ...(lead.lat != null && lead.lng != null ? { lat: lead.lat, lng: lead.lng, geoPrecision: "STREET" as const } : {}) } } } : {}),
    },
  });
  return c.id;
}

export async function leadResult(fd: FormData) {
  const result = str(fd, "result") as LeadStatus;
  if (!LEAD_RESULTS.some(([k]) => k === result)) return fail("Arama sonucunu seçin");
  const note = optStr(fd, "note");
  const r = await attempt(async () => {
    const { me, lead } = await myLead(str(fd, "id"));
    return db.$transaction(async (tx) => {
      let customerId = lead.customerId;
      let callbackAt: Date | null = null;
      if (result === "CALLBACK") { callbackAt = parseDate(str(fd, "callbackAt")); if (!callbackAt) throw new UserError("Tekrar arama tarihini seçin"); }
      if (result === "APPOINTMENT") {
        const at = parseDate(str(fd, "appointmentAt"));
        if (!at) throw new UserError("Randevu tarihini seçin");
        customerId = customerId ?? (await customerFor(tx, lead));
        await tx.task.create({ data: { title: "Potansiyel müşteri randevusu", dueAt: at, assignedToId: lead.assigneeId ?? me.id, createdById: me.id, customerId, source: "LEAD_APPOINTMENT", leadId: lead.id, note } });
      }
      if (result === "CUSTOMER") customerId = customerId ?? (await customerFor(tx, lead));
      await tx.lead.update({ where: { id: lead.id }, data: { status: result, attempts: { increment: 1 }, lastCallAt: new Date(), callbackAt, customerId } });
      await tx.leadActivity.create({ data: { leadId: lead.id, userId: me.id, result, note } });
      return { customerId, lead };
    });
  });
  const { customerId } = r;
  // Listeden açılan müşterinin konumu adresten bulunur (konumu olmayan adresler)
  if (customerId) geocodeLater((await db.customerAddress.findMany({ where: { customerId, lat: null, deletedAt: null }, select: { id: true } })).map((a) => a.id));
  if (result === "CUSTOMER" && customerId) return done("Müşteri kaydı açıldı", `/musteriler/${customerId}`);
  if (str(fd, "next") === "1") {
    const nextId = await nextLead(str(fd, "id"));
    return done(result === "APPOINTMENT" ? "Randevu görevlerinize eklendi" : "Kaydedildi", nextId ? `/musteriler/potansiyel/${nextId}` : "/musteriler/potansiyel");
  }
  return done(result === "APPOINTMENT" ? "Randevu görevlerinize eklendi" : "Kaydedildi");
}

/** Sıradaki aranacak firma (kişinin kendi listesinden) */
async function nextLead(exceptId?: string) {
  const me = await requirePerm("leads.callOwn", "leads.manage");
  const n = await db.lead.findFirst({
    where: { id: exceptId ? { not: exceptId } : undefined, assigneeId: me.id, OR: [{ status: "NEW" }, { status: "NO_ANSWER", lastCallAt: { lt: dayStart() } }, { status: "CALLBACK", callbackAt: { lte: new Date() } }] },
    orderBy: [{ attempts: "asc" }, { companyName: "asc" }], select: { id: true },
  });
  return n?.id ?? null;
}

export async function callNextLead() {
  const id = await nextLead();
  if (!id) return fail("Aranacak firma kalmadı");
  return done(undefined, `/musteriler/potansiyel/${id}`);
}

export async function leadNote(fd: FormData) {
  const note = str(fd, "note");
  if (!note) return fail("Notu yazın");
  const err = await attempt(async () => {
    const { me, lead } = await myLead(str(fd, "id"));
    await db.leadActivity.create({ data: { leadId: lead.id, userId: me.id, note } });
    return null;
  });
  if (err) return err;
  return done("Not eklendi");
}

export async function reassignLead(fd: FormData) {
  await requirePerm("leads.manage");
  await db.lead.update({ where: { id: str(fd, "id") }, data: { assigneeId: optStr(fd, "assigneeId") } });
  return done("Arayan değiştirildi");
}

/** "Yeniden dağıt": listede henüz aranmamış (Aranacak) kayıtlar seçilen kişilere eşit bölünür */
export async function redistributeList(fd: FormData) {
  const me = await requirePerm("leads.manage");
  const listId = str(fd, "id");
  const users = fd.getAll("assignees").map(String).filter(Boolean);
  if (!users.length) return fail("Kimlerin arayacağını seçin");
  const leads = await db.lead.findMany({ where: { listId, status: "NEW" }, orderBy: { companyName: "asc" }, select: { id: true } });
  await db.$transaction(users.map((u, i) => db.lead.updateMany({ where: { id: { in: leads.filter((_, k) => k % users.length === i).map((l) => l.id) } }, data: { assigneeId: u } })));
  await audit(me, "UPDATE", "LeadList", { entityId: listId, label: `${leads.length} kayıt yeniden dağıtıldı` });
  return done(`${leads.length} kayıt yeniden dağıtıldı`);
}

/** "Sil": dönüşen müşteri ve görevler kalır */
export async function deleteLeadList(fd: FormData) {
  const me = await requirePerm("leads.manage");
  const l = await db.leadList.delete({ where: { id: str(fd, "id") } });
  await audit(me, "DELETE", "LeadList", { entityId: l.id, label: l.name });
  return done("Liste silindi", "/musteriler/potansiyel/listeler");
}
