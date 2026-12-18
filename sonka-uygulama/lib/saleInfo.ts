// [GİB] e-Arşiv gönderim şekli ve internet satışı bilgileri (Invoice.saleInfo). Form, doğrulama, UBL ve çıktı ortak kullanır.
//
// Kaynaklar (planlar/fatura-uygunluk.md):
// - 509 sıra no.lu VUK Genel Tebliği IV.2.4.5: internet satışında fatura elektronik iletilir; web adresi, ödeme şekli,
//   ödeme tarihi, malın gönderildiği / hizmetin ifa edildiği tarih, mal satışında gönderiyi taşıyanın adı soyadı / unvanı ve
//   VKN / TCKN, "Bu satış internet üzerinden yapılmıştır." ibaresi yer alır.
// - GİB Elektronik Arşiv Kılavuzu 3.3.2.13 (internetSatisBilgi): webAdresi; odemeSekli = KREDIKARTI/BANKAKARTI, EFT/HAVALE,
//   KAPIDAODEME, ODEMEARACISI, DIGER (DIGER'de ödeme şekli yazılır); odemeAracisiAdi; odemeTarihi (kart, havale ve ödeme
//   aracısında zorunlu); gonderiBilgileri: gonderimTarihi, gonderiTasiyan (VKN/TCKN ve unvan). 3.3.2.2: gonderimSekli KAGIT | ELEKTRONIK.
// - e-Arşiv Başvuru Kılavuzu 5.1.3–5.1.4: elektronik iletilen faturada "e-Arşiv izni kapsamında elektronik ortamda
//   iletilmiştir." ibaresi; internet satışında iade bölümü (iade edenin adı / adresi / imzası, iade edilen malın cinsi,
//   miktarı, fiyatı, tutarı).

export const INTERNET_IBARE = "Bu satış internet üzerinden yapılmıştır.";
export const EARSIV_ELEKTRONIK = "e-Arşiv izni kapsamında elektronik ortamda iletilmiştir.";

/** GİB e-Arşiv odemeSekli değerleri ve ekrandaki adları. */
export const PAY_METHODS: [string, string][] = [
  ["KREDIKARTI/BANKAKARTI", "Kredi kartı / banka kartı"],
  ["EFT/HAVALE", "EFT / havale"],
  ["KAPIDAODEME", "Kapıda ödeme"],
  ["ODEMEARACISI", "Ödeme aracısı (pazar yeri, ödeme platformu)"],
  ["DIGER", "Diğer"],
];
export const PAY_LABEL: Record<string, string> = Object.fromEntries(PAY_METHODS);
/** Bu ödeme şekillerinde ödeme tarihi zorunlu (Elektronik Arşiv Kılavuzu 3.3.2.13.4). */
export const PAY_DATE_REQUIRED = ["KREDIKARTI/BANKAKARTI", "EFT/HAVALE", "ODEMEARACISI"];

export type InternetSale = {
  web: string;
  payMethod: string;
  payOther: string | null; // DIGER seçilince ödeme şekli
  payAgent: string | null; // ödeme aracısı / platform adı
  payDate: string | null; // YYYY-MM-DD
  shipDate: string; // YYYY-MM-DD: malın gönderildiği ya da hizmetin ifa edildiği tarih
  carrierName: string | null; // gönderiyi taşıyan (kargo firması ya da kendimiz)
  carrierTaxNo: string | null; // VKN (10) / TCKN (11)
};
export type SaleInfo = { send: "ELEKTRONIK" | "KAGIT" | null; internet: InternetSale | null };

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/** Veritabanındaki JSON'u güvenle okur; boş ya da bozuksa null. */
export function asSaleInfo(v: unknown): SaleInfo | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const send = o.send === "ELEKTRONIK" || o.send === "KAGIT" ? o.send : null;
  const i = o.internet && typeof o.internet === "object" ? (o.internet as Record<string, unknown>) : null;
  const internet: InternetSale | null = i && str(i.web) && str(i.payMethod) && str(i.shipDate)
    ? { web: str(i.web)!, payMethod: str(i.payMethod)!, payOther: str(i.payOther), payAgent: str(i.payAgent), payDate: str(i.payDate), shipDate: str(i.shipDate)!, carrierName: str(i.carrierName), carrierTaxNo: str(i.carrierTaxNo) }
    : null;
  if (!send && !internet) return null;
  return { send: internet ? "ELEKTRONIK" : send, internet };
}

const day = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d}.${m}.${y}`; };

/** Ödeme şekli metni (DIGER'de yazılan şekil, ödeme aracısında platform adı ile). */
export function payText(i: InternetSale) {
  const base = i.payMethod === "DIGER" ? i.payOther || "Diğer" : PAY_LABEL[i.payMethod] ?? i.payMethod;
  return i.payAgent ? `${base} (${i.payAgent})` : base;
}

/** Çıktıda internet satışı bilgileri: [etiket, değer]. */
export function internetRows(i: InternetSale): [string, string][] {
  const rows: [string, string][] = [["Satışın yapıldığı web adresi", i.web], ["Ödeme şekli", payText(i)]];
  if (i.payDate) rows.push(["Ödeme tarihi", day(i.payDate)]);
  rows.push(["Gönderim / ifa tarihi", day(i.shipDate)]);
  if (i.carrierName) rows.push(["Gönderiyi taşıyan", `${i.carrierName}${i.carrierTaxNo ? ` · ${i.carrierTaxNo.length === 11 ? "TCKN" : "VKN"} ${i.carrierTaxNo}` : ""}`]);
  return rows;
}

/** UBL PaymentMeansCode (UN/EDIFACT 4461). Doğrulanmadı: GİB kod listesinde ZZZ'nin kabulü entegratör testinde denenmeli. */
export function payMeansCode(m: string) {
  return ({ "KREDIKARTI/BANKAKARTI": "48", "EFT/HAVALE": "42", KAPIDAODEME: "10" } as Record<string, string>)[m] ?? "ZZZ";
}

/** İade bölümünün metni (e-Arşiv Başvuru Kılavuzu 5.1.4): alıcı malı iade ederse doldurur. */
export const RETURN_SECTION = "İade edenin adı soyadı / unvanı: ........................................\nAdresi: ........................................................................\nİade edilen malın cinsi: ..................  Miktarı: ..........  Fiyatı: ..........  Tutarı: ..........\nİmza: ....................";
