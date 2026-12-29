import "server-only";
import { ACCRUAL_TYPES, fullName, MOVE_TYPES } from "./hr";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { monthBounds } from "./finance";
import { totalsOf } from "./invoice";
import { CATEGORY_LABEL } from "./bank-labels";

/** Gelir / gider raporuna giren banka / kasa fişi kategorileri */
export const BANK_COST = ["GIDER", "MASRAF", "KOMISYON", "FAIZ_GIDER", "FAIZ_GELIR", "POS_KOMISYON", "KREDI_FAIZ", "KREDI_MASRAF"] as const;

type Tx = Prisma.TransactionClient;

// [MÜŞTERİ 12a.1-2] Hazır gelir / gider kategorileri (ilk açılışta bir kez eklenir; sonra ekrandan değişir).
// Anahtar kelimeler: kategori seçilmeden kaydedilen kalemin adından kategori tahmini.
export const DEFAULT_CATEGORIES: { kind: "EXPENSE" | "INCOME"; name: string; words: string[] }[] = [
  { kind: "EXPENSE", name: "Personel", words: ["maaş", "maas", "prim", "personel", "ikramiye", "mesai"] },
  { kind: "EXPENSE", name: "Yemek", words: ["yemek", "öğle", "mutfak"] },
  { kind: "EXPENSE", name: "Ulaşım", words: ["ulaşım", "taksi", "otobüs", "uçak", "bilet"] },
  { kind: "EXPENSE", name: "Kira", words: ["kira"] },
  { kind: "EXPENSE", name: "Elektrik, su ve doğalgaz", words: ["elektrik", "doğalgaz", "dogalgaz", "su", "aidat"] },
  { kind: "EXPENSE", name: "Araç ve yakıt", words: ["yakıt", "yakit", "akaryakıt", "akaryakit", "benzin", "mazot", "motorin", "araç", "arac", "lastik", "otopark", "hgs", "ogs"] },
  { kind: "EXPENSE", name: "Telefon ve internet", words: ["telefon", "internet", "gsm"] },
  { kind: "EXPENSE", name: "Pazarlama ve reklam", words: ["reklam", "pazarlama", "ilan", "broşür", "fuar"] },
  { kind: "EXPENSE", name: "Sigorta", words: ["sigorta", "kasko"] },
  { kind: "EXPENSE", name: "Bakım ve onarım", words: ["bakım", "onarım", "tamir"] },
  { kind: "EXPENSE", name: "Vergi ve SGK", words: ["vergi", "sgk", "bağ-kur", "bagkur", "stopaj", "harç"] },
  { kind: "EXPENSE", name: "Muhasebe ve danışmanlık", words: ["muhasebe", "müşavir", "danışman", "avukat", "noter"] },
  { kind: "EXPENSE", name: "Kargo ve nakliye", words: ["kargo", "nakliye", "kurye"] },
  { kind: "EXPENSE", name: "Banka masrafı ve faiz", words: ["banka masraf", "komisyon", "faiz gideri", "pos komisyon", "kart aidat"] },
  { kind: "EXPENSE", name: "Diğer gider", words: [] },
  { kind: "INCOME", name: "Kira geliri", words: ["kira"] },
  { kind: "INCOME", name: "Faiz geliri", words: ["faiz", "mevduat"] },
  { kind: "INCOME", name: "Teşvik ve hibe", words: ["teşvik", "hibe", "kosgeb"] },
  { kind: "INCOME", name: "Diğer gelir", words: [] },
];

export const LEDGER_KIND: Record<string, string> = { EXPENSE: "Gider", INCOME: "Gelir" };
export const UNCAT = "Kategorisiz";

/** Kategori tablosu boşsa hazır kategorileri ekler. */
export async function ensureLedgerCategories() {
  if (await db.ledgerCategory.count()) return;
  await db.ledgerCategory.createMany({ data: DEFAULT_CATEGORIES.map((c, i) => ({ kind: c.kind, name: c.name, sort: i })), skipDuplicates: true });
}

export async function ledgerCategories(kind?: "EXPENSE" | "INCOME", activeOnly = true) {
  await ensureLedgerCategories();
  return db.ledgerCategory.findMany({ where: { ...(kind ? { kind } : {}), ...(activeOnly ? { active: true } : {}) }, orderBy: [{ kind: "asc" }, { sort: "asc" }, { name: "asc" }] });
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Kategori seçilmemiş kalem için addan tahmin (bulunamazsa null). */
export async function guessCategory(kind: string, title: string): Promise<string | null> {
  const t = title.toLocaleLowerCase("tr-TR");
  const cats = await ledgerCategories(kind === "INCOME" ? "INCOME" : "EXPENSE");
  for (const c of cats) if (t.includes(c.name.toLocaleLowerCase("tr-TR"))) return c.id;
  for (const d of DEFAULT_CATEGORIES.filter((x) => x.kind === kind)) {
    if (d.words.some((w) => new RegExp(`(^|[^a-zçğıöşü])${esc(w)}`, "i").test(t))) {
      const hit = cats.find((c) => c.name === d.name);
      if (hit) return hit.id;
    }
  }
  return null;
}

/** Kalemin rapordaki günü: harcama tarihi, yoksa son ödeme / beklenen tarih, yoksa ödendiği gün (o ayın içindeyse), yoksa ayın ilk günü. */
export function ledgerDay(x: { date: Date | null; dueDate: Date | null; settledAt: Date | null; period: string }) {
  const b = monthBounds(x.period);
  for (const d of [x.date, x.dueDate, x.settledAt]) if (d && d >= b.from && d < b.to) return d;
  return b.from;
}

/** [MÜŞTERİ 12a.4, 12b.12] Önceki ayın "her ay tekrarlanır" kalemlerini verilen aya kopyalar (aynı tür ve adda kalem varsa atlar).
 *  Kategori, etiketler, araç ve proje dağıtımı da kopyalanır; ödeme bilgisi kopyalanmaz. */
export async function copyRecurring(month: string, tx: Tx | typeof db = db) {
  const prev = monthBounds(month).prev;
  const src = await tx.ledgerItem.findMany({ where: { period: prev, recurring: true }, include: { allocations: true } });
  const existing = new Set((await tx.ledgerItem.findMany({ where: { period: month }, select: { title: true, kind: true } })).map((x) => `${x.kind}|${x.title}`));
  const shift = (d: Date | null) => { if (!d) return null; const r = new Date(d); r.setMonth(r.getMonth() + 1); return r; };
  let k = 0;
  for (const x of src) {
    if (existing.has(`${x.kind}|${x.title}`)) continue;
    await tx.ledgerItem.create({
      data: {
        kind: x.kind, title: x.title, amount: x.amount, note: x.note, category: x.category, period: month, dueDate: shift(x.dueDate), date: shift(x.date), recurring: true,
        categoryId: x.categoryId, costCenterId: x.costCenterId, projectId: x.projectId, branchId: x.branchId, staffUserId: x.staffUserId, vehicleId: x.vehicleId,
        allocations: { create: x.allocations.map((a) => ({ projectId: a.projectId, pct: a.pct, amount: a.amount })) },
      },
    });
    existing.add(`${x.kind}|${x.title}`);
    k++;
  }
  return k;
}

// ───────── Rapor verisi ─────────
export type Entry = {
  kind: "EXPENSE" | "INCOME"; amount: number; day: Date; period: string; categoryId: string | null; category: string;
  costCenterId: string | null; costCenter: string | null; source: "LEDGER" | "MASRAF" | "PERSONEL" | "BANKA"; title: string; href: string; id?: string;
  /** masraf faturasının KDV dahil tutarı (çift kayıt uyarısı için: elle girilen kalem çoğu zaman ödenen tutarla yazılır) */
  gross?: number;
};

const ym = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 7);

/** Ay aralığındaki gelir-gider defteri kalemleri, işlenmiş masraf faturaları (KDV hariç, TL; [2026-12-29] Kâr / Zarar ile aynı) ve personel kartlarındaki maliyet hareketleri (maaş tahakkuku, prim, ek ödeme, fazla mesai, masraf, SGK). */
export async function ledgerEntries(fromMonth: string, toMonth: string): Promise<Entry[]> {
  const from = monthBounds(fromMonth).from, to = monthBounds(toMonth).to;
  const [items, invoices, cats, centers, staff, bankMoves, cardFees, incCats] = await Promise.all([
    db.ledgerItem.findMany({ where: { period: { gte: fromMonth, lte: toMonth } }, include: { ledgerCategory: { select: { name: true } }, costCenter: { select: { name: true } } } }),
    db.invoice.findMany({
      where: { direction: "GELEN", docType: "MASRAF", status: "SENT", issuedAt: { gte: from, lt: to } },
      select: { id: true, docNo: true, buyerName: true, issuedAt: true, totals: true, currency: true, fxRate: true, ledgerCategoryId: true, expenseCategory: true, costCenterId: true, ledgerCategory: { select: { name: true } } },
    }),
    ledgerCategories("EXPENSE", false),
    db.costCenter.findMany({ select: { id: true, name: true } }),
    db.employeeMovement.findMany({ where: { period: { gte: fromMonth, lte: toMonth }, type: { in: [...ACCRUAL_TYPES] } }, include: { employee: { select: { id: true, firstName: true, lastName: true } } } }),
    // Banka / kasa fişiyle girilen gider, masraf, komisyon, faiz; POS komisyonu; kredi faizi ve masrafı (geri alınan fişin IADE satırı aynı kategoriyle tutarı sıfırlar)
    db.cashMovement.findMany({ where: { category: { in: [...BANK_COST] }, createdAt: { gte: from, lt: to }, OR: [{ refType: null }, { refType: { not: "LedgerItem" } }] }, select: { id: true, amount: true, category: true, note: true, createdAt: true, currency: true, fxRate: true, costCenterId: true, bankAccountId: true, cashboxId: true } }),
    db.cardTransaction.findMany({ where: { kind: "FAIZ_MASRAF", date: { gte: from, lt: to } }, select: { id: true, amount: true, date: true, note: true, merchant: true, costCenterId: true, bankAccountId: true } }),
    ledgerCategories("INCOME", false),
  ]);
  const cname = new Map(centers.map((c) => [c.id, c.name]));
  const byName = new Map(cats.map((c) => [c.name.toLocaleLowerCase("tr-TR"), c]));
  const incByName = new Map(incCats.map((c) => [c.name.toLocaleLowerCase("tr-TR"), c]));
  const bankCat = byName.get("banka masrafı ve faiz");
  const guessByWords = (text: string) => {
    const t = text.toLocaleLowerCase("tr-TR");
    const hit = DEFAULT_CATEGORIES.find((c) => c.kind === "EXPENSE" && c.words.some((w) => t.includes(w)));
    return hit ? byName.get(hit.name.toLocaleLowerCase("tr-TR")) : undefined;
  };
  return [
    ...items.map((x) => ({
      kind: (x.kind === "INCOME" ? "INCOME" : "EXPENSE") as Entry["kind"], amount: n(x.amount), day: ledgerDay(x), period: x.period,
      categoryId: x.categoryId, category: x.ledgerCategory?.name ?? UNCAT, costCenterId: x.costCenterId, costCenter: x.costCenter?.name ?? null,
      source: "LEDGER" as const, title: x.title, href: `/finans/gelir-gider/${x.id}`, id: x.id,
    })),
    ...invoices.map((v) => {
      // [2026-12-29 kullanıcı: "wolvoxla aynı yönde olsun"] gider KDV hariçtir: fatura geneli iskonto düşülmüş matrah (totals.net).
      // KDV indirilecek KDV'dir; tevkifatta da gider matrahtır (tevkif edilen KDV'yi firma öder, gider değişmez). İptal edilen fatura sayılmaz.
      const fx = v.currency !== "TRY" && v.fxRate ? n(v.fxRate) : 1;
      const tt = totalsOf(v.totals), t = tt.net * fx;
      const named = !v.ledgerCategoryId && v.expenseCategory ? byName.get(v.expenseCategory.toLocaleLowerCase("tr-TR")) : undefined;
      return {
        kind: "EXPENSE" as const, amount: Math.round(t * 100) / 100, gross: Math.round(tt.total * fx * 100) / 100, day: v.issuedAt!, period: ym(v.issuedAt!),
        categoryId: v.ledgerCategoryId ?? named?.id ?? null, category: v.ledgerCategory?.name ?? named?.name ?? (v.expenseCategory || UNCAT),
        costCenterId: v.costCenterId, costCenter: v.costCenterId ? cname.get(v.costCenterId) ?? null : null,
        source: "MASRAF" as const, title: `Masraf faturası ${v.docNo ?? ""} · ${v.buyerName ?? ""}`, href: `/fatura/alis/${v.id}`,
      };
    }),
    ...staff.map((m) => {
      const pc = byName.get("personel");
      return {
        kind: "EXPENSE" as const, amount: n(m.amount), day: m.date, period: m.period,
        categoryId: pc?.id ?? null, category: pc?.name ?? "Personel", costCenterId: null, costCenter: null,
        source: "PERSONEL" as const, title: `${MOVE_TYPES[m.type]?.label ?? m.type} · ${fullName(m.employee)}`, href: `/personel/${m.employee.id}`,
      };
    }),
    ...bankMoves.map((m) => {
      const income = m.category === "FAIZ_GELIR";
      const amt = n(m.amount) * (m.currency && m.fxRate ? n(m.fxRate) : 1);
      const c = income ? incByName.get("faiz geliri") : m.category === "GIDER" ? guessByWords(m.note ?? "") ?? byName.get("diğer gider") : bankCat;
      return {
        kind: (income ? "INCOME" : "EXPENSE") as Entry["kind"], amount: Math.round((income ? amt : -amt) * 100) / 100, day: m.createdAt, period: ym(m.createdAt),
        categoryId: c?.id ?? null, category: c?.name ?? (income ? "Faiz geliri" : "Banka masrafı ve faiz"), costCenterId: m.costCenterId, costCenter: m.costCenterId ? cname.get(m.costCenterId) ?? null : null,
        source: "BANKA" as const, title: (() => { const l = CATEGORY_LABEL[m.category ?? ""] ?? m.category ?? ""; return m.note ? (m.note.startsWith(l) ? m.note : `${l} · ${m.note}`) : l; })(),
        href: m.bankAccountId ? `/finans/kasalar/banka/${m.bankAccountId}` : `/finans/kasalar/${m.cashboxId}`, id: m.id,
      };
    }),
    ...cardFees.map((t) => ({
      kind: "EXPENSE" as const, amount: n(t.amount), day: t.date, period: ym(t.date),
      categoryId: bankCat?.id ?? null, category: bankCat?.name ?? "Banka masrafı ve faiz", costCenterId: t.costCenterId, costCenter: t.costCenterId ? cname.get(t.costCenterId) ?? null : null,
      source: "BANKA" as const, title: `Kredi kartı faiz / masraf${t.note || t.merchant ? ` · ${t.note ?? t.merchant}` : ""}`, href: `/finans/kredi-kartlari/${t.bankAccountId}`, id: t.id,
    })),
  ];
}

// ───────── Üst üste binme: aynı giderin iki yerden girilmesi ─────────
export type Duplicate = { period: string; a: Entry; b: Entry | null; reason: string };
const SOURCE_LABEL: Record<Entry["source"], string> = { LEDGER: "gelir-gider listesi", MASRAF: "masraf faturası", PERSONEL: "personel kartı", BANKA: "banka / kasa fişi" };
const normTitle = (t: string) => t.toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim();

/** Gelir-gider listesindeki bir gider kalemiyle aynı dönemde aynı tutarda (±1 TL) başka kaynaktan gelen gider; ya da
 *  Personel kategorisindeki kalem varken personel kartlarından da maaş yazılmış olması. */
export function findDuplicates(entries: Entry[]): Duplicate[] {
  const out: Duplicate[] = [];
  const exp = entries.filter((e) => e.kind === "EXPENSE");
  const ledger = exp.filter((e) => e.source === "LEDGER");
  const seen = new Set<string>();
  for (const a of ledger) {
    for (const b of exp) {
      if (a === b || b.period !== a.period || (Math.abs(a.amount - b.amount) > 1 && !(b.gross != null && Math.abs(a.amount - b.gross) <= 1))) continue;
      if (b.source === "PERSONEL") continue;
      if (b.source === "LEDGER" && normTitle(b.title) !== normTitle(a.title)) continue;
      const key = [a.id, b.id ?? b.href].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ period: a.period, a, b, reason: `Aynı tutar ${b.source === "LEDGER" ? "aynı adla iki kez" : `${SOURCE_LABEL[b.source]} olarak da`} girilmiş` });
    }
  }
  const staffPeriods = new Set(exp.filter((e) => e.source === "PERSONEL").map((e) => e.period));
  for (const a of ledger) {
    if (staffPeriods.has(a.period) && a.category.toLocaleLowerCase("tr-TR") === "personel") out.push({ period: a.period, a, b: null, reason: "Bu ay personel kartlarından da maaş / prim yazılmış; Personel kategorisindeki bu kalem iki kez sayılıyor olabilir" });
  }
  return out.sort((x, y) => y.period.localeCompare(x.period));
}

/** Yeni ya da tutarı değişen gider kalemi için olası tekrar (kayıttan önce uyarı) */
export async function duplicateFor(item: { id?: string | null; title: string; amount: number; period: string; categoryId: string | null }) {
  const entries = await ledgerEntries(item.period, item.period);
  const cat = item.categoryId ? (await db.ledgerCategory.findUnique({ where: { id: item.categoryId }, select: { name: true } }))?.name ?? "" : "";
  const probe: Entry = { kind: "EXPENSE", amount: item.amount, day: new Date(), period: item.period, categoryId: item.categoryId, category: cat || UNCAT, costCenterId: null, costCenter: null, source: "LEDGER", title: item.title, href: "", id: "__yeni__" };
  const others = entries.filter((e) => !(e.source === "LEDGER" && e.id === item.id));
  const d = findDuplicates([probe, ...others]).find((x) => x.a === probe || x.b === probe);
  if (!d) return null;
  const other = d.a === probe ? d.b : d.a;
  return other ? `${d.reason}: ${other.title}` : d.reason;
}

/** shiftMonth("2026-12", -1) → "2026-11" */
export function shiftMonth(m: string, k: number) {
  const [y, mo] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + k, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function budgetsFor(fromMonth: string, toMonth: string) {
  return db.ledgerBudget.findMany({ where: { period: { gte: fromMonth, lte: toMonth } }, select: { period: true, categoryId: true, amount: true } });
}

/** [MÜŞTERİ 12b.11] Giderin projelere dağıtımı: dağıtım varsa her projeye kendi tutarı, yoksa tek proje etiketi tam tutar. */
export async function ledgerProjectShares(projectIds: string[]) {
  const [alloc, single] = await Promise.all([
    db.ledgerAllocation.findMany({ where: { projectId: { in: projectIds }, ledgerItem: { kind: "EXPENSE" } }, include: { ledgerItem: { select: { id: true, title: true, dueDate: true, date: true, createdAt: true } } } }),
    db.ledgerItem.findMany({ where: { kind: "EXPENSE", projectId: { in: projectIds }, allocations: { none: {} } }, select: { id: true, projectId: true, amount: true, title: true, dueDate: true, date: true, createdAt: true } }),
  ]);
  return [
    ...alloc.map((a) => ({ projectId: a.projectId, amount: n(a.amount), title: `${a.ledgerItem.title} (%${n(a.pct)})`, id: a.ledgerItem.id, date: a.ledgerItem.date ?? a.ledgerItem.dueDate ?? a.ledgerItem.createdAt })),
    ...single.map((x) => ({ projectId: x.projectId!, amount: n(x.amount), title: x.title, id: x.id, date: x.date ?? x.dueDate ?? x.createdAt })),
  ];
}

// ───────── [MÜŞTERİ 12c] Rapor ─────────
export type Donem = "gun" | "ay" | "yil";
export type Grup = "kategori" | "merkez";
export type ReportRow = { key: string; label: string; income: number; expense: number; net: number };
export type BreakRow = { key: string; label: string; kind: "EXPENSE" | "INCOME"; cur: number; prev: number; budget: number | null };

const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const ymd = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
const r2 = (x: number) => Math.round(x * 100) / 100;

/** donem=gun: seçilen ayın günleri (önceki dönem = önceki ay); ay: seçilen yılın ayları (önceki = önceki yıl); yil: son 5 yıl (karşılaştırma son yıl / önceki yıl). */
/** kayit: bir satırın anahtarı (gün, ay ya da yıl); verilirse o satırın tutarını oluşturan kayıtlar da döner. */
export async function incomeExpenseReport(p: { donem: Donem; ay: string; yil: number; grup: Grup; kayit?: string }) {
  let rowsKeys: { key: string; label: string }[], curFrom: string, curTo: string, prevFrom: string, prevTo: string, title: string, prevTitle: string;
  const bucket = (e: Entry) => (p.donem === "gun" ? ymd(e.day) : p.donem === "ay" ? e.period : e.period.slice(0, 4));
  if (p.donem === "gun") {
    const b = monthBounds(p.ay);
    rowsKeys = [];
    for (let d = new Date(b.from); d < b.to; d = new Date(d.getTime() + 86400_000)) { const k = ymd(d); rowsKeys.push({ key: k, label: `${Number(k.slice(8))} ${AY[Number(k.slice(5, 7)) - 1]}` }); }
    curFrom = curTo = p.ay; prevFrom = prevTo = b.prev;
    title = `${AY[Number(p.ay.slice(5)) - 1]} ${p.ay.slice(0, 4)}`; prevTitle = `${AY[Number(b.prev.slice(5)) - 1]} ${b.prev.slice(0, 4)}`;
  } else if (p.donem === "ay") {
    rowsKeys = AY.map((a, i) => ({ key: `${p.yil}-${String(i + 1).padStart(2, "0")}`, label: `${a} ${p.yil}` }));
    curFrom = `${p.yil}-01`; curTo = `${p.yil}-12`; prevFrom = `${p.yil - 1}-01`; prevTo = `${p.yil - 1}-12`;
    title = String(p.yil); prevTitle = String(p.yil - 1);
  } else {
    rowsKeys = [4, 3, 2, 1, 0].map((k) => ({ key: String(p.yil - k), label: String(p.yil - k) }));
    curFrom = `${p.yil}-01`; curTo = `${p.yil}-12`; prevFrom = `${p.yil - 1}-01`; prevTo = `${p.yil - 1}-12`;
    title = String(p.yil); prevTitle = String(p.yil - 1);
  }
  const rangeFrom = p.donem === "yil" ? `${p.yil - 4}-01` : prevFrom < curFrom ? prevFrom : curFrom;
  const entries = await ledgerEntries(rangeFrom, curTo);
  const inCur = (e: Entry) => e.period >= curFrom && e.period <= curTo;
  const inPrev = (e: Entry) => e.period >= prevFrom && e.period <= prevTo;

  const rows: ReportRow[] = rowsKeys.map((r) => ({ ...r, income: 0, expense: 0, net: 0 }));
  const idx = new Map(rows.map((r, i) => [r.key, i]));
  const records: Entry[] = [];
  for (const e of entries) {
    const k = bucket(e), i = idx.get(k);
    if (i == null) continue;
    if (e.kind === "INCOME") rows[i].income += e.amount; else rows[i].expense += e.amount;
    if (p.kayit && k === p.kayit) records.push(e);
  }
  records.sort((a, b) => +a.day - +b.day || a.title.localeCompare(b.title, "tr"));
  for (const r of rows) { r.income = r2(r.income); r.expense = r2(r.expense); r.net = r2(r.income - r.expense); }

  const groupOf = (e: Entry) => (p.grup === "kategori" ? { key: `${e.kind}|${e.categoryId ?? e.category}`, label: e.category } : { key: `${e.kind}|${e.costCenterId ?? "-"}`, label: e.costCenter ?? "Masraf merkezi yok" });
  const br = new Map<string, BreakRow>();
  for (const e of entries) {
    const cur = inCur(e), prev = inPrev(e);
    if (!cur && !prev) continue;
    const g = groupOf(e);
    const row = br.get(g.key) ?? { key: g.key, label: g.label, kind: e.kind, cur: 0, prev: 0, budget: null };
    if (cur) row.cur += e.amount;
    if (prev) row.prev += e.amount;
    br.set(g.key, row);
  }
  if (p.grup === "kategori") {
    const budgets = await budgetsFor(curFrom, curTo);
    const cats = await ledgerCategories("EXPENSE", false);
    const cname = new Map(cats.map((c) => [c.id, c.name]));
    for (const b of budgets) {
      const key = `EXPENSE|${b.categoryId}`;
      const row = br.get(key) ?? { key, label: cname.get(b.categoryId) ?? "?", kind: "EXPENSE" as const, cur: 0, prev: 0, budget: null };
      row.budget = r2((row.budget ?? 0) + n(b.amount));
      br.set(key, row);
    }
  }
  const breakdown = [...br.values()].map((b) => ({ ...b, cur: r2(b.cur), prev: r2(b.prev) })).sort((a, b) => (a.kind === b.kind ? b.cur - a.cur : a.kind === "INCOME" ? -1 : 1));
  const sum = (k: "income" | "expense" | "net") => r2(rows.reduce((a, r) => a + r[k], 0));
  const duplicates = findDuplicates(entries.filter(inCur));
  return { rows, records, breakdown, title, prevTitle, duplicates, totals: { income: sum("income"), expense: sum("expense"), net: sum("net") } };
}
