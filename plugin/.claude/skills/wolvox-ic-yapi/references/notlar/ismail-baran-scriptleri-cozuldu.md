---
name: ismail-baran-scriptleri-cozuldu
description: "ismail Baran'ın 2 KORUMA=1 paketi OFFLINE çözüldü (2026-11-17) — Pascal kaynağı + kullandığı teknikler (DESIGN form/AsFormCreate, ayrı yıl DB bağlantısı, native olay kancaları)"
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-17T11:04:41.050Z
---

**ÇÖZÜLDÜ 2026-11-17.** Müşterinin SIRKET.FDB'sindeki 2 KORUMA=1 paketi offline açıldı (kırma yöntemi:
[[asspack-koruma-cozuldu]] GÜNCELLEME 5 — dış GUID `{64CEF671-...}` + base64 + iç anahtar = çıplak lisans no).
Çözülmüş Pascal kaynağı + yeniden paketlenmiş KORUMA=0 lisanssız .asspack'ler **scratchpad'de** (gizli müşteri
verisi içerir → PRIVATE repoya KONMADI): `ismail_FaturaUrunSonAlis.pas/_KORUMA0.asspack`, `ismail_Fatura.pas/_KORUMA0.asspack`.
Üretici araçlar: scratchpad `final_all.py` (çöz→.pas), `build_ismail_asspack.py` (KORUMA=0 yeniden paketle).

## Paket 1: FaturaUrunSonAlis (form TK_FaturaSonFiyatF = Ctrl+A "son fiyat" ekranı)
Native "son alış/satış fiyatları" ekranına **GEÇMİŞ YILLARIN** fiyatlarını ekler.
- **DESIGN form `GECMISYILF` (TAsDesignerForm)** — Script Tasarımcı'da çizilmiş, pakette DFM olarak saklı;
  `GECMISYILF := AsFormCreate('GECMISYILF')` ile oluşturulur. İçinde 2 TASRXDBGrid (satış+alış), TAsAdQuery'ler, TDataSource'lar.
- Panelleri **native forma GÖMER** (modal DEĞİL): `PanelGecmisAnaS.Parent := TabSatis; ...Align:=AlBottom`. Formu resize eder.
- **AYRI DB BAĞLANTISI `ResmiWolvox_DB: TAsAdConnection`** → geçmiş yıl/resmi şirket .fdb'sine bağlanıp tarihsel fiyat çeker.
  SQL = FATURA+IRSALIYE+TEKLIF UNION (FATURA_DURUMU IN(1,3) satış / IN(5,7) alış), `FIRST 20 ... ORDER BY TARIHI DESC`.
- Olay kancaları: grid `OnDrawColumnCell`, `OnLoaded` (açılışta paneli enjekte), buton `sBitBtnASEskiGetir.Click` ile yenile.
- Grid düzeni script'ten: `DBGridIslem2.Load(AsGenel1.GridDizini + self.ashelper.classname +'_'+ grid.name +'.agr')`.

## Paket 2: Fatura (formlar TK_CariHrkF + TK_FaturaF)
- `CariHr_Ds.OnCalcFields`: `FaturaAcBTN.Visible := (CariHr_Ds.ISLEM_TURU = 101)` (virman hareketinde fatura-aç butonu).
- `Fatura_Ds.BeforePost`: özel alan `SCRCARBLKOD` boşsa `OZEL_KODU:=CARIKODU`; doluysa `OZEL_KODU:='Virman_Fatura'`
  + `CARIHRK_ISLE:=0` (virman faturası cari hareketi İŞLEMESİN). `Self.FormDurumKodu`, `AktifCalismaYili` guard'lı.
- DBCheckIPTAL.OnClick, OnStart (Before/After), AfterPost, AfterEdit kancaları + kendi DESIGN formu (blok 7).

## İSMAİL'İN BİZDEN FARKLI/İLERİ YAPTIKLARI (öğrenildi)
1. **DESIGN form + AsFormCreate:** UI'ı RUNTIME'da TForm.Create ile kurmuyor (bizim takıldığımız modal/kontrol-AV sorunu);
   Script Tasarımcı'nın **DESIGN editöründe formu çiziyor** (grid/query/datasource dahil), pakette DFM saklanıyor,
   `AsFormCreate('AD')` ile açıyor. Modal yerine **panellerini native forma Parent'lıyor** → modal-in-event sorunu hiç yok.
   (Bizim picker başarısızlığının gerçek çözümü BU: runtime TForm değil, tasarımcı DESIGN formu.)
2. **Ayrı TAsAdConnection** ile başka yıl/şirket veritabanına bağlanıp veri çekmek (cross-year). Biz hep Wolvox_DB kullandık.
3. Native dataset+kontrol olaylarını tasarımcıdan Before/After bağlamak (SetEventMethod değil) — Aselsan deseniyle aynı, doğrulandı.
4. Özel Alan adını parametreden okuyup (SCRCARBLKOD) iş kuralı — DB-değişmez desen.
5. `AktifCalismaYili`, `Self.FormDurumKodu`, `self.ashelper.classname`, `AsGenel1.GridDizini` gibi bağlam API'leri.

## İSMAİL'İN LİSANS/SÜRE KİLİDİ (kendi paketlerimizde kullanmak için — reçete)
Scriptin GENELSCRIPT'ine 2 prosedür koyup her handler başında `LisansKontrolEt; LisansNoKontrol;` çağırıyor:
- **Lisans-no kilidi:** `if AsGenel1.AsLisansNo <> '<LISANS_NO>' then begin MessageBox('...sadece X Lisans Numarasına
  Kayıtlıdır','Üzgünüz :(',MB_ICONHAND); Abort; end;` → **anahtar API `AsGenel1.AsLisansNo`** = çalışan kurulumun lisans no (string).
- **Süre/deneme kilidi (zaman bombası):** `if (StrToDateTime('30.12.2050 10:36:00') < Now) then begin
  ShowMessage('Deneme Süreniz Sona Ermiştir...'); Abort; end;`
Kaldırma (biz yaptık): çağrıları (`LisansKontrolEt;`/`LisansNoKontrol;`) AYNI UZUNLUKTA boşlukla değiştir →
TPF0 uzunluğu bozulmaz, prosedür gövdelerine dokunmadan kilit pasifleşir (`tools/patch_and_build.py`).
Tam reçete + kod: repo `cozulmus-paketler/ismail-baran/README.md`.

## GRID dersleri (ismail, bizim runtime yöntemimizden BAĞIMSIZ)
İsmail native grid'e (DBGridHR) kolon EKLEMEZ; DESIGN form'da KENDİ TASRXDBGrid'ini kurar.
- Grid+kolonlar tasarımda (`object DBGridIslem2: TASRXDBGrid`, `Columns=<FieldName/width/Font.Color>`), GridColumnAdd YOK.
- **Kolon/hücre rengi = STATİK DFM property** (`Font.Color=clRed`, `Color=clYellow`, `Title.Font.Color`) → OnDrawColumnCell
  script'i YOK (biz hep script+ezme-riski yapıyorduk; ismail tasarımda veriyor, kendi grid'i → ezme yok).
- **Düzen `.agr` Load (OnLoaded):** `DBGridIslem2.Load(AsGenel1.GridDizini+self.ashelper.classname+'_'+DBGridIslem.name+'.agr')`;
  kolonlar DFM'de sabit → MD5-timing sorunu YOK (gridkargen'in derdi doğmaz). `AsGenel1.GridDizini`=.agr klasörü.
- TASRXDBGrid built-in `SelectColumnsDialog` (kolon göster/gizle). Native DBGridHR'ye kolon → hâlâ bizim runtime yolu.
- Tam karşılaştırma + tablo: `references/tasarimci-design-editor.md` (Grid bölümü).

## ÖZEL ALAN bağımlılığı → paket TAŞINMAZ (Fatura paketi dersi, 2026-11-17)
Fatura (satış faturası) paketi içe aktarılınca **"Field 'OZELALANTANIM_30' not found"** veriyor. Sebep: ismail
GENELSCRIPT'te müşterisinin 7 özel alanını **const** olarak gömmüş ve `Fatura_Ds.FieldByName(...)` ile çağırıyor:
```
const SCRBRCCRVAR='OZELALANTANIM_24'; SCRCARBLKOD='OZELALANTANIM_25'; SCRCARKOD='OZELALANTANIM_26';
      SCRCARADSOYAD='OZELALANTANIM_27'; SCRCARTUNVN='OZELALANTANIM_28'; SCRCRVRGN='OZELALANTANIM_29';
      SCRCRDURUM='OZELALANTANIM_30';   // cari: blkod/kod/adsoyad/ünvan/vergi no/durum
```
- `GetParamsValue`=0 → bunlar **parametre DEĞİL**, Parametreler ekranından değişmez. Başka kurulumda o özel alanlar
  tanımlı değilse `FieldByName` exception atar → paket hiç açılmaz. (35× FieldByName, 0 FindField.)
- **FaturaUrunSonAlis paketinde özel alan YOK** (ozelalan=YOK) → taşınabilir, sorunsuz açılır.
- **DERS (bizim paketler için):** özel alan adlarını **const GÖMME**. Ya **parametre** yap (`GetParamsValue`, her kurulum
  kendi numarasını girer) ya da **`FindField`+nil-guard** kullan (`FieldByName` yoksa patlar; `FindField` nil döner → atla).
- Düzeltme (gerekirse): `FieldByName(SCR..)` → `FindField(SCR..)` + `if f<>nil then ...`, sonra rebuild (KORUMA=0 lisanssız).

**Uygulama:** Kendi picker/ekran işlerimizde runtime TForm yerine **DESIGN form + AsFormCreate + Parent'lama** kullan
(bkz [[script-motoru-kayitli-siniflar]] — modal-in-BeforePost çalışmıyordu; DESIGN formu bu kısıtı aşar).
Bkz [[ozellestirme-pipeline]] (adım 1 = ismail scriptleri → ARTIK ÇÖZÜLDÜ), [[asspack-koruma-cozuldu]].
