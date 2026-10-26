# e-Arşiv — decompile (çözüldü)

werp.exe tam Ghidra analizi. `AsEArsiv_SUPERU`/`AsEArsiv_IZIBIZU` + `EArsivServis_*` (4 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- e-Arşiv faturası (e-fatura mükellefi olmayan alıcıya) üretim+gönderim. Kanıt: `EArşiv_Request.xml` / `EArşiv_Response.xml`
  — entegratöre XML istek gönderip yanıt alıyor (SUPER/IZIBIZ servisleri).
- Köprü e-Fatura ile ortak (`AsEFatura_WolvoxU` UBL üretimi); fark gönderim kanalı (e-Arşiv servisi) ve senaryo.

## Çıkarım
Fatura → UBL (e-Fatura köprüsü) → e-Arşiv servisi `EArşiv_Request.xml` ile entegratöre → `EArşiv_Response.xml` yanıt (durum/numara).
e-Fatura mükellefi değilse e-Arşiv'e düşer (tip/senaryo mantığı `GetEfaturaTipi`/`GetSenaryo`).

## Pratik
"e-Arşiv gönder" → EArsivServis Request/Response XML; UBL üretimi e-Fatura ile ortak.
