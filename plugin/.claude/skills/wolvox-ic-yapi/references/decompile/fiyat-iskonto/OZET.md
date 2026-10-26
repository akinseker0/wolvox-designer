# Fiyat listesi + İskonto tanımı — decompile (çözüldü)

werp.exe tam Ghidra analizi. 11 fonksiyon. Fiyat listesi doldurma + iskonto/kıst iskonto tanım formları.
Fiyat çözüm çekirdeği zaten `stok/` altında (`StokFiyatBul`, `FiyatOlustur`); iskonto uygulama `fatura/IskontoAktar`.
Ham `.c` bu klasörde.

## Fiyat listesi (`K_FiyatListeU`)
- `StokBilgiAktar` / `StokBul` / `StokListedenAktar`: fiyat listesine stok ekleme, stok bulma, listeden toplu aktarım.
  STOK_FIYAT_TANIM (ALIS_SATIS 1/2, FIYAT_NO 1-4 kademe — bkz. stok/FiyatOlustur).

## İskonto tanımı (`K_IskontoTanimU`, `K_IskontoKistTanimU`)
- İskonto tanım + **kıst (kademeli)** iskonto tanım formları (`VarObjAyar`, `GridAyarla` ile satır yönetimi).
- Kademeli iskonto: miktar/tutar eşiğine göre oran (ISKONTO_KIST tabloları). Uygulama belgede `IskontoAktar` + `GetTplIskontoOran`.

## Çıkarım
Fiyatlandırma iki parça: (1) **fiyat çözümü** = STOK_FIYAT_TANIM kademeleri (`StokFiyatBul`),
(2) **iskonto** = tanım (bu modül) + belge satırında uygulama (`IskontoAktar`). Müşteriye özel fiyat/iskonto
bu tanımlar + cari bağlantısıyla kurulur.

## Pratik
"Müşteriye özel fiyat" → fiyat listesi + cari eşleme; "kademeli iskonto" → `K_IskontoKistTanimU` tanımı,
belgede `GetTplIskontoOran`/`IskontoAktar` uygular.
