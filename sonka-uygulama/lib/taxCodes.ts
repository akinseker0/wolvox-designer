import "server-only";
import { db } from "./db";
import { n } from "./format";
import { DEFAULT_VAT_RATES } from "./invoiceCalc";

/** Fatura tanımları (Ayarlar > Fatura tanımları). Tablo boşsa aşağıdaki başlangıç listesi yazılır.
 *  Kod ve oranlar GİB'in güncel kod listesiyle karşılaştırılmalıdır (doğrulanmadı; kullanıcı ekler, kapatır). */
export const TAX_KIND: Record<string, string> = { KDV: "KDV oranı", TEVKIFAT: "Tevkifat kodu", ISTISNA: "KDV istisna kodu" };

const SEED: { kind: string; code: string; name: string; rate?: number }[] = [
  ...DEFAULT_VAT_RATES.map((r) => ({ kind: "KDV", code: String(r), name: `KDV %${r}`, rate: r })),
  { kind: "TEVKIFAT", code: "601", name: "Yapım işleri ile birlikte ifa edilen mühendislik-mimarlık ve etüt-proje hizmetleri", rate: 0.4 },
  { kind: "TEVKIFAT", code: "602", name: "Etüt, plan-proje, danışmanlık, denetim ve benzeri hizmetler", rate: 0.9 },
  { kind: "TEVKIFAT", code: "603", name: "Makine, teçhizat, demirbaş ve taşıtlara ait tadil, bakım ve onarım hizmetleri", rate: 0.7 },
  { kind: "TEVKIFAT", code: "604", name: "Yemek servis hizmeti", rate: 0.5 },
  { kind: "TEVKIFAT", code: "605", name: "Organizasyon hizmeti", rate: 0.5 },
  { kind: "TEVKIFAT", code: "606", name: "İşgücü temin hizmetleri", rate: 0.9 },
  { kind: "TEVKIFAT", code: "607", name: "Özel güvenlik hizmeti", rate: 0.9 },
  { kind: "TEVKIFAT", code: "608", name: "Yapı denetim hizmetleri", rate: 0.9 },
  { kind: "TEVKIFAT", code: "612", name: "Temizlik hizmeti", rate: 0.9 },
  { kind: "TEVKIFAT", code: "613", name: "Çevre ve bahçe bakım hizmetleri", rate: 0.9 },
  { kind: "TEVKIFAT", code: "614", name: "Servis taşımacılığı hizmeti", rate: 0.5 },
  { kind: "TEVKIFAT", code: "615", name: "Her türlü baskı ve basım hizmetleri", rate: 0.7 },
  { kind: "TEVKIFAT", code: "616", name: "Diğer hizmetler", rate: 0.5 },
  { kind: "ISTISNA", code: "301", name: "11/1-a Mal ihracatı" },
  { kind: "ISTISNA", code: "302", name: "11/1-a Hizmet ihracatı" },
  { kind: "ISTISNA", code: "350", name: "Diğer istisnalar" },
  { kind: "ISTISNA", code: "351", name: "KDV - İstisna olmayan diğer" },
  { kind: "ISTISNA", code: "701", name: "11/1-c İhraç kayıtlı satış" },
];

export async function ensureTaxCodes() {
  if (await db.taxCode.count()) return;
  await db.taxCode.createMany({ data: SEED.map((s) => ({ kind: s.kind, code: s.code, name: s.name, rate: s.rate ?? null })), skipDuplicates: true });
}

export type TaxDefs = {
  vatRates: number[];
  withholding: { code: string; name: string; rate: number }[];
  exemptions: { code: string; name: string }[];
};

/** Faturada seçilebilen tanımlar (yalnız aktif olanlar). */
export async function taxDefs(): Promise<TaxDefs> {
  await ensureTaxCodes();
  const rows = await db.taxCode.findMany({ where: { active: true }, orderBy: [{ kind: "asc" }, { code: "asc" }] });
  const vat = rows.filter((r) => r.kind === "KDV").map((r) => n(r.rate ?? r.code)).filter((x) => x >= 0 && x <= 100).sort((a, b) => a - b);
  return {
    vatRates: vat.length ? [...new Set(vat)] : DEFAULT_VAT_RATES,
    withholding: rows.filter((r) => r.kind === "TEVKIFAT").map((r) => ({ code: r.code, name: r.name, rate: n(r.rate) })),
    exemptions: rows.filter((r) => r.kind === "ISTISNA").map((r) => ({ code: r.code, name: r.name })),
  };
}

/** Tevkifat kodunun oranı ve istisna kodunun adı (kayıtlı tanımdan; satırdaki değer değiştirilmişse tanımdaki geçerli). */
export async function codeName(kind: "TEVKIFAT" | "ISTISNA", code: string | null | undefined) {
  if (!code) return null;
  return db.taxCode.findUnique({ where: { kind_code: { kind, code } }, select: { name: true, rate: true } });
}
