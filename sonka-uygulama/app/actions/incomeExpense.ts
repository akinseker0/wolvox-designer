"use server";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { attempt, done, fail, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { n, num, optStr, str, tl } from "@/lib/format";
import { validMonth } from "@/lib/finance";
import { setSetting } from "@/lib/settings";
import { shiftMonth } from "@/lib/incomeExpense";

const r2 = (x: number) => Math.round(x * 100) / 100;
const K = "/finans/gelir-gider/kategoriler";

// ─────────── [MÜŞTERİ 12a.1-2] Kategoriler ───────────
export async function saveLedgerCategory(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = optStr(fd, "id");
  const kind = str(fd, "kind") === "INCOME" ? "INCOME" : "EXPENSE";
  const name = str(fd, "name").slice(0, 60);
  await attempt(async () => {
    if (!name) throw new UserError("Kategori adını yazın");
    const dup = await db.ledgerCategory.findFirst({ where: { kind, name: { equals: name, mode: "insensitive" }, ...(id ? { id: { not: id } } : {}) } });
    if (dup) throw new UserError(`"${name}" adında kategori zaten var`);
    const data = { kind, name, sort: Math.max(0, Math.min(999, Math.round(num(fd, "sort") || 0))), active: id ? fd.get("active") === "on" : true };
    if (id) {
      const old = await db.ledgerCategory.findUnique({ where: { id }, include: { _count: { select: { items: true } } } });
      if (!old) throw new UserError("Kategori bulunamadı");
      if (old.kind !== kind && old._count.items) throw new UserError("Kalemi olan kategorinin türü değiştirilemez");
      await db.ledgerCategory.update({ where: { id }, data });
      // masraf faturalarındaki serbest "Gider kalemi" yazısı da yeni ada geçer
      if (old.name !== name) await db.invoice.updateMany({ where: { ledgerCategoryId: id }, data: { expenseCategory: name } });
    } else await db.ledgerCategory.create({ data });
    await audit(me, id ? "UPDATE" : "CREATE", "LedgerCategory", { entityId: id ?? undefined, label: `Gelir / gider kategorisi: ${name}` });
  });
  return done("Kaydedildi", K);
}

export async function deleteLedgerCategory(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = str(fd, "id");
  const c = await db.ledgerCategory.findUnique({ where: { id }, include: { _count: { select: { items: true, invoices: true } } } });
  if (!c) return fail("Kategori bulunamadı", K);
  if (c._count.items || c._count.invoices) return fail(`Bu kategoride ${c._count.items} kalem ve ${c._count.invoices} masraf faturası var; silmek yerine pasife alın`, K);
  await db.ledgerCategory.delete({ where: { id } });
  await audit(me, "DELETE", "LedgerCategory", { entityId: id, label: `Gelir / gider kategorisi silindi: ${c.name}` });
  return done("Silindi", K);
}

/** [MÜŞTERİ 12b.12] Düzenli kalemlerin ay başında kendiliğinden açılması (varsayılan açık) */
export async function saveLedgerAutoRecurring(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const on = fd.get("autoRecurring") === "on";
  await setSetting("ledger.autoRecurring", on);
  await audit(me, "UPDATE", "Setting", { label: `Tekrarlanan gelir / gider kalemleri ay başında otomatik açılsın: ${on ? "evet" : "hayır"}` });
  return done("Kaydedildi", K);
}

// ─────────── [MÜŞTERİ 12a.5] Aylık gider bütçesi ───────────
export async function saveBudgets(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const month = validMonth(str(fd, "month"));
  const back = `/finans/gelir-gider/butce?ay=${month}`;
  const scope = str(fd, "scope"); // "" = yalnız bu ay, "YIL" = bu aydan yıl sonuna
  await attempt(async () => {
    const cats = await db.ledgerCategory.findMany({ where: { kind: "EXPENSE" }, select: { id: true } });
    const rows = cats.map((c) => ({ categoryId: c.id, raw: str(fd, `b_${c.id}`) })).filter((x) => x.raw !== "" || fd.has(`b_${x.categoryId}`));
    for (const r of rows) if (r.raw !== "" && !(Number(r.raw.replace(",", ".")) >= 0)) throw new UserError("Bütçe tutarı sıfır ya da daha büyük olmalı");
    const months = [month];
    if (scope === "YIL") for (let m = shiftMonth(month, 1); m.slice(0, 4) === month.slice(0, 4); m = shiftMonth(m, 1)) months.push(m);
    await db.$transaction(async (tx) => {
      for (const period of months) for (const r of rows) {
        const amount = r.raw === "" ? 0 : r2(Number(r.raw.replace(",", ".")));
        if (amount > 0) await tx.ledgerBudget.upsert({ where: { period_categoryId: { period, categoryId: r.categoryId } }, create: { period, categoryId: r.categoryId, amount }, update: { amount } });
        else await tx.ledgerBudget.deleteMany({ where: { period, categoryId: r.categoryId } });
      }
    });
    await audit(me, "UPDATE", "LedgerBudget", { label: `Gider bütçesi kaydedildi: ${months.length > 1 ? `${month} – ${months[months.length - 1]}` : month}` });
  });
  return done("Bütçe kaydedildi", back);
}

export async function copyBudgetFromPrev(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const month = validMonth(str(fd, "month"));
  const back = `/finans/gelir-gider/butce?ay=${month}`;
  const prev = await db.ledgerBudget.findMany({ where: { period: shiftMonth(month, -1) } });
  if (!prev.length) return fail("Önceki ayda bütçe yok", back);
  await db.$transaction(async (tx) => {
    for (const b of prev) await tx.ledgerBudget.upsert({ where: { period_categoryId: { period: month, categoryId: b.categoryId } }, create: { period: month, categoryId: b.categoryId, amount: b.amount }, update: { amount: b.amount } });
  });
  await audit(me, "UPDATE", "LedgerBudget", { label: `Gider bütçesi önceki aydan kopyalandı: ${month}` });
  return done("Önceki ayın bütçesi kopyalandı", back);
}

// ─────────── [MÜŞTERİ 12b.11] Gideri projelere dağıtma ───────────
export async function saveAllocations(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = str(fd, "id");
  const back = `/finans/gelir-gider/${id}`;
  await attempt(async () => {
    const item = await db.ledgerItem.findUnique({ where: { id } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.kind !== "EXPENSE") throw new UserError("Yalnız gider projelere dağıtılır");
    const ids = fd.getAll("projectId").map(String), pcts = fd.getAll("pct").map((x) => Number(String(x).replace(",", ".")));
    const rows = new Map<string, number>();
    ids.forEach((p, i) => { if (p && pcts[i] > 0) rows.set(p, r2((rows.get(p) ?? 0) + pcts[i])); });
    const total = [...rows.values()].reduce((a, b) => a + b, 0);
    if (!rows.size) throw new UserError("En az bir proje ve oran girin");
    if (total > 100.001) throw new UserError(`Oranların toplamı %100'ü geçemez (şu an %${r2(total)})`);
    const found = await db.project.findMany({ where: { id: { in: [...rows.keys()] } }, select: { id: true } });
    if (found.length !== rows.size) throw new UserError("Proje bulunamadı");
    const amount = n(item.amount);
    await db.$transaction(async (tx) => {
      await tx.ledgerAllocation.deleteMany({ where: { ledgerItemId: id } });
      await tx.ledgerAllocation.createMany({ data: [...rows].map(([projectId, pct]) => ({ ledgerItemId: id, projectId, pct, amount: r2((amount * pct) / 100) })) });
      // tek proje etiketi dağıtımla çelişmesin
      await tx.ledgerItem.update({ where: { id }, data: { projectId: rows.size === 1 ? [...rows.keys()][0] : null } });
    });
    await audit(me, "UPDATE", "LedgerItem", { entityId: id, label: `${item.title} (${tl(amount)}) ${rows.size} projeye dağıtıldı (%${r2(total)})` });
  });
  return done("Dağıtım kaydedildi", back);
}

export async function clearAllocations(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = str(fd, "id");
  await db.ledgerAllocation.deleteMany({ where: { ledgerItemId: id } });
  await audit(me, "UPDATE", "LedgerItem", { entityId: id, label: "Proje dağıtımı kaldırıldı" });
  return done("Dağıtım kaldırıldı", `/finans/gelir-gider/${id}`);
}
