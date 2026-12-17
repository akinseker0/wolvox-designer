// Kayıtlara eklenen dosyalar (Attachment). Her kayıt türü hangi yetkiyle görülür / eklenir, burada tanımlı.
// Yeni bir ekrana dosya eki eklemek için buraya bir satır ekleyip <Attachments type=".." id=".." /> koymak yeter.
export type AttachEntity = { label: string; view: string[]; edit: string[]; folder: string; href: (id: string) => string; kinds?: [string, string][] };

export const ATTACH: Record<string, AttachEntity> = {
  Customer: { label: "Cari kartı", view: ["customers.view", "cari.view"], edit: ["customers.edit", "cari.manage"], folder: "cari", href: (id) => `/musteriler/${id}`,
    kinds: [["BELGE", "Belge"], ["SOZLESME", "Sözleşme"], ["GORSEL", "Görsel"], ["KIMLIK", "Kimlik / vergi levhası"], ["DIGER", "Diğer"]] },
  Cheque: { label: "Çek / senet", view: ["ceksenet.view"], edit: ["ceksenet.manage"], folder: "cek", href: (id) => `/finans/cek-senet/${id}`,
    kinds: [["ON", "Ön yüz"], ["ARKA", "Arka yüz"], ["DIGER", "Diğer"]] },
  CustomerDevice: { label: "Cihaz", view: ["customers.view"], edit: ["customers.edit", "workorders.edit"], folder: "cihaz", href: (id) => `/musteriler/cihaz/${id}`,
    kinds: [["TEKNIK", "Teknik doküman"], ["GARANTI", "Garanti belgesi"], ["GORSEL", "Görsel"], ["DIGER", "Diğer"]] },
  LedgerItem: { label: "Gelir / gider", view: ["finance.incomeExpense", "finance.reports"], edit: ["finance.incomeExpense"], folder: "gider", href: (id) => `/finans/gelir-gider/${id}`,
    kinds: [["FIS", "Fiş / fatura görseli"], ["BELGE", "Belge"], ["DIGER", "Diğer"]] },
  Project: { label: "Proje", view: ["projects.manage"], edit: ["projects.manage"], folder: "proje", href: (id) => `/projeler/${id}`,
    kinds: [["SOZLESME", "Sözleşme"], ["TEKNIK", "Teknik doküman"], ["GORSEL", "Görsel"], ["DIGER", "Diğer"]] },
  Product: { label: "Ürün", view: ["stock.manage", "catalog.manage"], edit: ["catalog.manage"], folder: "urun", href: (id) => `/urunler?u=${id}`,
    kinds: [["TEKNIK", "Teknik doküman"], ["GORSEL", "Görsel"], ["DIGER", "Diğer"]] },
  Employee: { label: "Personel", view: ["hr.manage"], edit: ["hr.manage"], folder: "personel", href: (id) => `/personel/${id}`,
    kinds: [["OZLUK", "Özlük belgesi"], ["KIMLIK", "Kimlik"], ["SOZLESME", "İş sözleşmesi"], ["DIGER", "Diğer"]] },
  Shipment: { label: "İrsaliye / sevkiyat", view: ["shipments.view", "shipments.manage"], edit: ["shipments.manage"], folder: "sevk", href: (id) => `/irsaliye/${id}`,
    kinds: [["TESLIM", "Teslim belgesi"], ["GORSEL", "Görsel"], ["DIGER", "Diğer"]] },
  BankTxn: { label: "Banka / kart fişi", view: ["finance.reports"], edit: ["finance.reports"], folder: "banka", href: () => `/finans/kasalar`,
    kinds: [["DEKONT", "Dekont"], ["EKSTRE", "Ekstre"], ["DIGER", "Diğer"]] },
  PriceList: { label: "Fiyat listesi", view: ["pricelists.manage", "catalog.manage"], edit: ["pricelists.manage", "catalog.manage"], folder: "fiyat-listesi", href: (id) => `/urunler/fiyat-listeleri/${id}`,
    kinds: [["LISTE", "Tedarikçi fiyat listesi"], ["DIGER", "Diğer"]] },
  WorkOrder: { label: "İş emri", view: ["workorders.edit", "workorders.own"], edit: ["workorders.edit", "workorders.items"], folder: "is-emri-ek", href: (id) => `/is-emirleri/${id}`,
    kinds: [["FORM", "Servis formu"], ["BELGE", "Belge"], ["DIGER", "Diğer"]] },
};

export const isImage = (mime: string) => mime.startsWith("image/");
export const fileSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
