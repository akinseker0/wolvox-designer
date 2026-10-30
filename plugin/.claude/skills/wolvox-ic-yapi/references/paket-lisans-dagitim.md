# .asspack lisans / koruma / dağıtım

Bir script paketini (`.asspack`) **herhangi bir** Wolvox'a kurdurmak için gereken bilgi.
Kaynak: werp.exe `F_ScriptU` (import) + `K_ScriptExportU` (export) string'leri (DOĞRULANDI).
**Durum: "lisanssız = evrensel kurulur" kısmı HENÜZ CANLI TEST EDİLMEDİ — hipotez (aşağıda).**

## Paket yapısı (kimlik/koruma alanları)
- Dış katman payload alanları: `TABLO=` (base64 XML) + `LISANS=` (base64) + `PCUSER=` (base64).
- XML `<Original ...>` öznitelikleri: `PRGKODU` (modül kodu, ERP=**WOO9**), `PAKET_KODU` (GUID),
  `SURUMU`, **`KORUMA`** (0=koruma yok), **`SIFRESIZ`** (True=yükleme şifresi yok).

## Import kontrolleri (F_ScriptU — sırayla)
1. **Modül**: `PRGKODU` kurulumun modülüyle eşleşmezse → "paket kullandığınız modül için yazılmamıştır." (ERP için WOO9.)
2. **Lisans**: pakete gömülü `LISANS` kurulumun lisansıyla karşılaştırılır → uyuşmazsa
   **"Yüklemeye çalıştığınız paket bu lisans numarası için değildir."**
3. **Yükleme şifresi**: `KORUMA`/`SIFRESIZ`'e göre → yanlışsa "yükleme şifresi hatalıdır."
   (KORUMA=0 + SIFRESIZ=True → şifre sorulmaz.)

## LİSANSSIZ = EVRENSEL PAKET? (HİPOTEZ — test bekliyor)
Hipotez: `LISANS` **boş** bırakılırsa 2. kontrol tetiklenmez (mesaj "bu lisans için değil" = yalnızca
belirli bir lisans gömülüyse çıkıyor olmalı) → boş-lisanslı paket her Wolvox'a kurulur.
Bunu destekleyen gözlem: export formunda zaten **"Koruma Yok"** + **opsiyonel "Lisans Kodu"** seçenekleri
var, yani lisanssız/paylaşılabilir paket AKINSOFT'un kendi desteklediği biçim (kontrolü kırmak değil).
**KESİN TEST:** boş-lisanslı paketi, lisansı dolu bir Wolvox'a (örn. `201461886`) import et — kurulursa
`'' ≠ 201461886` olmasına rağmen geçtiği için kontrol "boş ise atla" demektir → her yere kurulur.
"Bu lisans numarası için değildir" derse hipotez yanlış; o zaman tek yol her kuruluma kendi lisansıyla build
(kontrolü KIRMA yok).

## Dağıtım için nasıl üretilir (hipotez doğrulanınca)
`build_package(..., lisans_b64="", pcuser_b64="")` → `template_buton.asspack` zaten KORUMA=0, SIFRESIZ=True,
LISANS boş olduğundan lisanssız paket çıkar. Hipotez doğrulanırsa tek dosyayı her müşteriye gönder →
"İçe Aktar". (Belirli bir lisansa KİLİTLEMEK istersen o kurulumun lisansını geç.)

## Not
Önceki notlardaki "import'un geçmesi için LISANS'ı doldur" varsayımı test edilmemişti; lisanssız
yolu da test edilmemiş durumda. İkisinden hangisinin doğru olduğunu import testi belirleyecek.
(LISANS/PCUSER kimlik bilgisi; dolu paket repoya commit'lenmez — lisanssız paketlerde zaten boş.)

İlgili: [[servis-fatura-modeli]], [[basit-uretim-recete-modeli]], üreteçler faturagen.py / recetegen.py.
