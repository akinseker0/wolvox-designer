// Çek / senet çekirdeği (Wolvox: CEK_SENET, CEK_SENET_DT, CEK_SENET_BORDRO, BANKA_CEKSENET). "server-only" yok: prisma/demo-veri.ts de kullanır.
//
// Evrak türleri (EVRAK_TURU, Wolvox'ta doğrulandı): 1 Müşteri çeki, 2 Müşteri senedi, 3 Kendi çekim, 4 Kendi senedim.
// Durumlar ve geçişler Wolvox'un çek/senet hareket formundaki geçiş metinlerinden alındı:
//   Müşteriden -> Portföye, Portföyden -> Takasa / Banka Kredisi / Kasaya / Ciro Edildi / İade Edildi,
//   Takastan / Banka Kredisinden -> Tahsil Edildi ya da Portföye (iade), Ciro Edildi -> Portföye (cirodan iade),
//   Çek Kesildi / Senet Verildi -> Satıcıya, Ödenmedi -> Kasadan / Bankadan Ödendi, Ödenmedi -> İade Alındı.
// Wolvox durumu iki haneli EVRAK_DURUMU koduyla tutar: ilk hane EVRAK_TURU, ikinci hane durum. Gerçek WOLVOX.FDB ve werp.exe
// içindeki SQL ile karşılaştırıldı (2026-12-12, yalnız okuma):
//   - Açık evrak kümesi doğrulandı: müşteri çeki IN (11,12,14,16), müşteri senedi IN (21,22,24). İkinci hanede 3 ve 5 kullanılmıyor.
//   - 1 = portföy (doğrulandı). 2 = bankada / tahsilde, alt durumu BANKA_DURUMU tutar (ör. EVRAK_DURUMU=22 AND BANKA_DURUMU=1);
//     takas ve kredi için BANKA_DURUMU değerleri doğrulanmadı.
//   - 4 = ciro (çıkarım, olasılığı yüksek; doğrulanmadı). 6 = yalnız çekte görülen bir durum, anlamı doğrulanmadı
//     (banka kredisi ya da teminat olabilir).
//   - "Tahsil Edildi" Wolvox'ta UPDATE ... SET EVRAK_DURUMU = EVRAK_DURUMU + 2 ile yazılıyor (SQL görüldü); hangi koddan
//     hangisine geçtiği ve sonucun anlamı doğrulanmadı.
//   - İadenin kendine ait bir kodu yok (geçiş ya da kapanış; doğrulanmadı).
//   - Protesto bir durum kodu değil: CEK_SENET.PROTESTO_OLDU işareti ve PROTESTO_MASRAFI_KPB alanı. Sonka'da da durum değil,
//     Cheque.protested / protestCost işareti olarak tutulur.
//   - Teminat da ayrı bir işaret (TEMINAT_MI); Sonka'da teminat evrakı henüz yok.
//   - Kendi çek / senedimizin (EVRAK_TURU 3, 4) kodları bu karşılaştırmada çıkmadı; aşağıdaki eşleşmeleri doğrulanmadı.
//
// Cari ve para etkisi (bakiye saklanmaz):
//   - Müşteri evrakı girişi müşteriyi alacaklandırır (vade tarihiyle), kendi evrakımızın girişi satıcıyı borçlandırır.
//   - Ciro satıcıyı borçlandırır, cirodan iade alacaklandırır. Müşteriye iade müşteriyi borçlandırır, satıcıdan iade alacaklandırır.
//   - Kasaya / bankaya tahsil ve kendi evrakımızın ödenmesi yalnız kasa / banka hareketi yazar (cari girişte kapanmıştı).
//   - Takasa ve banka kredisine verme para hareketi yazmaz; tahsil edilince bankaya giriş yazılır. Banka kredisinin
//     kredi hesabı muhasebesi (Wolvox'ta banka kredi hesabı) burada yok (doğrulanmadı).
//   - Protesto evrakın durumunu değiştirmez; PROTESTO hareketi protested işaretini koyar (Wolvox PROTESTO_OLDU).
//     Masrafı evrakı verenin carisine borç yazar (doğrulanmadı: PROTESTO_MASRAFI_KPB alanı var, cariye yazılış yeri görülmedi).
import type { Prisma, PrismaClient } from "@prisma/client";
import { takeDocNo } from "./doc-counter";
import { syncCari } from "./cari-core";
import { isoDate } from "./format";
import { FEATURES } from "./features";

type Tx = Prisma.TransactionClient;
type Client = Tx | PrismaClient;

const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const r2 = (v: number) => Math.round(v * 100) / 100;

export class ChequeError extends Error {}

export const DOC_TYPE = {
  MUSTERI_CEKI: "Müşteri çeki",
  MUSTERI_SENEDI: "Müşteri senedi",
  KENDI_CEKI: "Kendi çekimiz",
  KENDI_SENEDI: "Kendi senedimiz",
} as const;
export type ChequeDocType = keyof typeof DOC_TYPE;
export const isDocType = (v: string): v is ChequeDocType => v in DOC_TYPE;
export const isOwn = (t: string) => t === "KENDI_CEKI" || t === "KENDI_SENEDI";
export const isCheck = (t: string) => t === "MUSTERI_CEKI" || t === "KENDI_CEKI";

export const STATUS = {
  PORTFOY: "Portföyde",
  TAKAS: "Bankada (takasta)",
  KREDI: "Bankada (teminatta)",
  TAHSIL: "Tahsil edildi",
  CIRO: "Ciro edildi",
  IADE: "Müşteriye iade edildi",
  ODENMEDI: "Ödenmedi",
  ODENDI_BANKA: "Bankadan ödendi",
  ODENDI_KASA: "Kasadan ödendi",
  IADE_ALINDI: "Satıcıdan iade alındı",
} as const;
export type ChequeStatus = keyof typeof STATUS;
/** Açık evrak: işlem bekleyen (portföy, bankada, ödenmemiş). */
export const OPEN_STATUSES: ChequeStatus[] = ["PORTFOY", "TAKAS", "KREDI", "ODENMEDI"];
/** Wolvox EVRAK_DURUMU ikinci hanesi (ilk hane EVRAK_TURU). kesin: gerçek veritabanı ve SQL ile doğrulandı mı. */
export type WolvoxCode = { hane: string; kesin: boolean; not?: string };
export const WOLVOX_CODE: Record<ChequeStatus, WolvoxCode> = {
  PORTFOY: { hane: "1", kesin: true },
  TAKAS: { hane: "2", kesin: false, not: "bankada; takas alt durumu BANKA_DURUMU'nda, değeri doğrulanmadı" },
  KREDI: { hane: "2", kesin: false, not: "bankada, BANKA_DURUMU ile; çekte 6 da olabilir, doğrulanmadı" },
  TAHSIL: { hane: "+2", kesin: false, not: "Wolvox tahsilde kodu 2 artırır; sonucun anlamı doğrulanmadı" },
  CIRO: { hane: "4", kesin: false, not: "çıkarım, olasılığı yüksek" },
  IADE: { hane: "", kesin: false, not: "iadenin kendi kodu yok" },
  ODENMEDI: { hane: "1", kesin: false, not: "kendi evrakımız, doğrulanmadı" },
  ODENDI_BANKA: { hane: "+2", kesin: false, not: "kendi evrakımız, doğrulanmadı" },
  ODENDI_KASA: { hane: "+2", kesin: false, not: "kendi evrakımız, doğrulanmadı" },
  IADE_ALINDI: { hane: "", kesin: false, not: "iadenin kendi kodu yok" },
};
/** Wolvox'ta açık sayılan EVRAK_DURUMU kodları (werp.exe SQL'inden, doğrulandı). Kendi evrakımızınki görülmedi. */
export const WOLVOX_OPEN_CODES: Partial<Record<ChequeDocType, number[]>> = {
  MUSTERI_CEKI: [11, 12, 14, 16],
  MUSTERI_SENEDI: [21, 22, 24],
};
const EVRAK_TURU: Record<ChequeDocType, number> = { MUSTERI_CEKI: 1, MUSTERI_SENEDI: 2, KENDI_CEKI: 3, KENDI_SENEDI: 4 };
/** Bir evrakın Wolvox karşılığı: EVRAK_TURU, EVRAK_DURUMU (biliniyorsa) ve ayrı işaretler (PROTESTO_OLDU, TEMINAT_MI). */
export function wolvoxMapping(c: { docType: string; status: string; protested: boolean; isCollateral?: boolean }) {
  const tur = isDocType(c.docType) ? EVRAK_TURU[c.docType] : 0;
  const code = WOLVOX_CODE[c.status as ChequeStatus];
  const durum = code && /^\d$/.test(code.hane) ? `${tur}${code.hane}` : code?.hane === "+2" ? "önceki kod + 2" : "kod yok";
  return {
    evrakTuru: tur,
    evrakDurumu: durum,
    kesin: !!code?.kesin,
    not: code?.not,
    protestoOldu: c.protested ? 1 : 0,
    teminatMi: c.isCollateral ? 1 : 0,
  };
}

export const MOVE_KIND = {
  GIRIS: "Giriş",
  CIRO: "Ciro edildi (satıcıya)",
  CIRO_IADE: "Cirodan iade",
  TAKAS: "Takasa verildi",
  KREDI: "Bankaya teminata verildi (kredi)",
  BANKADAN_IADE: "Bankadan portföye iade",
  TAHSIL_KASA: "Kasaya tahsil edildi",
  TAHSIL_BANKA: "Bankadan tahsil edildi",
  MUSTERIYE_IADE: "Müşteriye iade edildi",
  KISMI: "Kısmi ödeme",
  ODENDI_BANKA: "Bankadan ödendi",
  ODENDI_KASA: "Kasadan ödendi",
  SATICIDAN_IADE: "Satıcıdan iade alındı",
  PROTESTO: "Karşılıksız / protesto",
} as const;
export type MoveKind = keyof typeof MOVE_KIND;

/** Bir durumdan yapılabilecek işlemler (Wolvox hareket formundaki geçişler). */
export const ACTIONS: Record<ChequeStatus, MoveKind[]> = {
  PORTFOY: ["TAHSIL_KASA", "TAKAS", "KREDI", "CIRO", "MUSTERIYE_IADE", "KISMI", "PROTESTO"],
  TAKAS: ["TAHSIL_BANKA", "BANKADAN_IADE"],
  KREDI: ["TAHSIL_BANKA", "BANKADAN_IADE"],
  CIRO: ["CIRO_IADE"],
  ODENMEDI: ["ODENDI_BANKA", "ODENDI_KASA", "KISMI", "SATICIDAN_IADE"],
  TAHSIL: [], IADE: [], ODENDI_BANKA: [], ODENDI_KASA: [], IADE_ALINDI: [],
};

/** İşlemin götürdüğü durum (KISMI: kalan sıfırlanınca kapanır, PROTESTO durumu değiştirmez). */
function target(kind: MoveKind, from: ChequeStatus): ChequeStatus {
  switch (kind) {
    case "CIRO": return "CIRO";
    case "CIRO_IADE": case "BANKADAN_IADE": return "PORTFOY";
    case "TAKAS": return "TAKAS";
    case "KREDI": return "KREDI";
    case "TAHSIL_KASA": case "TAHSIL_BANKA": return "TAHSIL";
    case "MUSTERIYE_IADE": return "IADE";
    case "ODENDI_BANKA": return "ODENDI_BANKA";
    case "ODENDI_KASA": return "ODENDI_KASA";
    case "SATICIDAN_IADE": return "IADE_ALINDI";
    default: return from;
  }
}

/** İşlemin ne istediği: kasa mı, banka mı, cari mi, tutar mı. Ekran ve doğrulama aynı tabloyu kullanır. */
export const NEEDS: Record<MoveKind, { box?: boolean; bank?: boolean; boxOrBank?: boolean; party?: boolean; amount?: boolean; cost?: boolean }> = {
  GIRIS: {},
  CIRO: { party: true },
  CIRO_IADE: {},
  TAKAS: { bank: true },
  KREDI: { bank: true },
  BANKADAN_IADE: {},
  TAHSIL_KASA: { box: true },
  TAHSIL_BANKA: {},
  MUSTERIYE_IADE: {},
  KISMI: { boxOrBank: true, amount: true },
  ODENDI_BANKA: { bank: true },
  ODENDI_KASA: { box: true },
  SATICIDAN_IADE: {},
  PROTESTO: { cost: true },
};

export const remaining = (c: { amount: unknown; paidAmount: unknown }) => r2(num(c.amount) - num(c.paidAmount));

// ───────────────────────── Numara ─────────────────────────

async function portfolioNo(tx: Tx) {
  const no = await takeDocNo(tx, "CEK_SENET", { taken: async (n) => !!(await tx.cheque.findUnique({ where: { portfolioNo: n }, select: { id: true } })) });
  if (no) return no;
  // bütün sayaçlar pasifse: zaman damgalı yedek numara
  return `CS-${Date.now().toString(36).toUpperCase()}`;
}

export async function bordroNo(tx: Tx) {
  const no = await takeDocNo(tx, "CEK_SENET_BORDRO", { taken: async (n) => !!(await tx.chequeBordro.findUnique({ where: { bordroNo: n }, select: { id: true } })) });
  return no ?? `CSB-${Date.now().toString(36).toUpperCase()}`;
}

/** Çek defterinin sıradaki numarası (HAZIR_NO); defter bittiyse null. */
export function bookNo(b: { prefix: string; digits: number; nextNo: number; endNo: number }) {
  if (b.nextNo > b.endNo) return null;
  return `${b.prefix}${String(b.nextNo).padStart(Math.max(1, b.digits), "0")}`;
}

// ───────────────────────── Giriş (bordro) ─────────────────────────

export type ChequeInput = {
  serialNo?: string | null; issueDate?: Date | null; dueDate: Date; amount: number;
  drawerBank?: string | null; drawerBranch?: string | null; drawerAccount?: string | null; placeOfIssue?: string | null;
  debtorName?: string | null; guarantor?: string | null; note?: string | null; specialCode?: string | null; isCollateral?: boolean; isOpening?: boolean;
};

/** Wolvox'taki "bu evrak no daha önce kaydedilmiş" denetimi: aynı türde, aynı bankada aynı numara. */
async function duplicate(tx: Client, docType: ChequeDocType, serialNo: string, drawerBank: string | null, exceptId?: string) {
  const d = await tx.cheque.findFirst({ where: { docType, serialNo, drawerBank: drawerBank ?? null, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { portfolioNo: true } });
  return d?.portfolioNo ?? null;
}

/** Bordro girişi: tek cariye ait bir ya da birden çok evrak. Müşteri evrakı portföye, kendi evrakımız "ödenmedi" olarak girer.
 *  Kendi çekimizde banka hesabı zorunlu; numarası boşsa seçilen çek defterinden alınır. */
export async function enterBordro(tx: Tx, o: {
  docType: ChequeDocType; customerId: string; date: Date; note?: string | null; bankAccountId?: string | null; chequeBookId?: string | null;
  items: ChequeInput[]; userId?: string | null; collateral?: boolean; opening?: boolean;
}) {
  if (!o.items.length) throw new ChequeError("En az bir evrak girin");
  const own = isOwn(o.docType);
  const cust = await tx.customer.findFirst({ where: { id: o.customerId, deletedAt: null }, select: { id: true, name: true } });
  if (!cust) throw new ChequeError("Cari bulunamadı");
  let bank: { id: string } | null = null;
  let book: { id: string; prefix: string; digits: number; nextNo: number; endNo: number; bankAccountId: string } | null = null;
  if (o.docType === "KENDI_CEKI") {
    if (o.chequeBookId && FEATURES.cekDefteri) {
      book = await tx.chequeBook.findFirst({ where: { id: o.chequeBookId, active: true } });
      if (!book) throw new ChequeError("Çek defteri bulunamadı");
    }
    const bankId = book?.bankAccountId ?? o.bankAccountId;
    if (!bankId) throw new ChequeError(FEATURES.cekDefteri ? "Kendi çekimiz için banka hesabını ya da çek defterini seçin" : "Kendi çekimiz için banka hesabını seçin");
    bank = await tx.bankAccount.findUnique({ where: { id: bankId }, select: { id: true } });
    if (!bank) throw new ChequeError("Banka hesabı bulunamadı");
  }
  const bordro = await tx.chequeBordro.create({ data: { bordroNo: await bordroNo(tx), date: o.date, kind: own ? "GIRIS_KENDI" : "GIRIS_MUSTERI", customerId: cust.id, note: o.note ?? null, userId: o.userId ?? null } });
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const [i, it] of o.items.entries()) {
    const amount = r2(it.amount);
    if (!(amount > 0)) throw new ChequeError(`${i + 1}. satır: tutar sıfırdan büyük olmalı`);
    if (!it.dueDate || Number.isNaN(it.dueDate.getTime())) throw new ChequeError(`${i + 1}. satır: vade tarihini yazın`);
    let serialNo = (it.serialNo ?? "").trim();
    if (!serialNo && book) {
      const fresh = await tx.chequeBook.findUnique({ where: { id: book.id } });
      const no = fresh && bookNo(fresh);
      if (!no) throw new ChequeError(`${book.prefix}… çek defterinin yaprakları bitti; yeni defter tanımlayın`);
      serialNo = no;
      await tx.chequeBook.update({ where: { id: book.id }, data: { nextNo: { increment: 1 } } });
    }
    if (!serialNo && isCheck(o.docType)) throw new ChequeError(`${i + 1}. satır: çek numarasını yazın`);
    const drawerBank = own ? null : it.drawerBank?.trim() || null;
    if (serialNo) {
      const key = `${serialNo}|${drawerBank ?? ""}`;
      if (seen.has(key)) throw new ChequeError(`${serialNo} numaralı evrak bu bordroda iki kez yazılmış`);
      seen.add(key);
      const dup = await duplicate(tx, o.docType, serialNo, drawerBank);
      if (dup) throw new ChequeError(`${serialNo} numaralı evrak daha önce kaydedilmiş (portföy no ${dup})`);
    }
    const status: ChequeStatus = own ? "ODENMEDI" : "PORTFOY";
    const pno = await portfolioNo(tx);
    const c = await tx.cheque.create({
      data: {
        docType: o.docType, status, customerId: cust.id, bordroId: bordro.id, serialNo: serialNo || pno, portfolioNo: pno,
        issueDate: it.issueDate ?? o.date, dueDate: it.dueDate, amount, drawerBank, drawerBranch: own ? null : it.drawerBranch?.trim() || null,
        drawerAccount: own ? null : it.drawerAccount?.trim() || null, placeOfIssue: it.placeOfIssue?.trim() || null,
        debtorName: it.debtorName?.trim() || (own ? null : cust.name), guarantor: it.guarantor?.trim() || null,
        isCollateral: !!o.collateral, isOpening: !!o.opening, bankAccountId: bank?.id ?? null, chequeBookId: book?.id ?? null, note: it.note?.trim() || null, specialCode: it.specialCode?.trim() || null, createdById: o.userId ?? null,
      },
    });
    await tx.chequeMovement.create({ data: { chequeId: c.id, date: o.date, kind: "GIRIS", fromStatus: null, toStatus: status, customerId: cust.id, amount, bordroId: bordro.id, note: `${own ? (o.docType === "KENDI_CEKI" ? "Çek kesildi -> Satıcıya" : "Senet verildi -> Satıcıya") : "Müşteriden -> Portföye"}${o.collateral ? " (teminat)" : ""}${o.opening ? " (açılış)" : ""}`, userId: o.userId ?? null } });
    await syncCari(tx, "Cheque", c.id);
    ids.push(c.id);
  }
  return { bordroId: bordro.id, bordroNo: bordro.bordroNo, chequeIds: ids };
}

// ───────────────────────── Hareket ─────────────────────────

export type MoveInput = {
  chequeId: string; kind: MoveKind; date: Date; userId?: string | null; note?: string | null; bordroId?: string | null;
  customerId?: string | null; bankAccountId?: string | null; cashboxId?: string | null; amount?: number | null; cost?: number | null;
};

/** Evrakın bir durumdan ötekine geçişi. Kasa / banka hareketini yazar, carisini yeniden türetir. */
export async function moveCheque(tx: Tx, m: MoveInput) {
  const c = await tx.cheque.findUnique({ where: { id: m.chequeId }, include: { customer: { select: { name: true } } } });
  if (!c) throw new ChequeError("Evrak bulunamadı");
  const from = c.status as ChequeStatus;
  const label = `${c.serialNo} (${c.portfolioNo})`;
  if (!ACTIONS[from]?.includes(m.kind)) throw new ChequeError(`${label}: "${STATUS[from] ?? from}" durumundaki evrakta "${MOVE_KIND[m.kind] ?? m.kind}" yapılamaz`);
  const own = isOwn(c.docType);
  const need = NEEDS[m.kind];
  const rest = remaining(c);
  // Kısmi ödemesi olan müşteri evrakı yalnız tahsil, kısmi ödeme ya da iade görebilir (doğrulanmadı: Wolvox'ta bu kısıt görülmedi, karışıklığı önlemek için konuldu)
  if (num(c.paidAmount) > 0 && (m.kind === "CIRO" || m.kind === "TAKAS" || m.kind === "KREDI"))
    throw new ChequeError(`${label}: kısmi ödemesi olan evrak ciro edilemez, bankaya verilemez; kalanını tahsil edin ya da iade edin`);

  if (c.isCollateral && m.kind === "CIRO") throw new ChequeError(`${label}: teminat evrakı ciro edilemez`);
  const lastMove = await tx.chequeMovement.findFirst({ where: { chequeId: c.id }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], select: { date: true } });
  if (lastMove && m.date < lastMove.date) throw new ChequeError(`${label}: işlem tarihi evrakın son işleminin tarihinden önce olamaz`);

  let cashboxId: string | null = null, bankAccountId: string | null = null, partyId: string | null = null;
  if (need.box || (need.boxOrBank && m.cashboxId)) {
    const b = m.cashboxId ? await tx.cashbox.findUnique({ where: { id: m.cashboxId }, select: { id: true } }) : null;
    if (!b) throw new ChequeError("Kasayı seçin");
    cashboxId = b.id;
  }
  if (need.bank || (need.boxOrBank && !cashboxId)) {
    const b = m.bankAccountId ? await tx.bankAccount.findUnique({ where: { id: m.bankAccountId }, select: { id: true } }) : null;
    if (!b) throw new ChequeError(need.boxOrBank ? "Kasa ya da banka seçin" : "Banka hesabını seçin");
    bankAccountId = b.id;
  }
  if (m.kind === "TAHSIL_BANKA") bankAccountId = c.bankAccountId; // takasa / krediye verildiği banka
  if (m.kind === "TAHSIL_BANKA" && !bankAccountId) throw new ChequeError(`${label}: evrakın verildiği banka kayıtlı değil`);
  if (need.party) {
    const p = m.customerId ? await tx.customer.findFirst({ where: { id: m.customerId, deletedAt: null }, select: { id: true } }) : null;
    if (!p) throw new ChequeError("Ciro edilecek satıcıyı (cariyi) seçin");
    if (p.id === c.customerId) throw new ChequeError("Evrak, kendisinden alındığı cariye ciro edilmez; müşteriye iade işlemini kullanın");
    partyId = p.id;
  }
  if (m.kind === "CIRO_IADE") partyId = c.endorseeId;

  let amount: number | null = null;
  let to = target(m.kind, from);
  if (m.kind === "KISMI") {
    amount = r2(m.amount ?? 0);
    if (!(amount > 0)) throw new ChequeError("Kısmi ödeme tutarını yazın");
    if (amount > rest + 0.005) throw new ChequeError(`Kısmi ödeme kalan tutardan (${rest.toFixed(2)}) büyük olamaz`);
    // Kalan sıfırlanınca evrak kapanır (Wolvox: EVRAK_DURUMU + 2 → 11 tahsil edildi, 31 kasadan ödendi)
    if (rest - amount < 0.005) to = own ? (cashboxId ? "ODENDI_KASA" : "ODENDI_BANKA") : "TAHSIL";
  } else if (m.kind === "TAHSIL_KASA" || m.kind === "TAHSIL_BANKA" || m.kind === "ODENDI_BANKA" || m.kind === "ODENDI_KASA") {
    amount = rest;
  } else if (m.kind === "PROTESTO") {
    amount = m.cost != null && m.cost > 0 ? r2(m.cost) : null;
  } else if (m.kind === "CIRO" || m.kind === "CIRO_IADE" || m.kind === "MUSTERIYE_IADE" || m.kind === "SATICIDAN_IADE") {
    amount = rest;
  }

  // Para hareketi: müşteri evrakı tahsili giriş, kendi evrakımızın ödenmesi çıkış
  let cashMovementId: string | null = null;
  const pays = m.kind === "TAHSIL_KASA" || m.kind === "TAHSIL_BANKA" || m.kind === "KISMI" || m.kind === "ODENDI_BANKA" || m.kind === "ODENDI_KASA";
  if (pays && amount && amount > 0) {
    const signed = own ? -amount : amount;
    // [DENETİM 2026-12-28] kasa / banka hareketi çek işleminin gününe yazılır (bugünse şu an, geçmiş günse o günün öğlesi)
    const day = isoDate(m.date), today = isoDate(new Date());
    const at = day === today ? new Date() : new Date(new Date(`${day}T00:00:00+03:00`).getTime() + 12 * 3600_000);
    const cm = await tx.cashMovement.create({
      data: { createdAt: at, cashboxId, bankAccountId: cashboxId ? null : bankAccountId, amount: signed, method: cashboxId ? "CASH" : "TRANSFER", kind: own ? "CEK_ODEME" : "CEK_TAHSIL", refType: "Cheque", refId: c.id, note: `${DOC_TYPE[c.docType as ChequeDocType]} ${c.serialNo} · ${MOVE_KIND[m.kind]} · ${c.customer.name}${m.note ? ` · ${m.note}` : ""}`, userId: m.userId ?? null },
    });
    cashMovementId = cm.id;
  }

  const mv = await tx.chequeMovement.create({
    data: { chequeId: c.id, date: m.date, kind: m.kind, fromStatus: from, toStatus: to, customerId: partyId, bankAccountId: m.kind === "TAKAS" || m.kind === "KREDI" || m.kind === "TAHSIL_BANKA" || m.kind === "ODENDI_BANKA" ? bankAccountId : cashboxId ? null : bankAccountId, cashboxId, amount, bordroId: m.bordroId ?? null, cashMovementId, note: m.note ?? null, userId: m.userId ?? null },
  });
  await refresh(tx, c.id);
  return mv;
}

/** Evrakın durum, ödenen tutar, ciro / banka / protesto alanlarını hareketlerinden yeniden kurar ve carisini türetir.
 *  Böylece "son işlemi geri al" ve düzeltmeler tek yerden doğru kalır. */
export async function refresh(tx: Tx, chequeId: string) {
  const c = await tx.cheque.findUnique({ where: { id: chequeId }, include: { movements: { orderBy: [{ date: "asc" }, { createdAt: "asc" }] } } });
  if (!c) return;
  const own = isOwn(c.docType);
  let status: string = own ? "ODENMEDI" : "PORTFOY";
  let paid = 0, endorseeId: string | null = null, bankAccountId: string | null = own ? c.bankAccountId : null, protested = false, protestCost: number | null = null, closedAt: Date | null = null;
  for (const m of c.movements) {
    status = m.toStatus;
    if (m.kind === "KISMI" || m.kind === "TAHSIL_KASA" || m.kind === "TAHSIL_BANKA" || m.kind === "ODENDI_BANKA" || m.kind === "ODENDI_KASA") paid += num(m.amount);
    if (m.kind === "CIRO") endorseeId = m.customerId;
    if (m.kind === "CIRO_IADE") endorseeId = null;
    if (!own && (m.kind === "TAKAS" || m.kind === "KREDI")) bankAccountId = m.bankAccountId;
    if (!own && m.kind === "BANKADAN_IADE") bankAccountId = null;
    if (m.kind === "PROTESTO") { protested = true; protestCost = m.amount == null ? protestCost : num(m.amount); }
    closedAt = OPEN_STATUSES.includes(status as ChequeStatus) ? null : m.date;
  }
  await tx.cheque.update({ where: { id: c.id }, data: { status, paidAmount: r2(paid), endorseeId, bankAccountId, protested, protestCost, closedAt } });
  await syncCari(tx, "Cheque", c.id);
}

/** Son yapılan işlemi siler (Wolvox: "Son yapılan işlemi sil", Shift+F3). Kasa / banka hareketine ters kayıt (İADE) yazılır; kasa izi kalır.
 *  Giriş hareketi buradan silinmez; evrak silinir. */
export async function undoLastMove(tx: Tx, chequeId: string, userId?: string | null) {
  const last = await tx.chequeMovement.findFirst({ where: { chequeId }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], include: { cheque: { select: { serialNo: true, customer: { select: { name: true } } } } } });
  if (!last) throw new ChequeError("Evrak bulunamadı");
  if (last.kind === "GIRIS") throw new ChequeError("Geri alınacak işlem yok; giriş hareketi ancak evrakla birlikte silinir");
  if (last.cashMovementId) {
    const cm = await tx.cashMovement.findUnique({ where: { id: last.cashMovementId } });
    if (cm) await tx.cashMovement.create({ data: { cashboxId: cm.cashboxId, bankAccountId: cm.bankAccountId, amount: -num(cm.amount), method: cm.method, kind: "IADE", refType: "Cheque", refId: chequeId, note: `Çek/senet ${last.cheque.serialNo} · ${MOVE_KIND[last.kind as MoveKind] ?? last.kind} geri alındı · ${last.cheque.customer.name}`, userId: userId ?? null } });
  }
  await tx.chequeMovement.delete({ where: { id: last.id } });
  await refresh(tx, chequeId);
  return last;
}

/** Evrakı siler: yalnız giriş hareketi varsa (Wolvox'ta ilk hareket evrakla birlikte silinir). */
export async function deleteCheque(tx: Tx, chequeId: string) {
  const c = await tx.cheque.findUnique({ where: { id: chequeId }, include: { _count: { select: { movements: true } }, chequeBook: true } });
  if (!c) throw new ChequeError("Evrak bulunamadı");
  if (c._count.movements > 1) throw new ChequeError(`${c.serialNo}: evrakın işlemleri var; önce son işlemleri geri alın`);
  await tx.chequeMovement.deleteMany({ where: { chequeId } });
  await tx.cheque.delete({ where: { id: chequeId } });
  await syncCari(tx, "Cheque", chequeId);
  // defterden alınan son yaprak silinirse sıra geri döner
  if (c.chequeBook && c.serialNo === `${c.chequeBook.prefix}${String(c.chequeBook.nextNo - 1).padStart(Math.max(1, c.chequeBook.digits), "0")}`)
    await tx.chequeBook.update({ where: { id: c.chequeBook.id }, data: { nextNo: { decrement: 1 } } });
  return c;
}

/** Evrak bilgilerini düzeltir. Wolvox: "Portföy" (kendi evrakımızda "Ödenmedi") durumunda olmayan evrakta düzenleme yapılamaz. */
export async function editCheque(tx: Tx, chequeId: string, it: ChequeInput) {
  const c = await tx.cheque.findUnique({ where: { id: chequeId }, include: { _count: { select: { movements: true } } } });
  if (!c) throw new ChequeError("Evrak bulunamadı");
  if (c.status !== "PORTFOY" && c.status !== "ODENMEDI") throw new ChequeError(`"${STATUS[c.status as ChequeStatus]}" durumundaki evrakta düzenleme yapılamaz`);
  if (c._count.movements > 1) throw new ChequeError("İşlem görmüş evrakta düzenleme yapılamaz; önce işlemleri geri alın");
  const amount = r2(it.amount);
  if (!(amount > 0)) throw new ChequeError("Tutar sıfırdan büyük olmalı");
  const own = isOwn(c.docType);
  const serialNo = (it.serialNo ?? "").trim() || c.serialNo;
  const drawerBank = own ? null : it.drawerBank?.trim() || null;
  const dup = await duplicate(tx, c.docType as ChequeDocType, serialNo, drawerBank, c.id);
  if (dup) throw new ChequeError(`${serialNo} numaralı evrak daha önce kaydedilmiş (portföy no ${dup})`);
  await tx.cheque.update({
    where: { id: c.id },
    data: {
      serialNo, issueDate: it.issueDate ?? c.issueDate, dueDate: it.dueDate, amount, drawerBank, drawerBranch: own ? null : it.drawerBranch?.trim() || null,
      drawerAccount: own ? null : it.drawerAccount?.trim() || null, placeOfIssue: it.placeOfIssue?.trim() || null, debtorName: it.debtorName?.trim() || null,
      guarantor: it.guarantor?.trim() || null, note: it.note?.trim() || null, specialCode: it.specialCode?.trim() || null,
      ...(it.isCollateral != null ? { isCollateral: it.isCollateral } : {}),
      ...(it.isOpening != null ? { isOpening: it.isOpening } : {}),
    },
  });
  await tx.chequeMovement.updateMany({ where: { chequeId: c.id, kind: "GIRIS" }, data: { amount } });
  await syncCari(tx, "Cheque", c.id);
}

/** Toplu durum değiştirme: seçili evraklara aynı işlem, tek bir durum bordrosuyla (Wolvox: filtrelenmiş listede toplu işlem). */
export async function bulkMove(tx: Tx, o: Omit<MoveInput, "chequeId" | "bordroId" | "amount"> & { chequeIds: string[] }) {
  if (!o.chequeIds.length) throw new ChequeError("Evrak seçin");
  if (o.kind === "KISMI") throw new ChequeError("Kısmi ödeme toplu yapılmaz; evrakın kartından girin");
  const b = await tx.chequeBordro.create({ data: { bordroNo: await bordroNo(tx), date: o.date, kind: "DURUM", customerId: o.customerId ?? null, note: o.note ?? `${MOVE_KIND[o.kind]}`, userId: o.userId ?? null } });
  for (const id of o.chequeIds) await moveCheque(tx, { ...o, chequeId: id, bordroId: b.id });
  return b;
}

// ───────────────────────── Cari türetme (lib/cari-core.ts çağırır) ─────────────────────────

export type ChequeCariRow = { customerId: string; date: Date; dueDate?: Date | null; debit?: number; credit?: number; kind: string; sourceId: string; docNo: string; note: string | null };

export async function chequeCariRows(tx: Client, chequeId: string): Promise<ChequeCariRow[]> {
  const c = await tx.cheque.findUnique({ where: { id: chequeId }, include: { movements: true } });
  if (!c) return [];
  const own = isOwn(c.docType);
  const docNo = c.portfolioNo;
  const what = `${DOC_TYPE[c.docType as ChequeDocType] ?? c.docType} ${c.serialNo}`;
  const rows: ChequeCariRow[] = [];
  for (const m of c.movements) {
    const amt = num(m.amount);
    const base = { date: m.date, sourceId: m.id, docNo };
    if (c.isCollateral) {
      // Teminat evrakı (Wolvox TEMINAT_MI): giriş ve iade cariye yazılmaz; tahsil / ödeme edilen tutar borçtan düşer ("teminat senedi arkasından düşme")
      if ((m.kind === "TAHSIL_KASA" || m.kind === "TAHSIL_BANKA" || m.kind === "KISMI" || m.kind === "ODENDI_BANKA" || m.kind === "ODENDI_KASA") && amt > 0)
        rows.push({ ...base, customerId: c.customerId, ...(own ? { debit: amt, kind: "TEMINAT_ODEME" } : { credit: amt, kind: "TEMINAT_TAHSIL" }), note: `${what} · teminat` });
      else if (m.kind === "PROTESTO" && amt > 0)
        rows.push({ ...base, customerId: c.customerId, debit: amt, kind: "PROTESTO_MASRAFI", note: what });
      continue;
    }
    // Açılış (devir) evrakı (Wolvox CEK_SENET.DEVIR): tutarı carinin açılış bakiyesinde, giriş ikinci kez yazılmaz
    if (m.kind === "GIRIS" && c.isOpening) continue;
    if (m.kind === "GIRIS")
      rows.push({ ...base, customerId: c.customerId, dueDate: c.dueDate, ...(own ? { debit: amt } : { credit: amt }), kind: c.docType, note: `${what} · vade ${isoDate(c.dueDate).split("-").reverse().join(".")}` });
    else if (m.kind === "CIRO" && m.customerId && amt > 0)
      rows.push({ ...base, customerId: m.customerId, dueDate: c.dueDate, debit: amt, kind: "CEK_CIRO", note: what });
    else if (m.kind === "CIRO_IADE" && m.customerId && amt > 0)
      rows.push({ ...base, customerId: m.customerId, credit: amt, kind: "CEK_CIRO_IADE", note: what });
    else if (m.kind === "MUSTERIYE_IADE" && amt > 0)
      rows.push({ ...base, customerId: c.customerId, debit: amt, kind: "CEK_IADE", note: `${what}${c.protested ? " · karşılıksız" : ""}` });
    else if (m.kind === "SATICIDAN_IADE" && amt > 0)
      rows.push({ ...base, customerId: c.customerId, credit: amt, kind: "CEK_IADE_ALINDI", note: what });
    else if (m.kind === "PROTESTO" && amt > 0)
      rows.push({ ...base, customerId: c.customerId, debit: amt, kind: "PROTESTO_MASRAFI", note: what });
  }
  return rows;
}
