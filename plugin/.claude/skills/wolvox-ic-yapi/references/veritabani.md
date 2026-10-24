# Wolvox 9 veritabanı iç yapısı (Firebird 2.5, ODS 11.2)

Kaynak: `C:\AKINSOFT\Wolvox9\Database_FB\` demo kurulumunun şema dökümü + werp.exe içindeki SQL'ler.
Tablo/alan ayrıntısı için: `python scripts/wv.py tablo <TABLO>` / `python scripts/wv.py ara <kelime>`.

## 1. Veritabanı dosyaları [DOĞRULANDI]
| Dosya | İçerik |
|---|---|
| `Database_FB\SIRKET.FDB` | Şirketler (`SIRKET`, `SIRKET_YIL`), kullanıcı/personel ve yetkiler (`PERSONEL`, `PERSONEL_YETKI` blob), **script paketleri (`SCRIPT`)**, paket SQL'leri (`USER_DB_SQL`), zamanlı görevler (`ZAMANLI_GOREV`), şube, e-fatura firma listeleri, login log. 49 tablo. |
| `Database_FB\<ŞİRKET>\<YIL>\WOLVOX.FDB` | Çalışma yılı verisi: cari, stok, fatura, irsaliye, sipariş, kasa, banka, çek/senet, MRP, otel, servis... **422 tablo, 1 view, 74 procedure, 11 trigger, 102 generator.** Her yıl ayrı dosya (yıl sonu devri). |
| `Database_FB\DOSYA.FDB` (+ yıl klasöründe `DOSYA_2.FDB`) | Kayıtlara eklenen dosyalar (`DOSYA.FILEDATA` blob, `BAGKODU` ile bağ). |
Karakter seti: **WIN1254**. MSSQL sürümü de var (`Database_MSSQL`); paket SQL'leri FDB/MSSQL ayrı tutulur.

## 2. Adlandırma ve anahtar kuralları [DOĞRULANDI]
- **Hiç FOREIGN KEY yok** (0). İlişkiler tamamen isimlendirme + uygulama koduyla kurulur. 388/422 tabloda PK var.
- Birincil anahtar: **`BLKODU BIGINT`**. Değeri **`<TABLO>_GEN`** generator'ından gelir (`FATURA_GEN`, `FATURAHR_GEN`, `CARIHR_GEN`...).
  Script'ten: `NewKodu(Connection, 'FATURA_GEN', 1)`. (`NewKoduField(Conn, Field, 'GEN_ADI')` alana direkt atar.)
- Yabancı anahtar sütunları `BL<kısaltma>KODU` biçiminde ve **ilgili tablonun `BLKODU`**'suna bakar. Programın kendi JOIN'lerinden doğrulananlar:
  | Sütun | Hedef | | Sütun | Hedef |
  |---|---|---|---|---|
  | `BLCRKODU` | `CARI` | | `BLSTKODU` | `STOK` |
  | `BLFTKODU` | `FATURA` | | `BLIRKODU` | `IRSALIYE` |
  | `BLSPKODU` | `SIPARIS` | | `BLTKKODU` | `TEKLIF` |
  | `BLFHKODU` | satır tablosu (`FATURAHR`/`SIPARISHR`, bağlama göre) | | `BLHZMKODU` | `HIZMET` |
  | `BLBNKODU` | `BANKA_ADI` | | `BLHSKODU` | `BANKA_HESAP` |
  | `BLCSKODU` | `CEK_SENET` | | `BLGDKODU` | `MM_GIDER` |
  | `BLKAMPANYAKODU` | `KAMPANYA` | | `BLITHALATKODU` | `ITHALAT` |
  | `BLCRSRKODU` | `CARI_SERVIS` | | `BLSRKODU` | `SERVIS` |
  | `BLMAKINEKODU` | `MRP_MAKINE` | | `BLURKODU` | `MRP_EMIRLERI` |
  | `BLMASKODU` | **aynı modülün ana (master) tablosu** — örn. `SIPARIS_*` alt tabloları → `SIPARIS`, `MRP_*` → `MRP_EMIRLERI` | | | |
  Tam liste: `data/iliskiler.json` (151 gözlenen JOIN kenarı).
- Ana/satır deseni: `FATURA` ↔ `FATURAHR` (`FATURAHR.BLFTKODU`), `IRSALIYE` ↔ `IRSALIYEHR`, `SIPARIS` ↔ `SIPARISHR`, `TEKLIF` ↔ `TEKLIFHR`;
  yan tablolar `<BELGE>_KDV`, `<BELGE>_KUR`, `FATURA_SERINO`, `FATURA_IMEI`, `FATURA_DISMODUL`, `FATURA_TEVKIFAT_IADE`, `HRK_ACIKLAMA (BAG_NO)`.
- Önekler (tablo sayısı): OTEL 67, MRP 34, STOK 34, **PTMP 33 (rapor geçici tabloları, `USERID` sütunlu — kalıcı veri değil)**, SERVIS 14,
  BANKA 11, CARI 11, FATURA 10, MM (maliyet muhasebesi) 9, ADISYON 7, EFATURA 6, SIPARIS 6, TEKLIF 6...
- Denetim alanları çoğu tabloda: `KAYDEDEN`, `KAYIT_TARIHI`, `DEGISTIREN`, `DEGISTIRME_TARIHI`, `SUBE_KODU`, `OZEL_KODU`.

## 3. Belge → hareket bağlantısı: `ENTEGRASYON` [DOĞRULANDI: demo veri + kod]
Bir belge kaydedildiğinde hareket tablolarına satır yazılır; hangi belgeden geldiği **`ENTEGRASYON = '<ÖNEK>_<belge BLKODU>'`** metniyle tutulur:
| Belge | `STOKHR.ENTEGRASYON` | `CARIHR.ENTEGRASYON` |
|---|---|---|
| Fatura | `FT_<FATURA.BLKODU>` (+ satır bağı `STOKHR.BLFHKODU = FATURAHR.BLKODU`) | `FTO_<FATURA.BLKODU>` |
| İrsaliye | `IRS_<IRSALIYE.BLKODU>` | `IRS_<IRSALIYE.BLKODU>` |
| Çek/senet | — | `CEKSEN` |
Kodda görülen diğer önekler: `FTK` (kur farkı), `MRPCK`, `MRPKSGR_%d` (MRP stok girişleri), `UR_%d`, `SMFCK_%d` (sarf malzeme fişi),
`KH_%d` (banka-kasa transferi), `DVZ_%d` (döviz bürosu), `KROD_%d` (kredi ödemesi), `GIDER_%d`, `DMxxx_%d` (maliyet dağıtımı), `SCRIPT_%d` (paket SQL bağı).
ENTEGRASYON boş olan CARIHR/STOKHR satırları elle girilmiş hareketlerdir. `GM_ENTEGRASYON` = genel muhasebeye aktarıldı bayrağı.
**Kural:** script ile belge dışı hareket yazarken `ENTEGRASYON`u boş bırak ya da kendi önekini kullan; `FT_`/`FTO_`/`IRS_` öneklerini
taklit etme — fatura silme/güncelleme bu metinle eşleşen hareketleri siler (`D_FaturaU` → `DELETE FROM CARIHR/STOKHR/KASAHR`).

## 4. Hangi kod hangi tabloyu yazıyor [DOĞRULANDI: string → unit eşlemesi]
Kayıt ekleme çoğunlukla dataset `Append/Post` ile yapıldığından INSERT metni nadirdir; UPDATE/DELETE metinleri unit'e bağlanabildi.
Örnekler: `FATURA` UPDATE ← `D_FaturaU`, `K_FaturaU`, `AsEFatura_WolvoxU`, `F_EFaturaU`; DELETE ← `D_FaturaU` ·
`STOKHR` UPDATE ← `D_FaturaU`, `D_IrsaliyeU`, `D_StokU`, `K_FaturaU`... · `KASAHR` INSERT ← `D_KasaU`.
Tam liste: `data/tablo_yazanlar.json` (230 tablo). Unit adı kuralı: `K_` kart/fiş ekranı, `F_` liste/rapor ekranı, `D_` veri modülü (iş mantığı),
`A_` arama penceresi. Form sınıfı = unit adı `U` yerine `F` (`K_FaturaU` → `TK_FaturaF`).

## 5. Belge numaraları [DOĞRULANDI]
Numara sayaçları ayrı generator'lar: **`SAYAC_<ÖNEK>_<n>_GEN`** — örn. `SAYAC_SF_22_GEN` (satış faturası, `SF00007`),
`SAYAC_AF_26_GEN` (alış faturası, `AF00006`), `SAYAC_EASF_25_GEN` (e-arşiv satış, `EASF00005`), `SAYAC_CH_3_GEN` (cari hareket `CH00007`),
`SAYAC_CR_1_GEN` (cari kart), `SAYAC_ST_12_GEN` (stok kart), `SAYAC_GD_28_GEN` (`GD00004`), `SAYAC_CS_19_GEN`/`SAYAC_CSB_20_GEN` (çek-senet/bordro).
Fiş sayaç ayarları: `FATURAFISSAYAC` tablosu. UDF `NUMARA_URET` (WolvoxUDF7.dll) ve script `NumaraUret(Numara, BasSay)` numara biçimler.

## 6. Trigger'lar (11 — iş mantığının çok küçük kısmı) [DOĞRULANDI]
`CARIHRK_ONINSERT` (CARIHR), `STOKHR_ONINSERT` (STOKHR), `STOKHR_MALIYET_ONINSERT`, `STOK_FIYAT_INSERT/UPDATE/SFD_TRG`,
`STOK_FIYAT_LISTE_DT_INSERT/UPDATE/SFD_TRG`, `TRG_SA_ENT` (SATINALMA_ENTEGRASYON), `LGTR_VW_CARISIPARISTOPLAM` (view).
Kaynak kodları: `data/wolvox_sema.json` → `triggers`. **İş mantığının asıl yeri werp.exe'dir** (fatura toplamı, KDV, cari bakiye, stok çıkışı).

## 7. UDF'ler [DOĞRULANDI]
`WolvoxUDF7.dll`: `ANALIZGUNBUL`, `ENDECRYPT`, `MAXMINVAL`, `NUMARA_URET`, `SAYIYUVARLA`, `SLEEP`, `TELEFONDUZENLE`; `fbudf.ADDMINUTE`, `ib_udf.STRLEN`.
`CEK_SENET` tablosunda `MAXMINVAL` kullanan hesaplanmış alan var → UDF DLL'i olmayan istemcide `SELECT *` hata verir.

## 8. Doğrudan SQL ile değişiklik yaparken
- Önce **yedek** (gbak) ve mümkünse demo/test şirketi. Canlı FDB dosyasını kopyalayıp üzerinde çalışmak güvenli değildir (sunucu açıkken tutarsız kopya).
- `BLKODU` için generator kullan; `MAX(BLKODU)+1` kullanma.
- Hareket üretirken bakiye/maliyet alanlarını programın hesapladığını unutma; mümkünse ilgili ekranın dataset olayına script kancası koy (bkz. ekran-ozellestirme.md).
- Yeni alan gerekiyorsa önce **Özel Alan** sistemi (`OZELALANGRUP`, `OZELALANTANIM`, `ASOzelAlan` unit'i) değerlendirilmeli; tabloya sütun eklemek paket `USER_DB_SQL` ile yapılabilir.
