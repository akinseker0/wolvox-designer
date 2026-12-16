import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { UserError } from "./action";
import { billNet } from "./project";
import type { ILine } from "./invoice";

type Tx = Prisma.TransactionClient;
type DbLike = Tx | typeof db;
const net = (gross: number, vat: number) => Math.round((gross / (1 + vat / 100)) * 10000) / 10000;

/** Satır kaynakları: "PRJ:<proje kalemi id>" ve "HK:<hakediş id>" */
const ids = (lines: ILine[], p: string) => [...new Set(lines.map((l) => l.source).filter((s): s is string => !!s && s.startsWith(p)).map((s) => s.slice(p.length)))];

/** Bu proje kalemleri / hakedişler başka bir kesilmiş ya da hatalı faturada geçiyor mu? (iptal ve taslaklar sayılmaz) */
async function invoicedElsewhere(tx: DbLike, sources: string[], exceptId?: string | null) {
  if (!sources.length) return null;
  return tx.invoiceLine.findFirst({ where: { source: { in: sources }, invoice: { status: { in: ["SENT", "ERROR"] }, ...(exceptId ? { id: { not: exceptId } } : {}) } }, select: { source: true, invoice: { select: { docNo: true, invoiceNo: true } } } });
}

/** [MÜŞTERİ 11b.12] Proje kalemi ve hakediş satırları: aynı müşterinin projesi, TL, iki kez faturalanmaz; kalem ve hakediş aynı faturada birleşmez. */
export async function assertProjectLines(tx: DbLike, lines: ILine[], customerId: string | null, currency: string, exceptId?: string | null) {
  const itemIds = ids(lines, "PRJ:"), billIds = ids(lines, "HK:");
  if (!itemIds.length && !billIds.length) return;
  if (!customerId) throw new UserError("Projeden gelen satırlar için kayıtlı müşteri seçili olmalı");
  if (currency !== "TRY") throw new UserError("Proje satırları TL faturalanır");
  const projects = new Set<string>();
  if (itemIds.length) {
    const its = await tx.projectItem.findMany({ where: { id: { in: itemIds } }, select: { id: true, kind: true, projectId: true, title: true, project: { select: { customerId: true, name: true, status: true } } } });
    if (its.length !== itemIds.length) throw new UserError("Faturadaki proje kalemi bulunamadı; satırı silip projeden yeniden aktarın");
    for (const i of its) {
      if (i.kind !== "PRODUCT_SALE" && i.kind !== "LABOR") throw new UserError(`${i.title}: yalnız satılan ürün ve işçilik geliri faturalanır`);
      if (i.project.customerId !== customerId) throw new UserError(`Proje ${i.project.name} başka bir müşterinin`);
      if (i.project.status === "IPTAL") throw new UserError(`Proje ${i.project.name} iptal edilmiş`);
      projects.add(i.projectId);
    }
  }
  if (billIds.length) {
    const bs = await tx.projectProgressBill.findMany({ where: { id: { in: billIds } }, select: { id: true, billNo: true, status: true, projectId: true, project: { select: { customerId: true, name: true } } } });
    if (bs.length !== billIds.length) throw new UserError("Faturadaki hakediş bulunamadı");
    for (const b of bs) {
      if (b.status !== "ONAYLI") throw new UserError(`Hakediş ${b.billNo} onaylı değil; önce onaylayın`);
      if (b.project.customerId !== customerId) throw new UserError(`Hakediş ${b.billNo} başka bir müşterinin projesine ait`);
      if (itemIds.length && projects.has(b.projectId)) throw new UserError("Aynı projenin kalemleri ve hakedişi tek faturada birleşmez; ya kalemleri ya hakedişi faturalayın");
      projects.add(b.projectId);
    }
  }
  const other = await invoicedElsewhere(tx, [...itemIds.map((x) => `PRJ:${x}`), ...billIds.map((x) => `HK:${x}`)], exceptId);
  if (other) throw new UserError(`Bu proje satırı ${other.invoice.docNo ?? other.invoice.invoiceNo ?? "başka bir"} faturasında kesildi; önce o faturayı iptal edin`);
  // [ÜST ÜSTE BİNME] Bir proje ya kalemleriyle ya hakedişleriyle faturalanır; ikisi ayrı faturalarda da karışmaz
  for (const pid of projects) {
    const mode = await billingMode(tx, pid, exceptId);
    if (mode === "HK" && itemIds.length && (await tx.projectItem.count({ where: { id: { in: itemIds }, projectId: pid } }))) throw new UserError("Bu proje hakedişle faturalanıyor; kalemleri ayrıca faturalanamaz");
    if (mode === "PRJ" && billIds.length && (await tx.projectProgressBill.count({ where: { id: { in: billIds }, projectId: pid } }))) throw new UserError("Bu projenin kalemleri faturalandı; hakedişi ayrıca faturalanamaz");
  }
}

/** Projenin daha önce nasıl faturalandığı: "PRJ" kalemlerle, "HK" hakedişle, null henüz faturalanmadı */
export async function billingMode(tx: DbLike, projectId: string, exceptId?: string | null): Promise<"PRJ" | "HK" | null> {
  const active = { status: { in: ["SENT", "ERROR"] as ("SENT" | "ERROR")[] }, ...(exceptId ? { id: { not: exceptId } } : {}) };
  const [items, bills] = await Promise.all([
    tx.projectItem.findMany({ where: { projectId }, select: { id: true } }),
    tx.projectProgressBill.findMany({ where: { projectId }, select: { id: true } }),
  ]);
  if (bills.length && (await tx.invoiceLine.count({ where: { source: { in: bills.map((b) => `HK:${b.id}`) }, invoice: active } }))) return "HK";
  if (items.length && (await tx.invoiceLine.count({ where: { source: { in: items.map((i) => `PRJ:${i.id}`) }, invoice: active } }))) return "PRJ";
  return null;
}

/** Kesimde hakedişe fatura bağlanır, iptalde çözülür. */
export async function applyProjectInvoice(tx: Tx, invoiceId: string, lines: ILine[], sign: 1 | -1) {
  const billIds = ids(lines, "HK:");
  if (!billIds.length) return;
  if (sign > 0) await tx.projectProgressBill.updateMany({ where: { id: { in: billIds } }, data: { invoiceId } });
  else await tx.projectProgressBill.updateMany({ where: { id: { in: billIds }, invoiceId }, data: { invoiceId: null } });
}

/** Projeden fatura: hakediş verilirse tek satır (net hakediş tutarı), yoksa faturalanmamış satılan ürün ve işçilik geliri kalemleri.
 *  Proje fiyatları KDV dahil tutulur; faturaya KDV hariç aktarılır. */
export async function fromProject(projectId: string, billId?: string | null) {
  const p = await db.project.findUnique({ where: { id: projectId }, include: { customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } }, items: { where: { kind: { in: ["PRODUCT_SALE", "LABOR"] } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] } } });
  if (!p) return { error: "Proje bulunamadı" as const };
  if (p.status === "IPTAL") return { error: "Proje iptal edilmiş" as const };
  if (billId) {
    const b = await db.projectProgressBill.findFirst({ where: { id: billId, projectId } });
    if (!b) return { error: "Hakediş bulunamadı" as const };
    if (b.status !== "ONAYLI") return { error: "Önce hakedişi onaylayın" as const };
    if (await invoicedElsewhere(db, [`HK:${b.id}`])) return { error: "Bu hakediş faturalandı" as const };
    if ((await billingMode(db, projectId)) === "PRJ") return { error: "Bu projenin kalemleri faturalandı; hakediş ayrıca faturalanamaz" as const };
    const amount = billNet(b);
    if (!(amount > 0)) return { error: "Hakedişin net tutarı sıfır" as const };
    const lines: ILine[] = [{ productId: null, name: `${p.name} · Hakediş ${b.billNo}`, quantity: 1, unit: "Adet", unitPrice: net(amount, 20), vatRate: 20, discountPct: 0, source: `HK:${b.id}` }];
    return { project: p, customer: p.customer, lines, note: `Proje ${p.code ?? p.name} · Hakediş ${b.billNo}` };
  }
  if ((await billingMode(db, projectId)) === "HK") return { error: "Bu proje hakedişle faturalanıyor; kalemleri ayrıca faturalanamaz" as const };
  const done = new Set((await db.invoiceLine.findMany({ where: { source: { in: p.items.map((i) => `PRJ:${i.id}`) }, invoice: { status: { in: ["SENT", "ERROR"] } } }, select: { source: true } })).map((l) => l.source));
  const left = p.items.filter((i) => !done.has(`PRJ:${i.id}`) && n(i.unitPrice) > 0);
  if (!left.length) return { error: "Projede faturalanmamış satılan ürün ya da işçilik geliri kalmadı" as const };
  const vats = new Map((await db.product.findMany({ where: { id: { in: left.map((i) => i.productId).filter((x): x is string => !!x) } }, select: { id: true, vatRate: true, unit: { select: { name: true } } } })).map((x) => [x.id, x]));
  const lines: ILine[] = left.map((i) => {
    const pr = i.productId ? vats.get(i.productId) : undefined;
    const vat = pr?.vatRate ?? 20;
    return { productId: i.productId, name: i.title ?? "", quantity: n(i.quantity), unit: pr?.unit?.name ?? (i.kind === "LABOR" ? "Saat" : "Adet"), unitPrice: net(n(i.unitPrice), vat), vatRate: vat, discountPct: 0, source: `PRJ:${i.id}` };
  });
  return { project: p, customer: p.customer, lines, note: `Proje ${p.code ?? p.name}` };
}
