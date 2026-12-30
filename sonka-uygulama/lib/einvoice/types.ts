// e-Fatura / e-Arşiv ortak tipleri. Bu klasördeki sağlayıcı dosyaları veritabanına ve Next'e bağlı değildir
// (HTTP isteği dışarıdan verilir); böylece sahte yanıtlarla test edilebilirler. Bağlantı manager.ts'te kurulur.
//
// Mimari, kullanıcının diğer ERP'sindeki (PHP/Laravel) e-Fatura katmanından yeniden kuruldu: ortak sağlayıcı arayüzü,
// iki sağlayıcı (BirFatura REST/JSON, EDM SOAP), alıcı e-Fatura mükellefiyse e-Fatura, değilse e-Arşiv.
// Kod kopyalanmadı; iş akışı ve alan anlamları alındı.

import type { InternetSale } from "../saleInfo";

export type EinvKind = "EFATURA" | "EARSIV";
export type ProviderKey = "BIRFATURA" | "EDM";

export type Party = {
  vknTckn: string; // 10 hane VKN, 11 hane TCKN
  name: string; // unvan ya da ad soyad
  taxOffice?: string | null;
  street?: string | null;
  buildingNo?: string | null;
  district?: string | null; // ilçe
  city?: string | null; // il
  postalZone?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  /** TTK md. 39/2: MERSİS no ve ticaret sicil no (satıcıda, girildiyse). */
  mersisNo?: string | null;
  tradeRegistryNo?: string | null;
};

export type OutLine = {
  name: string;
  code?: string | null;
  barcode?: string | null;
  quantity: number;
  unitCode: string; // UBL birim kodu (C62 adet ...)
  unitName: string; // BirFatura modelinde metin birim
  unitPrice: number; // KDV hariç
  vatRate: number;
  discountPct: number;
  discount: number; // satır indirimi tutarı (KDV hariç)
  net: number; // indirimli, KDV hariç
  vat: number;
  gross: number;
  exemptionCode?: string | null; // KDV %0 satırda muafiyet kodu
  exemptionReason?: string | null;
  withholdingCode?: string | null; // GİB tevkifat kodu (601 ...)
  withholdingName?: string | null;
  withholdingRate?: number | null; // 0..1
  withholding?: number; // tevkif edilen KDV
  gtip?: string | null; // ihracatta gümrük tarife no
};

/** İhracat faturası (profil IHRACAT) teslim bilgisi. Doğrulanmadı: kap bilgisi istenmiyor, GİB test ortamında denenmeli. */
export type ExportOut = { incoterm: string; transport: string; country: string; buyer: Party };

export type OutInvoice = {
  uuid: string; // ETTN
  id: string | null; // GİB fatura no; null ise entegratör verir
  issueDate: Date;
  kind: EinvKind;
  profile: "TEMEL" | "TICARI" | "EARSIVFATURA" | "IHRACAT";
  typeCode: "SATIS" | "IADE" | "TEVKIFAT" | "ISTISNA" | "IHRACKAYITLI";
  currency: string; // TRY, USD, EUR ...
  fxRate?: number | null; // 1 birim döviz = ? TL (TRY dışında)
  notes: string[];
  supplier: Party;
  customer: Party;
  senderAlias?: string | null; // gönderici birim (GB) etiketi
  receiverAlias?: string | null; // alıcı posta kutusu (PK) etiketi, yalnız e-Fatura
  lines: OutLine[];
  taxes: { rate: number; base: number; amount: number; exemptionCode?: string | null; exemptionReason?: string | null }[];
  totals: { lineExtension: number; allowance: number; lineDiscount: number; taxExclusive: number; vat: number; taxInclusive: number; withholding?: number; payable: number };
  withholdings?: { code: string; name: string | null; rate: number; base: number; amount: number }[]; // tevkifat, koda göre
  generalDiscount?: number; // satırlara dağıtılmış genel iskonto (bilgi)
  payment?: { iban: string; currency: string; dueDate?: Date | null } | null;
  export?: ExportOut | null;
  ref?: { id: string; date: Date } | null; // iade edilen fatura
  /** VUK md. 230/5: faturaya aktarılan irsaliyeler (no ve sevk tarihi). */
  despatch?: { id: string; date: Date }[];
  /** 509 Tebliğ IV.2.4.5 internet satışı bilgileri (lib/saleInfo.ts); normal faturada yok. */
  internet?: InternetSale | null;
  /** e-Arşiv gönderim şekli (Elektronik Arşiv Kılavuzu 3.3.2.2). */
  sendMethod?: "ELEKTRONIK" | "KAGIT" | null;
  orderRef?: string | null; // iç belge no (sipariş / irsaliye bilgisi gibi gösterilir)
  xslt?: { name: string; content: string } | null; // Ayarlar > Fatura tasarımı "faturaya göm" açıksa görüntüleme şablonu
};

export type SendResult = { uuid: string; invoiceNo: string | null; status?: string | null };
export type StatusResult = { state: "OK" | "WAIT" | "FAIL" | "UNKNOWN"; text: string; invoiceNo?: string | null; /** kesin olumsuz sonuç (alıcı reddetti / iptal): yeniden gönderilmez */ final?: boolean };
export type FileResult = { bytes: Buffer; contentType: string; fileName: string };
export type IncomingDoc = {
  uuid: string;
  invoiceNo: string | null;
  senderVkn: string | null;
  senderName: string | null;
  issueDate: Date | null;
  profile: string | null; // TEMEL | TICARI ...
  typeCode: string | null; // SATIS | IADE ...
  payable: number | null;
  status: string | null;
};

export interface EInvoiceProvider {
  readonly key: ProviderKey;
  readonly label: string;
  /** Hesaba bağlanır; fatura göndermez, kontör harcamaz. */
  testConnection(): Promise<{ message: string; credits: number | null }>;
  /** Alıcı GİB e-Fatura mükellefi mi? Posta kutusu (PK) etiketleri döner; boşsa e-Arşiv. */
  lookupTaxpayer(vknTckn: string): Promise<{ isTaxpayer: boolean; aliases: string[]; title: string | null }>;
  send(inv: OutInvoice): Promise<SendResult>;
  status(uuid: string, kind: EinvKind): Promise<StatusResult>;
  download(uuid: string, kind: EinvKind, format: "pdf" | "xml", direction: "OUT" | "IN"): Promise<FileResult>;
  /** Gelen ticari faturaya KABUL / RED. */
  answer(uuid: string, accept: boolean, reason: string | null, invoiceNo?: string | null): Promise<void>;
  creditsLeft(): Promise<number | null>;
  listIncoming(from: Date, to: Date): Promise<IncomingDoc[]>;
}

/** e-İrsaliye işlemleri (BirFatura ve EDM). EDM'de e-İrsaliye ayrı bir SOAP servisidir (EIrsaliyeEDM.svc). */
export interface DespatchProvider {
  readonly key: ProviderKey;
  /** Alıcı e-İrsaliye kayıtlı kullanıcısı mı? e-İrsaliye posta kutusu (PK) etiketleri. */
  lookupDespatchUser(vknTckn: string): Promise<{ isUser: boolean; aliases: string[]; title: string | null }>;
  sendDespatch(d: import("./despatch").OutDespatch): Promise<SendResult>;
  despatchStatus(uuid: string): Promise<StatusResult>;
  downloadDespatch(uuid: string, format: "pdf" | "xml"): Promise<FileResult>;
}

/** Sağlayıcıya giden istek. manager.ts bunu lib/net.ts ile kurar (zaman aşımı, yerel ağ engeli, sahte sunucu yönlendirmesi). */
export type Http = (url: string, init: { method: "GET" | "POST"; headers?: Record<string, string>; body?: string; timeoutMs?: number }) => Promise<{ status: number; bytes: Buffer; text: string }>;

/** Kullanıcıya gösterilebilir hata. Mesaja şifre, anahtar ya da yanıt gövdesinin tamamı konmaz. */
export class EInvoiceError extends Error {
  constructor(message: string, readonly retryable = false) { super(message); }
}

/** Sağlayıcı mesajını ekrana yazmadan önce kısaltır, satır sonlarını temizler. */
export const safeMsg = (s: unknown, max = 300) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);
