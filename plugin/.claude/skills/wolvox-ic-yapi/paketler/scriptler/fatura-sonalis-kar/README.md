# Satış Faturası — Son Alış + Kâr% grid paketi

Satış faturası (TK_FaturaF) satır grid'ine (DBGridHR):
1. **Son Alış** kolonu — ürünün STOKHR'deki en son alış **birim** fiyatı (salt görüntü).
2. **Kar % Gir** kolonu — düzenlenebilir; değer girip satırdan çıkınca (kayıtta) `KPB_FIYATI = SonAlış × (1+kâr/100)`.
3. **Kolon sırası + "Görünümü Kaydet"** — native `.agr`; yeni kolonlar `AgrUygula` ile native-gibi kalıcı (INDEX/WIDTH/COLOR).
4. **Kolon rengi** — native customize + `.agr` COLOR; yeni kolonlara da uygulanır.
5. **Maliyet** kolonu *(opsiyonel, Özel Alan)* — satır toplam maliyeti = **birim son alış × MİKTAR**. Aynı stoktan
   birden fazla eklenince katlanır. Sadece "Maliyet" başlıklı Özel Alan tanımlıysa çıkar (salt görüntü, DB'ye yazmaz).
6. **Adet Maliyet** kolonu *(opsiyonel, Özel Alan)* — **birim** son alış maliyeti (miktarla çarpılmaz).
   Sadece "Adet Maliyet" (veya "Birim Maliyet") başlıklı Özel Alan tanımlıysa çıkar. Servis fişiyle aynı mantık.

### Maliyet / Adet Maliyet kolonlarını açmak için (Özel Alan)
Tanımlar → **Özel Alan Tanımları** → Modül: Fatura (satır/FaturaHr) → yeni **Sayı** tipi özel alan:
- Başlık **`Maliyet`** → satır toplam maliyeti (birim × miktar).
- Başlık **`Adet Maliyet`** (veya `Birim Maliyet`) → birim maliyet.

Script bu başlıkları otomatik bulur (`OZELALANTANIM_<BLKODU>`), kolonu salt-görüntü yapıp STOKHR son alıştan
canlı çizer; alanın kendisi boş kalır (DB'ye değer yazılmaz, çıktıda görünmez). Hiç tanımlamazsan hiçbir şey değişmez.

## Mimari (temiz, native olayları EZMEZ)
2 deklaratif hook (satışa-izin native şablonundan retarget), ikisi de `FaturaHr_Ds` üzerinde:
- `FaturaHr_Ds.AfterOpen` → kolonları ekle + `OnDrawColumnCell`=KarCiz (serbest olay) + `AgrUygula`.
- `FaturaHr_Ds.BeforePost` (zincir) → kâr% → fiyat.
`OnColExit`/`OnCalcFields` gibi native olaylara DOKUNULMAZ.

## Kurulum
1. Wolvox → Tanımlar → Script Paket İşlemleri → **İçe Aktar** → `fatura_sonalis_kar.asspack`.
2. **ÖNCE TEST ŞİRKETTE** dene.
3. (Opsiyonel) Parametre: `KAR_GIRIS_ALANI` (varsayılan `EKBILGI_4`). EKBILGI_4 doluysa başka boş satır alanına çevir.

## ⚠️ Canlı test noktaları (yeni yöntem — doğrulanmadı)
- **T1** Retarget (OnStart→AfterOpen) Wolvox tarafından kabul ediliyor mu (paket hatasız açılıyor mu)?
- **T2** `SetEventMethod(grid,'OnDrawColumnCell','KarCiz')` + GENELSCRIPT proc çağrıları çalışıyor mu (kolonlar + çizim geliyor mu)?
- **T3** BeforePost'ta `KPB_FIYATI` set edilince **toplam/KDV doğru** hesaplanıyor mu? (yanlışsa BeforeScript'e taşınır ya da tutar alanları elle set edilir.)
- **T4** `AgrUygula`: `AsGenel1.GridDizini` / `TStringList.LoadFromFile` / `FileExists` script'te var mı (kolon konumu/renk geri geliyor mu)?

Sorun olursa: hangi adım patladı + ekran mesajı → iterasyon yaparız. Üreteç: `scripts/uretec/faturakargen.py`.
