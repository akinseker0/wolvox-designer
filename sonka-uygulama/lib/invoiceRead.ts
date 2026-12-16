// [MÜŞTERİ 6] Fatura formundan satır ve başlık alanlarını okur ve doğrular (satış ve alış formu ortak kullanır).
// Tevkifat oranı istemciden alınmaz; Ayarlar > Fatura tanımları'ndaki koddan okunur.
import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { str, optStr } from "./format";
import { UserError } from "./action";
import { taxDefs } from "./taxCodes";
import { CURRENCIES, rateOf, allRates } from "./fx";
import { asLines, type ILine } from "./invoice";
import { isLinkedSource } from "./linked-source";

export const INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"] as const;
/** UBL TransportModeCode (UN/ECE 19): 1 deniz, 2 demiryolu, 3 karayolu, 4 hava, 5 posta. */
export const TRANSPORT: Record<string, string> = { "1": "Deniz", "2": "Demiryolu", "3": "Karayolu", "4": "Hava", "5": "Posta / kargo" };

export type ExportInfo = { incoterm: string; transport: string; country: string; buyerTaxId: string | null; gtb: boolean };

export async function readInvLines(fd: FormData, opts: { masraf?: boolean; type?: string } = {}): Promise<ILine[]> {
  let raw: unknown;
  try { raw = JSON.parse(str(fd, "lines") || "[]"); } catch { throw new UserError("Satırlar okunamadı"); }
  const defs = await taxDefs();
  const wh = new Map(defs.withholding.map((w) => [w.code, w.rate]));
  const ex = new Set(defs.exemptions.map((e) => e.code));
  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const lines: ILine[] = asLines(raw).map((l) => ({
    productId: opts.masraf ? null : s(l.productId),
    name: String(l.name ?? "").trim(), quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), vatRate: Number(l.vatRate), discountPct: Number(l.discountPct) || 0,
    source: s(l.source), unit: s(l.unit),
    exemptionCode: s(l.exemptionCode), withholdingCode: s(l.withholdingCode), withholdingRate: null,
    costCenterId: s(l.costCenterId), projectId: s(l.projectId), gtip: s(l.gtip),
    serials: opts.masraf ? null : s(l.serials)?.slice(0, 5000) ?? null,
  })).filter((l) => l.name || l.unitPrice);
  if (!lines.length) throw new UserError("En az bir satır ekleyin");
  for (const l of lines) {
    if (!l.name) throw new UserError("Her satırda mal / hizmet adı olmalı");
    if (!(l.quantity > 0)) throw new UserError(`${l.name}: miktar sıfırdan büyük olmalı`);
    if (!(l.unitPrice >= 0)) throw new UserError(`${l.name}: birim fiyat eksi olamaz`);
    if (!defs.vatRates.includes(l.vatRate)) throw new UserError(`${l.name}: KDV oranı ${defs.vatRates.join(", ")} olabilir (Ayarlar > Fatura tanımları)`);
    if (l.discountPct < 0 || l.discountPct > 100) throw new UserError(`${l.name}: indirim yüzde 0 ile 100 arasında olmalı`);
    if (l.withholdingCode) {
      if (!wh.has(l.withholdingCode)) throw new UserError(`${l.name}: tevkifat kodu ${l.withholdingCode} tanımlı değil`);
      if (l.vatRate === 0) throw new UserError(`${l.name}: KDV'si olmayan satırda tevkifat olmaz`);
      l.withholdingRate = wh.get(l.withholdingCode)!;
    }
    if (l.exemptionCode) {
      if (!ex.has(l.exemptionCode)) throw new UserError(`${l.name}: istisna kodu ${l.exemptionCode} tanımlı değil`);
      if (l.vatRate !== 0) throw new UserError(`${l.name}: istisna kodu yalnız KDV %0 satırda seçilir`);
    }
    if (l.gtip && !/^\d{8,12}$/.test(l.gtip.replace(/\./g, ""))) throw new UserError(`${l.name}: GTİP 8-12 hane olmalı`);
    if (l.gtip) l.gtip = l.gtip.replace(/\./g, "");
  }
  const t = opts.type;
  if (t === "TEVKIFAT" && !lines.some((l) => l.withholdingCode)) throw new UserError("Tevkifat faturasında en az bir satıra tevkifat kodu seçin");
  if (t !== "TEVKIFAT" && t && lines.some((l) => l.withholdingCode)) throw new UserError("Tevkifat kodu seçilen faturanın tipi Tevkifat olmalı");
  if (t === "ISTISNA" || t === "IHRAC_KAYITLI" || t === "IHRACAT") {
    const bad = lines.find((l) => l.vatRate !== 0 || !l.exemptionCode);
    if (bad) throw new UserError(`${bad.name}: ${t === "ISTISNA" ? "istisna" : "ihracat"} faturasında satır KDV %0 ve istisna kodlu olmalı`);
  }
  if (t === "IHRACAT") { const g = lines.find((l) => !l.gtip); if (g) throw new UserError(`${g.name}: ihracat faturasında GTİP yazın`); }
  // masraf merkezi ve proje gerçekten var mı
  const cc = [...new Set(lines.map((l) => l.costCenterId).filter((x): x is string => !!x))];
  if (cc.length && (await db.costCenter.count({ where: { id: { in: cc } } })) !== cc.length) throw new UserError("Satırdaki masraf merkezi bulunamadı");
  const pj = [...new Set(lines.map((l) => l.projectId).filter((x): x is string => !!x))];
  if (pj.length && (await db.project.count({ where: { id: { in: pj } } })) !== pj.length) throw new UserError("Satırdaki proje bulunamadı");
  return lines;
}

/** Başlık: para birimi ve kur, genel iskonto, proje, masraf merkezi, seri (sayaç), ihracat bilgisi. */
export async function readInvHeader(fd: FormData, lines: ILine[], opts: { counterTypes: string[]; type?: string }) {
  const currency = str(fd, "currency") || "TRY";
  if (!(CURRENCIES as readonly string[]).includes(currency)) throw new UserError("Para birimini seçin");
  let fxRate: number | null = null;
  if (currency !== "TRY") {
    if (lines.some((l) => isLinkedSource(l.source))) throw new UserError("İş emri, satış ve proje satırları TL faturalanır; dövizli fatura için bu satırları çıkarın");
    fxRate = Number(str(fd, "fxRate").replace(",", ".")) || (await rateOf(currency)) || 0;
    if (!(fxRate > 0) || fxRate > 100000) throw new UserError(`${currency} kurunu yazın (Ayarlar > Kurlar'da kur yok)`);
  }
  const pct = Number(str(fd, "discountPct").replace(",", ".")) || 0, amt = Number(str(fd, "discountAmount").replace(",", ".")) || 0;
  if (pct < 0 || pct > 100) throw new UserError("Genel iskonto yüzde 0 ile 100 arasında olmalı");
  if (amt < 0) throw new UserError("Genel iskonto tutarı eksi olamaz");
  if (pct && amt) throw new UserError("Genel iskontoyu ya yüzde ya tutar olarak yazın");
  const projectId = optStr(fd, "projectId"), costCenterId = optStr(fd, "costCenterId"), counterId = optStr(fd, "counterId");
  if (projectId && !(await db.project.findUnique({ where: { id: projectId }, select: { id: true } }))) throw new UserError("Proje bulunamadı");
  if (costCenterId && !(await db.costCenter.findUnique({ where: { id: costCenterId }, select: { id: true } }))) throw new UserError("Masraf merkezi bulunamadı");
  if (counterId && !(await db.docCounter.findFirst({ where: { id: counterId, docType: { in: opts.counterTypes }, active: true }, select: { id: true } }))) throw new UserError("Seçilen seri bu belge türüne ait değil");
  let exportInfo: Prisma.InputJsonValue | typeof Prisma.DbNull = Prisma.DbNull;
  if (opts.type === "IHRACAT") {
    const e: ExportInfo = { incoterm: str(fd, "incoterm"), transport: str(fd, "transport"), country: str(fd, "country").slice(0, 60), buyerTaxId: optStr(fd, "buyerTaxId"), gtb: true };
    if (!(INCOTERMS as readonly string[]).includes(e.incoterm)) throw new UserError("Teslim şeklini (Incoterms) seçin");
    if (!TRANSPORT[e.transport]) throw new UserError("Gönderim şeklini seçin");
    if (!e.country) throw new UserError("Alıcı ülkesini yazın");
    exportInfo = e as unknown as Prisma.InputJsonValue;
  }
  return {
    currency, fxRate, discountPct: pct || null, discountAmount: amt || null,
    projectId, costCenterId, counterId, exportInfo,
  };
}

/** Fatura formlarının seçim listeleri. */
export async function invoiceFormRefs(counterTypes: string[]) {
  const [defs, rates, counters, projects, costCenters] = await Promise.all([
    taxDefs(),
    allRates(),
    db.docCounter.findMany({ where: { docType: { in: counterTypes }, active: true }, select: { id: true, name: true, docType: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] }),
    db.project.findMany({ where: { status: "DEVAM" }, select: { id: true, name: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.costCenter.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return { defs, rates, currencies: [...CURRENCIES] as string[], counters, projects, costCenters };
}
