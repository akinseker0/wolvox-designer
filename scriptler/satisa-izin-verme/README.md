# Satışa izin verme — DURUM: DENENMEDİ, CANLIDA KULLANMA

`satisa_izin_verme.asspack`, `TK_FaturaF` formunun `OnActivate` olayında
`SetEventMethod(Fatura_Ds, 'BeforePost', 'FatSatisIzinKontrol')` çağırır.

**Bilinen risk** (`references/ekran-ozellestirme.md`, canlı doğrulanmış bulgular):
- Veri kümesi olaylarına `SetEventMethod` ile kanca takmak werp'ü çökertti (`OnCalcFields` ile görüldü, `0x17143BC`).
- `SetEventMethod` Wolvox'un kendi olay işleyicisini **ezer**. `Fatura_Ds.BeforePost` native bir işleyici taşıyor; ezilirse fatura kaydındaki Wolvox kontrolleri devre dışı kalabilir.

Bu yüzden paket **yalnızca demo şirkette** denenebilir. Güvenli kanca bulunana kadar canlı şirkete aktarma.
Önerilen yol: kontrolü Wolvox Script Tasarımcı'da Before/After kancası olarak tanımlayıp paketi dışa aktarmak
ve o paketin yapısından üretmek.

Saklama yeri için aday (denenmedi): `CARI_NOTLAR` tablosunda `KODU='SATISYOK'` işaret satırı. Şema değişmez.
