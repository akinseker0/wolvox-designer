---
name: ozellestirme-pipeline
description: "Wolvox özelleştirme pipeline'ı — amaç: istediğimizi engelsiz, DB yapısı değişmeden, güncellemeye dayanıklı yapmak; 3 adım (ismail Baran scriptleri → Akınsoft/Aselsan asspackleri → REST API)"
metadata:
  node_type: memory
  type: project
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-16T13:03:25.077Z
---

**Amaç (kullanıcı 2026-11-12):** Wolvox'ta istediğimiz her özelleştirmeyi
(1) hiçbir engele/korumaya takılmadan, (2) **veritabanı yapısını değiştirmeden**,
(3) **Wolvox güncellemelerinde silinmeyecek** şekilde yapabilmek.

**Why:** Müşteri (Aselsan dahil) canlı sistemde; DB şeması değişirse veya güncelleme
paketi ezerse özelleştirme bozulur. .asspack script paketleri `SIRKET.FDB.SCRIPT`
tablosunda DB kaydı olarak durur (exe güncellemesi silmez) → doğru kanal bu.

**How to apply:** Pipeline 3 adım, dosyaları kullanıcı atacak; her adımda çöz → mantığı
çıkar → kendi üretecimize/çerçevemize kat.

1. **İsmail Baran scriptleri.** Müşterinin SIRKET.FDB'si getirildi (Desktop); `SCRIPT` tablosunda
   2 paket: "FaturaUrunSonAlis" (BLKODU 1), "Fatura" (BLKODU 5) — **ikisi de KORUMA=1 (şifre+LİSANS)**.
   ⚠️ **AÇILAMADI:** KORUMA=1 anahtarı lisansa kilitli runtime değer (bkz [[asspack-koruma-cozuldu]]
   GÜNCELLEME). Offline çözülmez; o makinenin lisans anahtarı gerekir.
   **BEKLEYEN İŞ (kullanıcı sonra yapacak — müşteriye tekrar AnyDesk atmak istemiyor):** sunucunun
   çalışan werp'inden `0x026D2CB4` anahtarını okuyan araçla (RDP ile) anahtarı al → `test_key.py` ile
   çöz; ya da sunucunun sysas.ask+ascmpid.ask dosyalarını getir. SIRKET.FDB kopyası scratchpad'de.
   Not: Firebird IP+port .ask okumaya yetmez (dosya diskte). Hedef hâlâ: adamın hook/engelleme desenini öğrenmek.
   ⚠️ **DENENDİ, TUTMADI (2026-11-16):** müşterinin lisans NUMARASI `<LISANS_NO>` (+ upper/lower/digits/
   md5/md5hex/sha1 türevleri) BLKODU 1 şifreli bloğuna anahtar olarak denendi — hiçbiri zlib açmadı.
   RE kesinleştirdi: KORUMA=1 anahtarı = `App[0x590]` runtime string'i (TScrQuery_GetData satır 98:
   `func(uStack_8, *_DAT_026d2cb4)`; AsWSGLoginComplete satır 41: `_DAT_026d2cb4 := App[0x590]`).
   Bu string çıplak lisans numarası DEĞİL; başlangıçta sysas.ask'ten besleniyor, statik çıkmıyor.
   Sonuç değişmedi: canlı okuma (0x026D2CB4) veya sunucunun .ask dosyaları gerek.

2. **Akınsoft'un kendi yaptığı .asspack'ler (Aselsan için)** — ÇÖZÜLDÜ 2026-11-12,
   bkz [[aselsan-efatura-cozuldu]]. Büyük kazanç: native dataset hook (EventName=BeforePost)
   + AsUBLFATURA e-fatura XML API + Özel Alan/GetParamsValue deseni.

3. **REST API** — CEVAP BULUNDU (resmî Pascal Script dokümanı V15.01, bkz
   `plugin/.claude/skills/wolvox-ic-yapi/references/pascal-script-resmi-dokuman.md`):
   (a) Script içinden dış REST: `HTTPPostData`/`HTTPGetData`/`PostDataToServer` + JSON yardımcıları.
   (b) Wolvox'a native kayıt: **SDK** — `TIdHTTP` ile Kontrol Paneli'ne `SDK_Login`→`SDK_FaturaKaydet`/
   `SDK_CariKaydet`/`SDK_StokKaydet`/`SDK_IrsaliyeKaydet`/`SDK_SiparisKaydet`/`SDK_TeklifKaydet`
   (+ iptal) → `SDK_Logout`; sorgu `SDK_CariBakiyeleri`. XML payload + TrsfPass. İki yönlü entegrasyon mümkün.

**Alis 0-fiyat oto-doldurma — CANLI OK (2026-11-16):** `WolvoxGridEditor/alisfiyat0gen.py` →
`alis_0fiyat_onceki_alis.asspack`. TK_FaturaF, hook MASTER `Fatura_Ds.BeforePost`'a tasindi (CompName
retarget; sablon FaturaHr_Ds satir olayina bagliydi -> satiri kendi olayinda gezmek REENTRANCY cokmesi
yapiyordu). Kayitta 0 fiyatli stok satiri/genel toplam 0 varsa MesajYESNO; Evet -> her 0 satira o stokun
SON ALIS fiyatini (ayni FATURA_TIPI, SQL ORDER BY TARIHI DESC ilk kayit, FB+MSSQL uyumlu) dogrudan yazar,
Abort + "tekrar kaydedin". **UI/picker YOK** — native ekran da kendi TForm/ShowModal'i da paket-modunda
acilmadi (bkz [[script-motoru-kayitli-siniflar]]: native script'ten acilamaz; ShowModal bu baglamda
calismadi). Kullanici "son fiyati direkt aktar" dedi -> ekransiz cozum. Acik istek: native "son alis
fiyati" ekranini yine de actirmak (gizli buton -> Sender -> GetParentForm -> form denenecek; grid-odak
onkosulu riski var). Hook `mrYes` KULLANMA (kayitsiz -> derleme hatasi; 6 kullan).

**Durum (2026-11-16):**
- Adım 1 KORUMA=1 lisans-engeline takıldı (yukarıda); canlı anahtar/sunucu .ask bekliyor.
- Adım 2'den **native BeforePost hook** deseni öğrenildi → "Satışa İzin Verme" paketi bu desenle
  yeniden üretildi: `WolvoxGridEditor/satisizinnativegen.py` + `scriptler/satisa-izin-verme/
  satisa_izin_verme_native.asspack` (SetEventMethod YOK; CompBaseName=TK_FaturaF, EventName=BeforePost+OnStart,
  GENELSCRIPT=global var; KORUMA=0 lisanssız). **CANLI OK (2026-11-16)** — işaretli caride satış faturası engellendi.
  Kurulum: cari checkbox = Evet/Hayır Özel Alan (manuel, Cari kartı), param SATIS_IZIN_ALANI=başlık.
  Özel alan reçetesi: VERITIPI=6 (Evet/Hayır), UZUNLUK=30, grup MODUL=CARI. Özel alan tablolarında dedike
  generator YOK (BLKODU genel sayaçtan) → auto-create riskli, ERTELENDİ; manuel oluşturma güvenli yol.
- İndirilen 3 açık örnek paket çözülüp öğrenildi (commit debaea5, `cozulmus-paketler/indirilen-ornekler/`):
  olay gövdesinde var bloğu olabilir; TsSpeedButton ile buton ekleme; TAsAdQuery+Format; OnChange-bastırma;
  FindField ile sürüm-güvenli alan. Canlı form designer menüsü: **Yetkili→Tanımlar→Aktif Form Script Tasarımı**.
- DB SALT-OKUNUR ve lisanssız-üretim kuralları geçerli ([[asspack-lisanssiz-varsayilan]]).
