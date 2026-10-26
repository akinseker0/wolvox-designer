# Banka ekstre import + eşleştirme — decompile (çözüldü)

werp.exe tam Ghidra analizi. 15 fonksiyon. `F_Fin_BankaImportU` + `F_BankaApiImportU`. Banka hareketlerini
içe alıp cari/banka ile eşleştirme + GM entegrasyonu. Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `CariBul` / `FindCARIID` | Ekstre satırını cariye eşle (isim/IBAN/açıklamadan cari bul) |
| `FindIBANNo` | IBAN'dan cari/hesap bul |
| `FindBankaHesap` | Banka hesabını bul |
| `ParaBirimi` / `DovizKontrol` / `DovizMi` | Döviz/para birimi kontrolü ("Döviz birim kaydı bulunamadı") |
| `EslestirExecute` | Eşleştirmeyi uygula (ekstre→banka/cari hareketi) |
| `UpdateFIN` / `PVTGuncelleAdd` | FIN kaydı / provizyon tablosu güncelle |
| `actEntegrasyonYokExecute` / `actHareketiSilExecute` | Entegrasyonsuzları işaretle / hareketi sil (GM entegrasyonu da silinir uyarısı) |

## Çıkarım
İçe alınan ekstre satırları "Hedef Modül"e (banka/cari/kasa) göre sınıflanıp cari eşleştirmesiyle (IBAN/isim)
BANKAHR/CARIHR'ye yazılır; GM entegrasyonu bağlı. Eşleşmeyenler elle işaretlenir.

## Pratik
"Banka ekstresini otomatik işle" → import + `CariBul`/`FindIBANNo` eşleştir + `EslestirExecute`;
API ile çekme `F_BankaApiImportU`.
