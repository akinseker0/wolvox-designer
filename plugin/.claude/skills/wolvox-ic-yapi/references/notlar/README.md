# notlar/ — proje bilgi defteri (hafiza aynasi)

Bu klasor, Claude'un makine-yerel hafizasinin (`~/.claude/.../memory/`) **sanitize edilmis**
kopyasidir. Amac: yeni bir PC'ye `git clone` yapildiginda tum *bilgi* (kirma yontemi,
teknikler, pipeline, RE bulgulari) da gelsin, hicbir seyi yeniden kesfetmeyelim.

> **Sanitize:** musteri lisans no'lari, LKEY, ascmpid donanim kimligi, musteri paket kodu ve
> musteri adi `<LISANS_NO>`, `<LKEY>`, `<ASCMPID>`, `<KORUMA_KODU>`, `<MUSTERI>`, `<YETKILI>`
> placeholder'lariyla degistirildi. Algoritma GUID'leri (`{AE4BA909-...}`, `{64CEF671-...}`)
> werp.exe'de HER kuruluma sabit oldugu icin sir degil, oldugu gibi birakildi (kirma yonteminin parcasi).

> Not: bu notlar zaman-damgali gozlemlerdir; her dosyada sonraki GUNCELLEME'ler oncekileri gunceller.
> Kod davranisini fact olarak one surmeden once guncel kodla dogrula.

## Indeks
- [wolvox designer automation](wolvox-designer-automation.md) — .asspack üreteçleri: servis→reçete/parçalama/fatura/maliyet; grid hesaplanmış kolon ÇÖZÜLDÜ (OnDrawColumnCell); butona ikon + panel stilleme
- [asspack lisanssız varsayılan](asspack-lisanssiz-varsayilan.md) — kullanıcı: ürettiğim her .asspack lisanssız (boş LISANS/PCUSER) olsun
- [script motoru tuzakları](wolvox-script-engine-gotchas.md) — int/int TAM SAYI bölmesi (50/100=0, /100.0 kullan); grid elle kar-giriş reçetesi (EKBILGI_4 + OnColExit); düzenlenebilir kolon en sonda olmalı
- [script motoru kayıtlı sınıflar](script-motoru-kayitli-siniflar.md) — RE: paket script'te KAYITLI UI = TForm/TButton/TLabel/TListBox/TPanel/TEdit (TDBGrid/TDataSource/Screen/mrYes KAYITLI DEĞİL → derleme hatası). Liste için TListBox deseni. Native ekran (SonFiyat/CariBul/Alt+F6) script'ten AÇILAMAZ (iç global+vtable+grid-odak önkoşulu)
- [servis grid pipeline](wolvox-servis-grid-pipeline.md) — açık işler: kar kolonu fiyat yanına (decompile bloklu), maliyet toplamı buglı, kar-0 (düşük öncelik)
- [faturalandır native hook](wolvox-faturalandir-native-hook.md) — ÇÖZÜLDÜ (commit 10cb7d2, tekkalemmodugen.py): İptal butonu = TEK KALEM modu anahtarı; tek pakette 2 hook (İptal.OnClick toggle + Hr_Q.AfterOpen gated indirge) + global bayrak + buton caption (modal YOK). Kök neden eski başarısızlıklarda AFTER-format hatasıymış
- [grid görünüm .agr/md5](grid-gorunum-agr-md5.md) — werp decompile: "görünümü kaydet"=ASRXDBGrid.Save, düzen .agr'ye kolon-MD5'iyle anahtarlı; script kolonları MD5 zamanlaması yüzünden geri yüklenmez → çözüm gridkargen AgrKonumUygula (.agr'yi okuyup INDEX uygula)
- [mssql uyumu](mssql-uyumu.md) — KRİTİK: müşteri MSSQL (biz FB MERT'te test ediyoruz); üretilen SQL FB+MSSQL uyumlu olmalı. Denetim yapıldı: tek FB kaçağı CONTAINING→LIKE (fisdrmuretimgen); kaçınılacaklar listesi burada
- [özelleştirme pipeline](ozellestirme-pipeline.md) — AMAÇ: Wolvox özelleştirmeyi engelsiz + DB yapısı değişmeden + güncellemeye dayanıklı yap; 3 adım: (1) ismail Baran scriptleri (2) Akınsoft/Aselsan asspackleri (3) REST API. Dosyalar kullanıcıdan gelecek
- [aselsan e-fatura çözüldü](aselsan-efatura-cozuldu.md) — pipeline adım 2: NATIVE dataset hook (EventName=BeforePost, SetEventMethod DEĞİL → "satışı durdur"un doğru yolu) + AsUBLFATURA e-fatura XML API (AddSection/AddValue/AddReferences2) + Özel Alan/GetParamsValue deseni (DB-değişmez, güncellemeye dayanıklı). Decode: cozulmus-paketler/aselsan-efatura/
- [asspack koruma çözüldü](asspack-koruma-cozuldu.md) — KORUMA=0/2/**1 HEPSİ offline çözülür**. ✅ GÜNCELLEME 5 (2026-11-17): KORUMA=1 DB blob = dış GUID `{64CEF671}` + base64 + iç anahtar=ÇIPLAK LİSANS NO → zlib → TPF0. Kalıcı araç: `scripts/uretec/sirket_script_cozucu.py`. sysas.ask=TJvVigenere (çözüldü)
- [sirket script canlı çıkarma](sirket-script-canli-cikarma.md) — müşteri MEVCUT scriptlerini canlı/offline çıkar: MSSQL'de `WOLVOX9_SIRKET.dbo.SCRIPT`, DB blob **ÇİFT-Blowfish**, TPF0 **0x14 UTF8** (GENELSCRIPT), KORUMA=1 anahtarı=sysas.ask Vigenère. Araç `sirket_script_cozucu.py`; örnek `cozulmus-paketler/basari-bobinaj/`
- [ismail baran scriptleri çözüldü](ismail-baran-scriptleri-cozuldu.md) — ✅ 2 paket açıldı (2026-11-17): FaturaUrunSonAlis (TK_FaturaSonFiyatF, DESIGN form GECMISYILF + ayrı yıl DB bağlantısı) + Fatura (virman OZEL_KODU/CARIHRK_ISLE). ÖĞRENİLEN: runtime TForm yerine DESIGN form+AsFormCreate+Parent'lama (modal sorununu aşar)
- [hook generator planı](hook-generator-plani.md) — ERTELENDİ (kullanıcı): genel hook üreteci (form+bileşen+olay+before/after+kod → lisanssız .asspack). TPF0 düzeni çözüldü; CLASSLIST + sıfırdan N-kayıt analizi eksik. Çözemediğimiz işte işe yararsa HATIRLAT
- [CRM / satış analizi sorguları](crm-satis-analiz-sorgulari.md) — SALT-OKUNUR satış analizi şeması: çekirdek join (FATURAHR.BLFTKODU→FATURA.BLKODU, +STOK +CARI; native TF_CrmCariStokF.Arama_Q deseni); süzgeç `F.SILINDI=0 AND COALESCE(FATURA_TIPI,1)=1` (1=satış,2=alış); alan haritası (ciro=KPB_TOPLAM_TUTAR, miktar=MIKTARI, PAZ_PERSONEL satır-bazlı, bölge=FATURA.ILI/ILCESI, kampanya=BLKAMPANYAKODU); maliyet: native FATKARZARAR_MALIYET FB-nesnesi (MSSQL'de garanti yok)→taşınabilir ort. alış maliyeti (FATURA_TIPI=2), alış yoksa "—"
- [Wolvox'a otomatik bağlanma](wolvox-otomatik-baglanti.md) — harici exe'yi müşteriye atınca IP SORMADAN bağlan: Wolvox'un kendi `SettingSR_<host>.ini`'sini oku (SERVERNAME/varsayılan şirket/yıl), önce UZAK (VPN) sonra YEREL dene; Firebird portu **3050** (ini'deki 3055=Kontrol Paneli, fdb'yi -923 reddeder); çok şirkette `VARSAYILAN_SIRKET_BLKODU` ile sessiz seçim; VPN alt-ağ taraması sunucuyu görmez→direkt IP; ekranda VPN uyarıları; configparser `interpolation=None` (%'li değer)
- [REA/Ghidra kurulum](rea-ghidra-kurulum.md) — ÇÖZÜLDÜ: Ghidra 12.1.4 + JDK 21 ZATEN kuruluydu, eksik JAVA_HOME'du; launch.properties JAVA_HOME_OVERRIDE + setx JAVA_HOME/GHIDRA_INSTALL_DIR + app restart → CANLI OK (borlndmm.dll 238 proc). werp.exe hızlı yol: -noanalysis + ForceDecompile.java, adres werp.map'ten (~56sn/13 fonksiyon)
- [döviz fiyat / e-ticaret pipeline](doviz-fiyat-eticaret-pipeline.md) — Döviz Fiyat Raporu (.asspack, Script Filtre): son N gün satış (fatura 1,3 + irsaliye 1,4) en yüksek → döviz+TL kart fiyatı, yalnız yükseltme; KPB_MI=2 döviz; fiyat logu ayarı (Stok Ayarları → Genel → Stok Fiyat Loglama); geri al butonu şimdilik yok, müşteri yedek alır
