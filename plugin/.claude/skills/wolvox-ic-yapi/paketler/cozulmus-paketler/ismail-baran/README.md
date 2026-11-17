# İsmail Baran paketleri — ÇÖZÜLDÜ (2026-11-17)

Müşterinin `SIRKET.FDB` → `SCRIPT` tablosundaki 2 **KORUMA=1** paketi offline çözüldü.
> Bu klasör PRIVATE repoda. Ham müşteri verisi (`SIRKET.FDB`, `sysas.ask`, `ascmpid.ask`) ve lisans no
> burada TUTULMAZ — yalnız yereldedir. Araçlardaki lisans no parametre olarak verilir.

## KORUMA=1 DB-blob çözme zinciri (RE: `AScrQueryU.TScrQuery.GetData`)
```
PAKET_DATA (isql 'a2:N' sonrası)  → base64-decode ×2  → d0 (Blowfish ciphertext)
d0 → Blowfish-decrypt(key="{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}")   # DIŞ katman, tüm paketler
   → base64-decode
   → Blowfish-decrypt(key=<KORUMA>)                                    # İÇ katman
         KORUMA=0 → "{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"
         KORUMA=2 → KORUMA_KODU'nun {AE4BA909} ile çözülmüş hâli
         KORUMA=1 → **ÇIPLAK LİSANS NUMARASI** (App+0x590)
   → zlib-decompress → TPF0 (TScrDataStorage)
```
Blowfish = `WolvoxGridEditor/wolvox_paket.py` `bf_decrypt` (madCrypt, anahtar=GUID ANSI süslü).
sysas.ask ayrıca `TJvVigenereCipher` ile şifreli (18-bayt sabit anahtar) — offline çözüldü (gerekmedi, lisans no yetti).

## Araçlar (`tools/`)
- `final_all.py` — her iki blob'u çöz → `.pas` yaz.
- `build_ismail_asspack.py` — çözülen TPF0'ı KORUMA=0 + lisanssız `.asspack` olarak yeniden paketle.
- `brute_decode.py` — çözme zincirini bulan deneme aracı (çok-katman/çok-anahtar).
- `vig_crack4.py` — sysas.ask Vigenère kriptanaliz (keylen 18).
- `test_lkey.py` — blob'a aday anahtar deneme.
(Araçlar blob'u scratchpad'den okur; müşteri lisans no'su elle verilir.)

## Çıktılar
- `ismail_FaturaUrunSonAlis.pas` / `.asspack` — form **TK_FaturaSonFiyatF** (Ctrl+A son-fiyat ekranı).
- `ismail_Fatura.pas` / `.asspack` — formlar **TK_CariHrkF + TK_FaturaF**.
- `.asspack`'ler KORUMA=0 + lisanssız → her Wolvox'a İçe Aktar ile kurulur (önce test şirkette).

## İsmail'in teknikleri (bizim önceden yapamadığımız)
1. **DESIGN form + `AsFormCreate`:** UI'ı runtime `TForm.Create` ile değil, Script Tasarımcı DESIGN editöründe
   çizip (DFM pakette) `AsFormCreate('AD')` ile açıyor; **modal yerine panellerini native forma `Parent`'lıyor**
   → bizim takıldığımız "modal-in-event açılmıyor" sorunu hiç oluşmuyor. (Picker'ın doğru yolu bu.)
2. **Ayrı `TAsAdConnection`** ile başka yıl/şirket veritabanına bağlanıp geçmiş veri çekme (cross-year).
3. Native dataset+kontrol olaylarını tasarımcıdan **Before/After** bağlama (SetEventMethod değil).
4. **Özel Alan** adını paramdan okuyup iş kuralı (ör. virman faturası: `OZEL_KODU` + `CARIHRK_ISLE:=0`).
5. `AktifCalismaYili` / `Self.FormDurumKodu` / `AsGenel1.GridDizini` bağlam API'leri.

## İsmail'in lisans/süre KİLİDİ reçetesi (kendi paketlerimizde kullanmak için)
İsmail scriptin başına, handler'larda (OnStart/OnClick) çağrılan iki koruma prosedürü koymuş:

```pascal
// 1) Süre/deneme kilidi (zaman bombası)
procedure LisansKontrolEt();
var BasLanGicT, BitisT: TDateTime;
begin
  BasLanGicT := Now;
  BitisT := StrToDateTime('30.12.2050 10:36:00');   // bitiş tarihi (deneme için yakın tarih ver)
  if (BitisT < BasLanGicT) then
  begin
    ShowMessage('Deneme Süreniz Sona Ermiştir. Lütfen Destek Sağlayıcınızla İrtibata Geçin..!');
    Abort;
  end;
end;

// 2) Lisans-no kilidi (pakete gömülü lisansa bağla)
procedure LisansNoKontrol();
var AktifEdilecekLis: String;
begin
  AktifEdilecekLis := '201672937';                  // paketin çalışacağı lisans no
  if AsGenel1.AsLisansNo <> AktifEdilecekLis then   // AsGenel1.AsLisansNo = çalışan Wolvox'un lisans no'su
  begin
    MessageBox('İşlem İptal Edildi. Bu Script sadece '+AktifEdilecekLis+' Lisans Numarasına Kayıtlıdır','Üzgünüz :(', MB_ICONHAND);
    Abort;
  end;
end;
```
Kullanım: her olay gövdesinin başında `LisansKontrolEt; LisansNoKontrol;` çağrılır.
- **Anahtar API: `AsGenel1.AsLisansNo`** → o an çalışan kurulumun lisans numarası (string).
- Kaldırma (biz yaptık): çağrıları aynı-uzunlukta boşlukla değiştir (TPF0 uzunluğu bozulmaz) → `tools/patch_and_build.py`.
- Bizim üreteçlerde kendi paketimizi bir lisansa kilitlemek istersek bu iki prosedürü GENELSCRIPT'e koyup handler başında çağırmak yeterli.
