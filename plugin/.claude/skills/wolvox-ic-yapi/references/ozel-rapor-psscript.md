# Özel Rapor'da script — üç rapor türü ve doğru kurulum

2026-12-15'te werp.exe statik incelemesiyle baştan yazıldı. Önceki sürümdeki "Parametreler sekmesi",
"PSSCRIPT=1 seç", elle `:OZPRM_n` yazma, "kayıtlı olmayan Ts* tipleri" ve "tek var bloğu" bilgileri YANLIŞTI.
İşaretler: **[STATİK]** ikili koddan okundu, **[CANLI]** Wolvox'ta çalıştığı görüldü, **[BEKLİYOR]** henüz denenmedi.
Tablodaki Script Filtre yolu artık canlı görüldü: örnek rapor açıldı (bkz. §4).

## 1. Tür seçimi
"Özel Rapor Ayarları → Yeni Rapor Ekle" önce **Rapor Türü** sorar (`TAsSqlFiltreForm.RaporEkle`) [STATİK]:

| Seçenek | Açılan ekran | Kayıt yeri | Script |
|---|---|---|---|
| **SQL Query** | `TF_SqlRaporFormF`, hazır grid | `KULLANICI_OZELRAPOR` | yalnız üç küçük olay gövdesi, veritabanına yazamaz |
| **Script Filtre** | `TF_SqlRaporFormPSF`, boş Filtreleme + Sonuç Listesi | `SCRIPT` (paket) | tam motor + `Add_*` |
| **Saf Script** | kendi penceresi yok, formu script kurar | `SCRIPT` (paket) | tam motor |

Butonlu / veri güncelleyen rapor = **Script Filtre**. Salt liste = SQL Query.

## 2. SQL Query (klasik) raporu [STATİK; sözdizimi editörün gömülü yardımından]
Editör sekmeleri: **SQL Kodu | Script (Sanal Alan, Renklendirme, Çift Tıklama) | Yetkilendirme**.

- Parametre: `AND F.TARIHI >= PRM(Başlangıç Tarihi,Date)`. Tipler: String, Integer, Float, Date, DateTime.
  `:OZPRM_n` motorun iç gösterimidir, yazılmaz.
- Filtre: `WHERE 1=1 [STOK.STOK_ADI]`.
- SQL metninde `insert into`, `delete from`, `update ` geçerse reddedilir.
- Script kutularına **yalnız gövde** yazılır: `begin ... end;`. Motor üstüne bir satır başlık ekler:
  - Çift Tıklama: `procedure GridDblClick(SelectedField: TField; DataSet: TDataSet);`
  - Sanal Alan: `procedure CalcFields(DataSet: TDataSet);`
  - Renklendirme: `procedure GetCellParams(Sender: TObject; Field: TField; AFont: TFont; var Background: TColor; Highlight: Boolean);`
- Kutuya tam program yapıştırılırsa "BEGIN bekleniyor" hatası alınır ve satır numarası 1 fazladır
  (27:26 TsTabSheet, 38:1 ve 41:1 begin hatalarının sebebi buydu).
- Bu bağlamda `ExecSQL`, `MesajYESNO`, `QueryCreate`, `Wolvox_DB` ve Ts* sınıfları izlenen kayıt zincirinde yok.
  Var olanlar: standart PascalScript + `OpenForm('YStokTanimlari1', id)`, `OpenForm('YCariTanimlari1', id)`,
  `OpenOldInvoice/Dispatch/Offer/Order(id, '', tip)`, `OpenOldClientTrs(id)`.

## 3. Script Filtre raporu [STATİK]
Kayıt, `SCRIPT` tablosunda sıradan bir pakettir (`AScrQueryU.YeniPaketScriptEkle`):

```
ScriptType   = stCustomReport
CompBaseName = 'TF_SqlRaporFormPSF'      (Saf Script için 'TSafScript')
Description  = <raporun listede görünen adı>
State        = True
```

`AddSqlRaporScript` her pakette bu kayıtları bulup menüye ekler. Sonuç: **özel rapor `.asspack` olarak taşınır**,
müşteride elle yapıştırma gerekmez. stCustomReport paketinin listede çıktığı ve rapor penceresini açtığı
2026-11-24'te görüldü [CANLI]; o denemede `CompBaseName` yanlıştı ve script çalışmamıştı.

Çalışma sırası: `FormCreate` → `TAsScript.Execute`. Başlangıç kodu `CompName='Script'`, `EventName='OnStart'`,
**`BeforeScript`**. Gövdenin sonuna motor `End;` ekler, kapanış `end` yazılmaz. Yordamlar `GENELSCRIPT`'e konur.

Formdaki bileşenler script'te adlarıyla hazırdır:
`TabSheetFiltreleme` (iç genişlik ~245 px), `TabSheetSonucListesi`, `PageControlFiltre`, `PageControlSonuc`,
`FiltreleA` [F2], `TemizleA` [F3], `Yazdir` [F4], `Kapat`, `ToolBar1`, `ASFormHeader1`, `StatusBar`, `Self`.

- Filtrele düğmesi: `SetEventMethod(FiltreleA, 'OnExecute', 'FiltreleClick');`
- Grid: `g := Add_ASRXDBGrid(ds, TabSheetSonucListesi, ['ALAN'], ['Başlık'], [100]);`
  Sorguyu da kuran biçim: `q := Add_QueryAndASRXDBGrid(baglanti, parent, alanlar, basliklar, genislikler)`.
- Yazdır'a bağlama: `AsRaporQueryLoad('AD', q, g);`
- Diğerleri: `Add_Page`, `Add_Result_Page`, `Add_ToolButton`, `Add_Action`, `Add_Row_Panel`, `Add_AsFiltre*`
  (tam imzalar: `data/werp-index/script_api_imzalari.txt`).

**Sınıf kaydı:** pakette `CLASSLIST` yoksa veya boşsa motor bütün sınıfları kaydeder (`SIClassRegisterAll`).
Yani tam motorda TsTabSheet, TASRXDBGrid, TAsAdQuery, TDataSource `var` ile kullanılabilir.

**Motorun gerçek imzaları** (varsayılan argüman yok, hepsi yazılır):
`MesajBilgi(msg, nil)`, `MesajYESNO(msg, 0, 0)` (6 = Evet), `SQLCalistir1(db, sql, varsayilan)`,
`ExecSQL(db, sql)`, `QueryCreate(db, sql): TDataSet`, `SetEventMethod(nesne, 'Olay', 'Yordam')`.

## 4. Örnek ve canlı durum
`scripts/uretec/doviz_fiyat_ozelraporgen.py` → `doviz_fiyat_ozelrapor.asspack`

- 2026-12-15: ilk sürüm içe aktarıldı, rapor Wolvox'ta **açıldı** [CANLI, kullanıcı bildirimi].
- 2026-12-17: kurallar değişti (SURUMU 2). SQL, Firebird test kopyasında örnek veriyle sınandı. Bu sürüm Wolvox'ta
  **[BEKLİYOR]**: açılış, dolu liste, sıralama, "Seç", "Seçilenleri Güncelle", Yazdır. MSSQL'de yalnız söz dizimi denetlendi.
- Aynı raporun Stok Kartları düğmesiyle açılan hali: `doviz_fiyat_rapor_gridgen.py`. Kodu buradan alır; kural değişince
  ikisini de üret (bkz. `ozel-rapor-grid-yollari.md` §B).

Kurallar:
- Son N günde (varsayılan 180) satılan her aktif stok tek satırdır. TL satış, satış günü kuruyla ana dövize çevrilir:
  önce `FATURA_KUR`, yoksa `DOVIZ_HAREKET`'te o güne kadarki son kur. Kur yoksa Açıklama'da yazar.
- Yeni döviz = en yüksek satış, yalnız karttakinden büyükse. Yeni TL = yeni döviz x `DOVIZ.SATIS_FIYATI`; hiç düşürülmez.
- Döviz ve TL satırı tek UPDATE ile yazılır. Siteye göndermeyi Web Entegrasyon yapar.

Öğrenilenler:
- Döviz kodu her tabloda simgedir (`$`): `DOVIZ_HAREKET.DOVIZ_BIRIMI = DOVIZ.DOVIZ_SIMGESI` [STATİK + demo DB].
- `KDV_DURUMU` 1 = Dahil, 0/NULL = Hariç. Hesabı satırın (`FATURAHR`) değeri belirler; dahilse
  `KPB_KDV_HARICFY = KPB_FIYATI / (1 + KDV/100)` (`DmGenelU.GenelFaturaHareketIslemleri`) [STATİK].
- `STOK_FIYAT`'ta KDV işareti yoktur. Kart fiyatının esası `AYAR.SF_KDV_DURUMU` **varsayıldı**.
- `KPB_FIYATI` temel birim fiyatıdır; seçilen birimin fiyatı `KPB_FIYATI_2`'dir [STATİK].
- Firebird 2.5: `MIN(BLKODU)` bütün birincil anahtarı gezebilir, `MIN(BLKODU + 0)` yaz. Satır başına kur araması yerine
  gün + döviz tablosu kur (INNER JOIN -> MERGE). `BIGINT / 10000.0` ondalığı keser, önce `DOUBLE PRECISION`'a çevir.
- Paket güncelleme: içe aktarma `PAKET_KODU`'nu arar, `SURUMU`'nu karşılaştırır, "Evet" denince eskisini silip yenisini yazar
  (`TF_ScriptF.PaketYukle`) [STATİK]. Bu yüzden kod sabit kalmalı, her teslimde `SURUMU` artmalı.

### Saf Script örneği: İskonto Girişi
`iskonto_giris_safscript.pas` (kaynak) → `iskonto_giris_ozelraporgen.py` → `iskonto_giris_ozelrapor.asspack`

- Ekranını kendi kuran hazır bir `.pas`, kodu değişmeden paketlenir: `var` ve yordamlar `GENELSCRIPT`'e aynen gider,
  ana `begin..end.` bloğu `procedure IskontoGirisAc` olur, `OnStart` yalnız onu çağırır. `CompBaseName = 'TSafScript'`.
- Dayanak [STATİK]: `ScriptRaporOpen` tür 2'de `TSafScript.Create` → `TAsScript.Execute` çağırır. Script Filtre de aynı
  `Execute`'u kullanır; ikisinde de `CompBaseName`, sınıfın kendi adıdır.
- Aynı kod elle yapıştırılmış haliyle 2026-11-25'te çalıştı [CANLI]. Paket hali 2026-12-16'da müşteride açıldı [CANLI,
  kullanıcı bildirimi]; iki liste de boştu. Ekle/Sil ve yetki uyarısı paket halinde **[BEKLİYOR]**.
- Bilinen eksik: Ekle, aynı cari grubundaki eski tanımı `CARI_BLKODU`, il ve alt gruba bakmadan kullanır; aynı ürün grubunun
  satırını silip yalnız `ISKONTO_1` ile yazar. `iskonto_kisit_enforce` de `CARI_BLKODU` ve `BLSTKODU`'ya bakmaz.
- `iskonto_kisit_ozelrapor.asspack` kullanılmaz: `CompBaseName` yanlış (rapor adı yazılmış), form açmıyor.

## 5. Nasıl yapıldı
1. **Ekranın gerçeği okundu.** werp.exe içindeki form kaynağından (DFM) editörün sekmeleri ve `TF_SqlRaporFormPSF`
   bileşen ağacı çıkarıldı. Ekranda "Parametreler" sekmesi ve PSSCRIPT seçeneği olmadığı böyle görüldü.
2. **Hatanın sebebi bulundu.** Klasik Script kutusunun metni bir yordam başlığıyla sarılıyor. Tam program
   yapıştırılınca iç `procedure` satırı, 1 satır kaymış numarayla "begin bekleniyor" hatası veriyor.
3. **Rapor türleri izlendi.** `RaporEkle` → `PSTypeToClass` → `YeniPaketScriptEkle` zinciri, script'li raporun bir
   paket kaydı olduğunu ve hangi alanların yazıldığını gösterdi. `AddSqlRaporScript` aynı kaydı menüye ekliyor.
4. **Paket elle üretildi.** Aynı kayıt TPF0 olarak yazıldı ve lisanssız `.asspack`'e sarıldı.
5. **Üretmeden önce denetlendi.** Kullanılan komutlar canlıda çalışmış paketlerle ve kayıtlı imza listesiyle
   karşılaştırıldı. SQL, Firebird demo veritabanında salt-okunur çalıştırıldı; hesap SQLite'ta örnek veriyle sınandı.

Delphi kodu Ghidra'da temiz açılmadığı için decompile yerine makine kodundaki `call` hedefleri okundu: hedef adresler
`werp.map` sembolleriyle, sabitler metin tablosuyla eşlendi (capstone). Adres hesabı: dosya konumu = map adresi + 0x400,
VA = map adresi + 0x401000. Bu değerler incelenen werp.exe sürümü içindir.

## 6. Yeni bir özel rapor üretme reçetesi
1. `doviz_fiyat_ozelraporgen.py` dosyasını kopyala. Paket sarma kısmı (`build_tpf0`, `build`) aynı kalır;
   TPF0 yardımcıları `doviz_fiyat_rapor_gridgen.py`'den gelir.
2. `RAPOR_ADI` ve `paket_adi` değerlerini değiştir.
3. `EkranKur` içinde filtre kutularını `TabSheetFiltreleme` üstüne koy; `FiltreleA` ve `TemizleA`'yı bağla.
4. `BuildSql` içinde SQL'i kur. FB+MSSQL uyumlu olsun, tarih `CAST('yyyy-mm-dd' AS DATE)`.
5. `Listele` içinde ilk seferde `QueryCreate` + `TDataSource` + `Add_ASRXDBGrid`; sonrakilerde
   `Active := False`, `Sql.Text := ...`, `Active := True`.
6. Veri yazılacaksa yalnız buton arkasında, `MesajYESNO(msg, 0, 0) = 6` onayından sonra `ExecSQL`.
7. Yordamı kullanılmadan önce tanımla. `OnStart` gövdesine kapanış `end` yazma.
8. Kur: Tanımlar → Script Paket İşlemleri → İçe Aktar, Wolvox'u yeniden aç, Özel Raporlar'dan çalıştır.
