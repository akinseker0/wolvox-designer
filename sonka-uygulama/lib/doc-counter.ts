// Belge numara sayaçları (Wolvox: FATURAFISSAYAC tablosu + SAYAC_<ÖNEK>_<n>_GEN generator'ları, NUMARA_URET biçimi).
// "server-only" yok: prisma/demo-veri.ts (tsx) de kullanır.
import type { DocCounter, Prisma, PrismaClient } from "@prisma/client";

type Client = Prisma.TransactionClient | PrismaClient;

export const DOC_TYPES = {
  SATIS_FATURASI: "Satış faturası",
  SATIS_IADE: "Satış iade faturası",
  ALIS_FATURASI: "Alış faturası",
  ALIS_IADE: "Alış iade faturası",
  MASRAF_FATURASI: "Masraf faturası",
  CARI_HAREKET: "Cari hareket (açılış, dekont, tahsilat, ödeme)",
  URETIM: "Üretim fişi",
  CEK_SENET: "Çek / senet (portföy no)",
  CEK_SENET_BORDRO: "Çek / senet bordrosu",
  EFATURA_NO: "e-Fatura numarası (GİB, EDM ile canlı gönderimde)",
  EARSIV_NO: "e-Arşiv numarası (GİB, EDM ile canlı gönderimde)",
  EIRSALIYE_NO: "e-İrsaliye numarası (GİB, EDM ile canlı gönderimde)",
  STOK_SAYIM: "Stok sayım fişi",
  SATIS_SIPARIS: "Satış siparişi",
  SATIS_IRSALIYE: "Satış irsaliyesi",
  ALIS_IRSALIYE: "Alış irsaliyesi",
  IADE_IRSALIYE: "İade irsaliyesi (satış ve alış iadesi)",
  SEVK_IRSALIYE: "Depolar arası sevk irsaliyesi",
  BAKIM_SOZLESME: "Bakım sözleşmesi",
  PROJE: "Proje kodu (boş bırakılırsa)",
  ALIS_SIPARIS: "Satın alma siparişi",
  PROJE_HAKEDIS: "Proje hakedişi",
} as const;
export type DocType = keyof typeof DOC_TYPES;
export const isDocType = (v: string): v is DocType => v in DOC_TYPES;

/** İlk kurulumda açılan sayaçlar. SF, AF ve CH önekleri Wolvox'taki örneklerle aynı (SF00007, AF00006, CH00007);
 *  diğerleri Sonka'nın adlandırması, Ayarlar > Belge numaraları'ndan değiştirilebilir. */
export const DEFAULT_COUNTERS: { code: string; docType: DocType; name: string; prefix: string; digits: number; yearly?: boolean }[] = [
  { code: "SF", docType: "SATIS_FATURASI", name: "Satış faturası", prefix: "SF", digits: 5 },
  { code: "SI", docType: "SATIS_IADE", name: "Satış iade faturası", prefix: "SI", digits: 5 },
  { code: "AF", docType: "ALIS_FATURASI", name: "Alış faturası", prefix: "AF", digits: 5 },
  { code: "AI", docType: "ALIS_IADE", name: "Alış iade faturası", prefix: "AI", digits: 5 },
  { code: "MF", docType: "MASRAF_FATURASI", name: "Masraf faturası", prefix: "MF", digits: 5 },
  { code: "CH", docType: "CARI_HAREKET", name: "Cari hareket", prefix: "CH", digits: 5 },
  { code: "UF", docType: "URETIM", name: "Üretim fişi", prefix: "UF", digits: 5 },
  // Wolvox: SAYAC_CS_19_GEN (evrak) ve SAYAC_CSB_20_GEN (bordro)
  { code: "CS", docType: "CEK_SENET", name: "Çek / senet", prefix: "CS", digits: 5 },
  { code: "CSB", docType: "CEK_SENET_BORDRO", name: "Çek / senet bordrosu", prefix: "CSB", digits: 5 },
  // [KADİR] GİB fatura numarası: 3 harf seri + yıl + 9 hane = 16 karakter (ör. SNK2026000000001). Seri entegratörde tanımlı olanla aynı olmalı.
  // BirFatura numarayı kendisi verir; bu sayaçları yalnız EDM canlı gönderimi kullanır.
  { code: "SY", docType: "STOK_SAYIM", name: "Stok sayım fişi", prefix: "SY", digits: 5 },
  // Wolvox SIPARIS.EVRAK_NO
  { code: "SP", docType: "SATIS_SIPARIS", name: "Satış siparişi", prefix: "SP", digits: 5 },
  // Wolvox IRSALIYE.EVRAK_NO
  { code: "SIR", docType: "SATIS_IRSALIYE", name: "Satış irsaliyesi", prefix: "SIR", digits: 5 },
  { code: "AIR", docType: "ALIS_IRSALIYE", name: "Alış irsaliyesi", prefix: "AIR", digits: 5 },
  { code: "IIR", docType: "IADE_IRSALIYE", name: "İade irsaliyesi", prefix: "IIR", digits: 5 },
  { code: "TIR", docType: "SEVK_IRSALIYE", name: "Depolar arası sevk irsaliyesi", prefix: "TIR", digits: 5 },
  // Wolvox SERVIS_SOZLESME.SOZLESME_NO
  { code: "BS", docType: "BAKIM_SOZLESME", name: "Bakım sözleşmesi", prefix: "BS", digits: 5 },
  { code: "PRJ", docType: "PROJE", name: "Proje", prefix: "PRJ", digits: 4 },
  // Wolvox SIPARIS (alış siparişi)
  { code: "SAS", docType: "ALIS_SIPARIS", name: "Satın alma siparişi", prefix: "SAS", digits: 5 },
  { code: "HK", docType: "PROJE_HAKEDIS", name: "Proje hakedişi", prefix: "HK", digits: 5 },
  { code: "EFT", docType: "EFATURA_NO", name: "e-Fatura (GİB) numarası", prefix: "EFT", digits: 9, yearly: true },
  { code: "ARS", docType: "EARSIV_NO", name: "e-Arşiv (GİB) numarası", prefix: "ARS", digits: 9, yearly: true },
  { code: "IRS", docType: "EIRSALIYE_NO", name: "e-İrsaliye (GİB) numarası", prefix: "IRS", digits: 9, yearly: true },
];

export async function ensureCounters(tx: Client) {
  const have = await tx.docCounter.findMany({ select: { code: true, docType: true } });
  const codes = new Set(have.map((c) => c.code));
  const types = new Set(have.map((c) => c.docType));
  const add = DEFAULT_COUNTERS.filter((c) => !codes.has(c.code) && !types.has(c.docType));
  if (add.length) await tx.docCounter.createMany({ data: add.map((c) => ({ ...c, isDefault: true })), skipDuplicates: true });
}

export const thisYear = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));

export function formatDocNo(c: Pick<DocCounter, "prefix" | "suffix" | "digits" | "yearly">, n: number, year = thisYear()) {
  return `${c.prefix}${c.yearly ? year : ""}${String(n).padStart(Math.max(1, c.digits), "0")}${c.suffix}`;
}

/** Sıradaki numaranın önizlemesi (sayacı artırmaz). */
export function previewDocNo(c: DocCounter) {
  const y = thisYear();
  return formatDocNo(c, c.yearly && c.year !== y ? 1 : c.next, y);
}

/** Belge türünün sayacı: verilen sayaç (aktifse), yoksa türün varsayılanı, o da yoksa türün ilk aktif sayacı. */
export async function counterFor(tx: Client, docType: DocType, counterId?: string | null) {
  await ensureCounters(tx);
  if (counterId) {
    const c = await tx.docCounter.findFirst({ where: { id: counterId, docType, active: true } });
    if (c) return c;
  }
  return tx.docCounter.findFirst({ where: { docType, active: true }, orderBy: [{ isDefault: "desc" }, { code: "asc" }] });
}

/** Sayaçtan numara alır. Artış tek UPDATE ... RETURNING ile yapılır, satır kilitlenir; eşzamanlı iki kayıt aynı numarayı almaz.
 *  taken verilirse (Wolvox D_FaturaU'daki "bu numara var mı" denetimi) kullanılmış numara atlanır.
 *  Sayaç bulunamazsa (hepsi pasif) null döner; belge numarasız kaydedilir. */
export async function takeDocNo(tx: Client, docType: DocType, opts: { counterId?: string | null; taken?: (no: string) => Promise<boolean> } = {}) {
  const c = await counterFor(tx, docType, opts.counterId);
  if (!c) return null;
  const y = thisYear();
  for (let i = 0; i < 1000; i++) {
    // [MYSQL] RETURNING yok: önce artır (satır işlem sonuna kadar kilitli kalır), sonra aynı işlemde oku
    const r = await inTx(tx, async (t) => {
      const ok = await t.$executeRaw`
        UPDATE \`DocCounter\`
           SET \`next\` = CASE WHEN \`yearly\` AND NOT (\`year\` <=> ${y}) THEN 2 ELSE \`next\` + 1 END,
               \`year\` = CASE WHEN \`yearly\` THEN ${y} ELSE \`year\` END,
               \`updatedAt\` = NOW(3)
         WHERE \`id\` = ${c.id}`;
      if (!ok) return null;
      const rows = await t.$queryRaw<{ n: bigint | number; yearly: number | boolean; prefix: string; suffix: string; digits: number }[]>`
        SELECT \`next\` - 1 AS n, \`yearly\`, \`prefix\`, \`suffix\`, \`digits\` FROM \`DocCounter\` WHERE \`id\` = ${c.id}`;
      return rows[0] ? { ...rows[0], yearly: !!rows[0].yearly, digits: Number(rows[0].digits) } : null;
    });
    if (!r) return null;
    const no = formatDocNo(r, Number(r.n), y);
    if (!opts.taken || !(await opts.taken(no))) return no;
  }
  throw new Error("Belge numarası alınamadı: sayacın sonraki 1000 numarası kullanılmış");
}

/** [MYSQL] Artırma ile okuma aynı işlemde olsun: işlem içindeyse onu, değilse yeni bir işlem kullanır. */
function inTx<T>(c: Client, fn: (t: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  return "$transaction" in c ? (c as PrismaClient).$transaction(fn) : fn(c as Prisma.TransactionClient);
}

/** Cari hareket numarası (CH...). Elle yazılmış numara varsa o kullanılır. */
export async function cariDocNo(tx: Client, given?: string | null) {
  if (given) return given;
  return takeDocNo(tx, "CARI_HAREKET", { taken: async (no) => !!(await tx.accountMovement.findFirst({ where: { docNo: no }, select: { id: true } })) });
}
