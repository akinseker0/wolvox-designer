"use server";
// [WOLVOX] Cari grup tanımları (K_GrupU / K_GrupAraU: GRUP, GRUP_ARA, GRUP_ALT, MODUL='CARI') ve süzülen müşterilere toplu grup / özel kod.
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { done, fail } from "@/lib/action";
import { optStr, str } from "@/lib/format";
import { MAX_NAME, cleanCode, resolveGroup } from "@/lib/customerGroups";
import { customerWhere } from "@/lib/customerQuery";

const BACK = "/musteriler/gruplar";

/** Grup ekle / düzenle. Üst grup seçilirse ara grup, ara grup seçilirse alt grup olur (en çok üç kademe). */
export async function saveCustomerGroup(fd: FormData) {
  const me = await requirePerm("customers.groups");
  const id = str(fd, "id");
  const name = str(fd, "name").replace(/\s+/g, " ").trim();
  if (!name) return fail("Grup adı zorunlu", BACK);
  if (name.length > MAX_NAME) return fail(`Grup adı en çok ${MAX_NAME} karakter olabilir`, BACK);
  if (/[›]/.test(name)) return fail("Grup adında › işareti kullanılamaz", BACK);
  const note = optStr(fd, "note")?.slice(0, 100) ?? null;
  const sortNo = Math.max(0, Math.min(9999, Math.round(Number(str(fd, "sortNo")) || 0)));
  const before = id ? await db.customerGroup.findUnique({ where: { id } }) : null;
  if (id && !before) return fail("Grup bulunamadı", BACK);
  // Düzenlemede kademe değişmez (müşteri kartlarındaki üç alan bozulmasın)
  const parentId = before ? before.parentId : str(fd, "parentId") || null;
  let level = 1;
  if (parentId) {
    const parent = await db.customerGroup.findUnique({ where: { id: parentId }, select: { level: true } });
    if (!parent) return fail("Üst grup bulunamadı", BACK);
    if (parent.level >= 3) return fail("Alt grubun altına grup eklenemez (en çok üç kademe)", BACK);
    level = parent.level + 1;
  }
  const same = await db.customerGroup.findFirst({ where: { parentId, name: { equals: name, mode: "insensitive" }, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
  if (same) return fail(`"${name}" adında bir grup bu kademede zaten var`, BACK);
  if (before) {
    await db.customerGroup.update({ where: { id }, data: { name, note, sortNo } });
    await audit(me, "UPDATE", "CustomerGroup", { entityId: id, label: name, changes: [{ field: "name", label: "Ad", before: before.name, after: name }, { field: "note", label: "Açıklama", before: before.note, after: note }].filter((c) => c.before !== c.after) });
    return done("Grup güncellendi", BACK);
  }
  const g = await db.customerGroup.create({ data: { name, note, sortNo, parentId, level } });
  await audit(me, "CREATE", "CustomerGroup", { entityId: g.id, label: name });
  return done(level === 1 ? "Grup eklendi" : level === 2 ? "Ara grup eklendi" : "Alt grup eklendi", BACK);
}

/** Grup sil: altında grup ya da müşteri varsa silinmez (Wolvox'ta da grup kullanılıyorsa silinmez). */
export async function deleteCustomerGroup(fd: FormData) {
  const me = await requirePerm("customers.groups");
  const id = str(fd, "id");
  const g = await db.customerGroup.findUnique({ where: { id }, include: { _count: { select: { children: true, customers1: true, customers2: true, customers3: true } } } });
  if (!g) return fail("Grup bulunamadı", BACK);
  if (g._count.children) return fail(`"${g.name}" altında ${g._count.children} grup var; önce onları silin`, BACK);
  const used = await db.customer.count({ where: { deletedAt: null, OR: [{ groupId: id }, { midGroupId: id }, { subGroupId: id }] } });
  if (used) return fail(`"${g.name}" ${used} müşteride kullanılıyor; önce müşterileri başka gruba alın`, BACK);
  // silinmiş müşterilerdeki bağ boşaltılır (ilişki SET NULL)
  await db.customerGroup.delete({ where: { id } });
  await audit(me, "DELETE", "CustomerGroup", { entityId: id, label: g.name });
  return done("Grup silindi", BACK);
}

/** Müşteri listesinde süzülen müşterilere grup ve / veya özel kod verir (boş bırakılan alan değişmez). */
export async function bulkSetCustomerGroup(fd: FormData) {
  const me = await requirePerm("customers.groups");
  await requirePerm("customers.edit");
  const f = { q: str(fd, "q"), ilce: str(fd, "ilce"), grup: str(fd, "grup"), tur: str(fd, "tur"), mgrup: str(fd, "mgrup"), ok1: str(fd, "ok1"), ok2: str(fd, "ok2"), ok3: str(fd, "ok3") };
  const back = "/musteriler/sorgula?" + new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  if (!Object.values(f).some(Boolean)) return fail("Önce listeyi süzün; süzgeçsiz bütün müşterilere toplu değişiklik yapılmaz", back);
  const target = str(fd, "targetGroup"); // "" değişmez, "-" grupsuz yap, yoksa tanım kimliği
  const data: Record<string, string | null> = {};
  if (target === "-") Object.assign(data, { groupId: null, midGroupId: null, subGroupId: null });
  else if (target) {
    const g = await resolveGroup(db, target);
    if (!g) return fail("Seçilen grup bulunamadı", back);
    Object.assign(data, g);
  }
  for (const i of [1, 2, 3] as const) {
    const v = str(fd, `setCode${i}`);
    if (v === "-") data[`specialCode${i}`] = null;
    else if (v) data[`specialCode${i}`] = cleanCode(v);
  }
  if (!Object.keys(data).length) return fail("Verilecek grup ya da özel kod seçilmedi", back);
  const expect = Number(str(fd, "count"));
  const where = customerWhere(f);
  const count = await db.customer.count({ where });
  if (!count) return fail("Süzgece uyan müşteri yok", back);
  if (expect && expect !== count) return fail(`Liste değişti (${expect} yerine ${count} müşteri); sayfayı yenileyip yeniden deneyin`, back);
  const r = await db.customer.updateMany({ where, data });
  const what = [target ? (target === "-" ? "grup kaldırıldı" : "grup verildi") : null, ...[1, 2, 3].map((i) => (`specialCode${i}` in data ? `özel kod ${i}` : null))].filter(Boolean).join(", ");
  await audit(me, "UPDATE", "Customer", { label: `Toplu grup / özel kod: ${what}`, count: r.count });
  return done(`${r.count} müşteri güncellendi`, back);
}
