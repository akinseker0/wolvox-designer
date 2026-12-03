---
name: wolvox-ic-yapi
description: >
  Akınsoft Wolvox 9 ERP'nin (werp.exe) İÇ YAPISI: formlar, grid'ler, ekran
  özelleştirme, Pascal Script eklenti sistemi, veritabanı şeması ve ilişkileri.
  Kullanıcı Wolvox arayüzünü değiştirmek (buton/grid/sütun ekleme, düzen), script
  yazmak, .agr grid düzenlerini düzenlemek, tabloların/alanların/ilişkilerin yerini
  bulmak, ya da Wolvox davranışını tersine mühendislikle anlamak istediğinde kullan.
  werp.exe'nin DFM form kaynaklarından ve WOLVOX.FDB şemasından birebir çıkarıldı.
---

# Wolvox 9 İç Yapı

werp.exe (AKINSOFT Wolvox 9 ERP, Delphi/VCL) ve Firebird 2.5 veritabanının
tersine mühendislikle çıkarılmış iç yapısı. Amaç: kullanıcının Wolvox arayüzünü
ve davranışını **güvenli ve güncellemeye dayanıklı** biçimde özelleştirmesine
yardım etmek.

## Agent orkestrasyonu (tek kontrol noktası → 3 uzman)
Bu eklenti 3 uzman agent içerir (`plugin/.claude/agents/`). **Ana oturum = tek kontrol
noktası**; işi tipine göre doğru uzmana devreder. Hepsi **bu repoda** çalışır ve **aynı
remote'a** push'lar.
- **`arp-uzmani`** → `.arp` rapor tasarımı (teklif/irsaliye/fatura, gömülü görsel, band/kolon/summary, "can not read"). Motor: `scripts/arpview/`.
- **`script-uzmani`** → Pascal Script / `.asspack` (buton, olay kancası, grid, native hook, e-fatura/üretim/iskonto otomasyonu). Taban: `references/` + `data/werp-index/` + `scripts/uretec/`.
- **`harici-uzmani`** → Wolvox DB'ye doğrudan bağlanan bağımsız **salt-okunur** rapor/analiz uygulaması (pipeline kanal 4). Taban: `references/harici-rapor-uygulamasi.md`.

Optimize kullanım: ağır/tekrarlı işi **subagent**'a devret (çıktı özet döner → ana thread
kısa kalır, usage uzar); işleri **ayrı oturumlara** böl; `rea`'yı küresel kapatma, **deferred**
bırak (RE gerekince `ToolSearch` ile yükle). Her uzman `wolvox-ic-yapi` skill'ini (bu dosyayı)
yükler → repo + bilgi tabanı (md) bağı otomatik kurulur.

## Önce bunu bil (altın kurallar)
- **İş mantığı werp.exe'dedir**, veritabanında değil. Fatura toplamı, KDV, cari
  bakiye, stok çıkışı exe'de hesaplanır (DB'de sadece 11 trigger var). Bu yüzden
  "şu hesap nasıl yapılıyor" sorusu DB'den tam yanıtlanmaz.
- **Özelleştirmenin güvenli yolları**, güçten zayıfa / riskten güvene:
  1. Grid sütun düzeni → `.agr` dosyaları (düz INI, risksiz) — `references/ekran-ozellestirme.md` §3
  2. Özel Alan sistemi (`OZELALANTANIM`, tabloya kolon ekler) — `references/veritabani.md` §8
  3. Özel Rapor (`KULLANICI_OZELRAPOR`, SQL+grid olayları DB'de)
  4. Pascal Script paketleri (buton, olay kancası, yeni ekran) — `ekran-ozellestirme.md`
- **Asla önerme:** werp.exe'yi patch'lemek, `.rfd` binary form tasarımını dışarıdan
  yazmak, lisans/koruma (`SCRIPT.KORUMA`, UDF `ENDECRYPT`) atlatmak. Güncellemede bozulur.
- Veri değişikliği önce **yedek (gbak)** ve **test/demo şirket** üzerinde.

## Sorgulama aracı (önce bunu çalıştır, tüm veriyi okuma)
`scripts/wv.py` — 447 form, 935 grid, 9225 sütun, 422 tablo tek yerde:
```
python scripts/wv.py formlar <kelime>     # form ara (sınıf/başlık)
python scripts/wv.py form <FORM_SINIFI>   # formun toolbar/buton/grid/action/dataset özeti
python scripts/wv.py grid <FORM_SINIFI>   # grid'lerin sütunları + olayları
python scripts/wv.py tablo <TABLO>        # alanlar, PK/index, ilişkiler, yazan unit'ler, sorgulayan formlar
python scripts/wv.py ara <kelime>         # tablo/alan/form/buton/menü/API içinde ara
python scripts/wv.py api [kelime]         # script API fonksiyon imzaları
```
Form sınıfı adı = ekran birimi; dosya adında da bu kullanılır (örn. `TK_FaturaF`).
Kart/fiş ekranı `TK_*`, liste/rapor `TF_*`, arama penceresi `TA_*`, veri modülü `TD_*`.

## Script yazmadan ÖNCE: werp.exe string+sembol indeksi (`data/werp-index/`)
**Fatura/cari/stok vb. SQL yazarken İLK buraya bak** — Wolvox'un kendi gömülü sorgusunu bulup
**taklit etmek yerine uyarla** (doğru alan/join/where exe'nin içinden gelir). Decompile gerekmez, saf `grep`:
```
cd plugin/.claude/skills/wolvox-ic-yapi/data/werp-index
grep -i "FATURAFISSAYAC" werp_sql.tsv             # ilgili gerçek gömülü SQL fragmentleri (10.6K adet)
grep "^GENERATOR" werp_tablo_generator.tsv        # NewKodu için doğru generator adı (ör. STOKHR_GEN)
grep -iP "\tK_FaturaU\t.*Kaydet" werp_semboller.tsv # metot → VA (sonra hedefli decompile)
grep -i "stok miktarı yetersiz" werp_mesaj.tsv    # bir native uyarının yeri (VA → xref)
```
**Script'ten hangi sınıf/metot çağrılır (RemObjects kaydı, RE):** `script_kayitli_siniflar.tsv` (109 kayıtlı
sınıf) + `script_api_imzalari.txt` (590 metot/property imzası, `Add_ASRXDBGrid`/`Add_Action`/`Add_AsFiltre*` dahil).
İKİ kayıt var: script tip-kaydı (kodda `TXxx.Create`) ≠ VCL design-stream (sadece DESIGN-form'da). `TsDBDateEdit`/
`TsBitBtnAS`/`TJvComboBox`/DBGrid tip-kaydında YOK → script'ten property okunamaz; kayıtlı olan `TCustomEdit.Text`/
`TComboBox`/`TForm`/`TDataSet`+DateUtils kullan. Ayrıntı: `references/tasarimci-design-editor.md` + README.
Dosyalar: `werp_sql.tsv` (gömülü SQL), `werp_tablo_generator.tsv` (453 tablo+72 gen), `werp_semboller.tsv`
(110K metot+VA), `werp_mesaj.tsv` (Türkçe mesaj), `werp_birimler.tsv`. Hesap/yuvarlama: Wolvox `SAYIYUVARLA`
kullanır; fatura tutarları `FATURA.TOPLAM_*_KPB`/`_DVZ`. Ayrıntı: `data/werp-index/README.md`.
> **Toplu decompile YAPMA** — temel Ghidra Delphi `register` konvansiyonunu çözemiyor (~%90 fail); indeks +
> gerekirse tek fonksiyon hedefli decompile doğru yoldur.

## Referanslar (gerektiğinde oku)
- `references/ekran-ozellestirme.md` — buton ekleme, grid özelleştirme, olay kancaları,
  Pascal Script API'si, `.agr` dosya formatı, runtime designer, Özel Alan.
- `references/veritabani.md` — FDB dosyaları, BLKODU/generator/`BL*KODU` anahtar kuralları,
  ana↔satır deseni, `ENTEGRASYON` belge-hareket bağı, trigger/UDF, numara sayaçları.
- `references/native-hook-efatura-ve-koruma.md` — **ÖNEMLİ** (Akınsoft/Aselsan paketlerinden çözüldü):
  native dataset olay kancası (`EventName=BeforePost`, `SetEventMethod` DEĞİL → kaydı `Abort` ile durdur),
  e-Fatura UBL XML API (`AsUBLFATURA`: `AddSection`/`AddValue`/`AddReferences2`),
  Özel Alan + `GetParamsValue` (DB-değişmez, güncellemeye dayanıklı desen), `.asspack` şifre/lisans koruması.
- `references/tasarimci-design-editor.md` — **ÖNEMLİ** (werp.exe RE): Script Tasarımcı DESIGN editörü — DESIGN
  form (`TAsDesignerForm` + DFM pakette + `AsFormCreate` VCL streaming) runtime script'in sınıf-kaydı kısıtını
  AŞAR → grid/query/datasource/DBGrid tasarımda çalışır (runtime `TForm.Create`'te çalışmaz). Picker/ekran işinin
  doğru yolu. İzinli bileşen kategorileri + runtime-vs-design karşılaştırma tablosu + kısıtlar.
- `references/pascal-script-resmi-dokuman.md` — AKINSOFT resmî Script dokümanı (V15.01) özeti: paket
  ekleme/ayarlar/parametreler, Script Tasarım (Event Kodlama Before/After, `begin` yaz-`end;` otomatik,
  `{$CompFinder}`, `AsFormCreate`), özel kodlama (`SetEventMethod`/`ExecEvent`/`SendScriptMessage`/`GlobalStore`),
  AsGenel değişken+metod kataloğu (HTTP/JSON/Base64/Zip/DataSet/SQL/ÖzelAlan) ve **SDK** (HTTP+XML Kontrol
  Paneli: `SDK_Fatura/Cari/Stok/Irsaliye/Siparis/TeklifKaydet` + iptal/sorgu = REST entegrasyon yolu).
- `references/harici-rapor-uygulamasi.md` — **Pipeline Kanal 4:** Wolvox DB'ye DOĞRUDAN bağlanan, Wolvox'a
  dokunmayan **bağımsız salt-okunur rapor/analiz exe'si** (dashboard/hedef/KPI). ttkbootstrap GUI (litera) +
  fdb/pyodbc + config.ini otomatik-tespit + yıl-bazlı DB + FB/MSSQL uyumlu SQL + 32-bit PyInstaller. En güvenli
  kanal (DB değişmez, güncellemeye dayanıklı, korumaya takılmaz). Örnekler: VadeYaslandirma/IrsaliyeKarZarar/HedefAnaliz.
- `data/` — makine-okur: `wolvox_sema.json` (tam şema+trigger+procedure kaynakları),
  `sirket_sema.json`, `formlar.json` (tüm form bileşenleri), `script_api.json`,
  `iliskiler.json` (gözlenen JOIN kenarları), `tablo_yazanlar.json` (tabloyu yazan unit'ler),
  `katalog.json` (grid editör için form/grid/alan+başlık).
- `data/werp-index/` — **werp.exe string+sembol indeksi** (grep'lenebilir): gömülü SQL, tablo/generator adları,
  110K metot+VA, Türkçe mesajlar. **Script yazmadan önce buraya bak** (yukarıdaki bölüm). README orada.

## Script motoru özeti
RemObjects Pascal Script. Menü: **Tanımlar → Script Paket İşlemleri**. Paketler
`SIRKET.FDB.SCRIPT` tablosunda (`PRGKODU='WOO9'`). Bir form sınıfının her bileşen
olayına **Before/After** script bağlanır. `This`=form, `Application`,`Screen` hazır.
Buton: `ToolButtonAdd` / `SetEventMethod`. Grid: `GridColumnAdd`, `GriddeAlanSaklaA`,
`OnGetCellParams` ile renklendirme. SQL: `QueryCreate`, `ExecSQL`, `NewKodu(Conn,'<TABLO>_GEN',1)`.

## Paket üretme (.asspack) — hazır üreteçler, tek komut
Elle script yapıştırmadan içe-aktarılabilir paket üret. Üreteçler + codec + şablonlar
`scripts/uretec/` altında, **plugin install ile gelir ve kendi kendine yeter** (GUI/katalog gerekmez;
üreteçler yalnız birbirlerini + `wolvox_paket.py` codec'ini import eder).
```
cd scripts/uretec
python uret.py <tur>            # buton | recete | parcalama | fatura | fatura-entegre | maliyet | grid-maliyet
python <uretec>.py             # her üretecin kendi CLI'si de var (aşağıdaki liste)
```
Hepsi **varsayılan LİSANSSIZ** (boş LISANS/PCUSER → başka Wolvox'a kurulabilir), üretilen SQL **FB+MSSQL uyumlu**.
İşaretli olanlar **CANLI Wolvox 9'da doğrulandı**. Tam iş akışı + UYULACAK script kuralları: **`references/asspack-uretme.md`**.

Üreteç listesi (`scripts/uretec/`):
- **Buton / kolon:** `buttongen.py` (buton+ikon+panel), `colgen.py`, `satirfiyatgen.py`, `gridmaliyetgen.py`
  (grid'e hesaplanmış "Maliyet" kolonu, OnDrawColumnCell — "grid'e script kolonu yapılamaz" tıkanması AŞILDI ✅),
  `gridkargen.py` (.agr kar/maliyet kolon düzeni).
- **Reçete / üretim:** `recetegen.py`, `uretimtumgen.py`, `uretimyapgen.py`, `fisdrmuretimgen.py` (CANLI OK ✅).
- **Fatura:** `faturagen.py`, `teslimfaturagen.py`, `tekkalemfisgen.py`, `tekkalembutongen.py`,
  `tekkalemmodugen.py` (İptal butonu = tek-kalem modu anahtarı, CANLI OK ✅).
- **Maliyet:** `maliyetgen.py` (alt panel+label+buton).
- **Native hook paketleri:** `satisizinnativegen.py` (dataset `BeforePost` ile satışı Abort, CANLI OK ✅),
  `alisfiyat0gen.py` (alış faturasında 0-fiyat satırlara son-alış fiyatını SQL'den yazar, ekransız, CANLI OK ✅).
- **Codec:** `wolvox_paket.py` (`.asspack` encode/decode, `bf_decrypt`, KORUMA=0/1/2) + `mc_P.bin`/`mc_S.bin` + şablon `.asspack`'ler.

## Notlar — proje bilgi defteri (`references/notlar/`)
Oturumlarda biriken **sanitize edilmiş** bilgi (kırma yöntemi, teknikler, pipeline, RE bulguları) — plugin install
ile gelir, yeni makinede hiçbir şey yeniden keşfedilmez. İndeks: `references/notlar/README.md`. Öne çıkanlar:
- `asspack-koruma-cozuldu.md` — `.asspack`/DB-blob KORUMA=0/1/2 offline çözme zinciri (dış `{64CEF671}` GUID +
  base64 + iç anahtar; KORUMA=1 iç anahtar = çıplak lisans no). sysas.ask = `TJvVigenereCipher`.
- `ismail-baran-scriptleri-cozuldu.md` — DESIGN form + `AsFormCreate` + panel `Parent`'lama (modal-in-event
  sorununu aşan gerçek picker yolu), cross-year `TAsAdConnection`, lisans/süre kilidi reçetesi.
- `script-motoru-kayitli-siniflar.md`, `ozellestirme-pipeline.md`, `rea-ghidra-kurulum.md`, `mssql-uyumu.md` vb.
> Not: sırlar `<LISANS_NO>`/`<LKEY>`/`<ASCMPID>`/`<MUSTERI>` placeholder'landı; algoritma GUID'leri sabit (sır değil).

## Çözülmüş / teslim paketler (`paketler/`)
- `paketler/cozulmus-paketler/` — decompile edilmiş örnek paketler (`.decoded.pas`): `aselsan-efatura/`
  (native hook + e-Fatura UBL deseni), `indirilen-ornekler/`, `ismail-baran/` (KORUMA=1 çözüldü → `.pas` + lisanssız
  `.asspack` + `tools/` çözme araçları + README).
- `paketler/scriptler/` — teslim edilebilir hazır paketler (ör. `satisa-izin-verme/`: `.pas` + `.asspack` + README).

## Araçlar / deliverable
- **Decompile hızlı yol:** `scripts/ghidra/` (ForceDecompile.java + enrich.py). Adresler güncel `werp.map`'ten;
  **VA = map colon-sonrası değer DOĞRUDAN** (0x önekli; `+0x401000` EKLEME — eski not yanlıştı). Metot adı→VA için
  önce `data/werp-index/werp_semboller.tsv`'de grep. Kurulum + komut: `references/notlar/rea-ghidra-kurulum.md`.
- **Wolvox Grid Düzenleyici (GUI):** ayrı WYSIWYG program (grid sütun sıra/genişlik/renk → `.agr`). **Plugin'e
  dahil DEĞİL** (repo kökü `WolvoxGridEditor/`, sadece git clone ile gelir); günlük işte kullanılmıyor, üreteçler
  bu GUI olmadan çalışır.

## Doğrulama notu
Bulgular werp.exe'nin gömülü DFM form kaynaklarından, `.map` sembol dosyasından ve
demo WOLVOX.FDB şemasından **birebir** okundu. Script motorunun içsel davranışına
dair bazı noktalar `references/ekran-ozellestirme.md` §7'de "doğrulanacak" olarak işaretli;
kesin konuşmadan önce gerçek Wolvox'ta kontrol ettir.
