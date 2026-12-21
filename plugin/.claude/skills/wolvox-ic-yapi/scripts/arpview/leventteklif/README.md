# Wolvox .arp (QuickReport) üretim & "can not read" çözümü

Bu klasör, Wolvox `.arp` rapor tasarım dosyalarını **sıfırdan/çalışan tabandan üretme**
ve "can not read" hatasını çözme yönteminin referans örnekleridir. `195.pdf` (LEVENT
ELEKTRİK Teklif Formu) örneği üzerinden geliştirildi.

## Motor
- `../arp_dfm.py` — **OKUYUCU** (byte-faithful). TPF0/binary-DFM parse eder; `serialize(parse_bytes(x))==x`
  garanti etmek için: `DStr(str)` orijinal string TValueType'ini (`.vt`), `Extended(float)` ham 10 baytı
  (`.raw`), `DSet(tuple)` set üye okuma sırasını, `ReportList.trailing` kök TPF0 sonrası artık baytları saklar.
- `../arp_rw.py` — **YAZICI**. Değişmemiş değerleri AYNEN; değiştirilen/yeni string'leri güvenli kuralla
  yazar: ASCII→`vaString(6)`, non-ASCII→`vaWString(18)`. `serialize`'a `ReportList` geçilirse `.trailing` eklenir.

## "can not read" — GERÇEK sebep (4 tuzak, hepsi çözüldü)
Eski teşhis "UTF8 vt=20 şart" **YANLIŞTI** (çalışan dosya UTF8 caption içerir ve açılır → werp UTF8 okur).
Gerçek sebep serializer'ın **bayt-sadakatsizliği**ydi:
1. **Extended 80-bit float** Python double'a (53-bit) çevrilince düşük mantis bitleri kaybolurdu → ham 10 baytı koru.
2. **Set üye sırası** Python `set` hash-sırasıyla bozulurdu (`Font.Style`) → `DSet` okuma sırasını korur.
3. **Kuyruk baytı**: kök TPF0 sonrası 1 artık `00` baytı yazılmazdı → `ReportList.trailing` geri ekler.
4. **Transform tuzağı**: `serialize([r])` (düz liste) `.trailing`i taşımaz → `serialize(reps)` (ReportList) kullan.

Teşhis: `byte_diff.py` = `serialize(parse_bytes(orijinal))` ile orijinali bayt-bayt kıyaslar, ilk ayrışmayı verir.
Doğrulama: çalışan dosyanın bayt-birebir kopyası Wolvox'ta açılır; transform çıktısı açılır.

## Alan (field) kısıtı
Rapor bağlanabilir alan = **raporun ASIL SELECT dataset'inde olan** alan (tablo kolonu olması yetmez).
Teklif için güvenli: `TEKLIFHR.{STOKKODU,STOK_ADI,MIKTARI_2,BIRIMI_2,KPB_FIYATI,KPB_IND_FIYAT,KPB_KDVLI_TUTAR}`,
`TEKLIF.{TICARI_UNVANI,ADI_SOYADI,ADRESI,ILI,ILCESI,TEL1,CEP_TEL,TEKLIF_NO,TARIHI,GECERLILIK_TARIHI,TOPLAM_*,
ACIKLAMA_2,OZELALANTANIM_2}`. GÜVENSİZ: `PAZ_PERSONEL`, `BIRIMI`(→`BIRIMI_2`), `KPB_ARA_TUTAR`.
KDV-hariç satır toplamı için alan yerine **QRExpr `MIKTARI_2*KPB_FIYATI`**.

## En sağlam yöntem
Sıfırdan kurmak yerine **kullanıcının ÇALIŞAN `.arp`'sini taban al**, band yapısını KORU (yükleme riski sıfır),
yalnız içerik/konum/renk değiştir. `transform_teklif.py` (caption swap) ve `build_pdf.py` (tam PDF-düzen,
sade+renkli iki çıktı) bunu yapar.

## Örnek script'ler (hardcoded masaüstü yolları — referans amaçlı)
| dosya | ne yapar |
|---|---|
| `byte_diff.py` | round-trip bayt-diff (teşhis; "can not read" bunu ortaya çıkardı) |
| `transform_teklif.py` | çalışan `teklif dahil.arp` → caption swap → Levent markalı `.arp` |
| `build_pdf.py` | HSD şablonu → **195.pdf düzeni** (vektör/TQRShape); idempotent; 2 çıktı (sade + renkli) |
| `build_bg.py` | **EN GÜNCEL**: süsleme gömülü BMP (TQRImage) + Summary/PageFooter band; 195.pdf tam düzen; 2 çıktı |
| `full_preview.py` | `.arp` → tam-sayfa PIL önizleme (Brush/Color/Font.Color + TQRImage render) |
| `fix_deltaagro_summda_sabit.py` | özet/toplam band'ını `rbSummary`→`rbPageFooter` yapıp satır sayısından bağımsız SABİTLER (argv: girdi çıktı [band]) |

## Renklendirme
TColor = int (BGR: `R|G<<8|B<<16`). Turuncu `#FF6000`=24831, krem `#FCF2E4`=14152444. Dolgulu şekil =
`TQRShape` klonla (`Brush.Color`=int, `Shape=qrsRectangle`, `Size.Values=[H,L,T,W]×2.6458`). Kutu/zemin =
label'da `Color`=int + `Transparent=False`. Çizim sırası = children sırası (sonra eklenen üstte).

## Gömülü görsel arka plan (build_bg.py — ✅ CANLI OK)
Vektörle yapılamayan süsleme (sayfa-boyu şerit, köşe aksanı, degrade) PIL ile tek **24-bit BMP**'ye çizilir,
**sıfırdan `TQRImage`**'a gömülür — Wolvox açar, "can not read" yok. Format GARANTİLİ = `TBitmap` (PNG değil;
571 stok rapordan 182'si gömülü görsel, hepsi TBitmap). `Picture.Data = Binary(b'\x07TBitmap' + len(bmp,4LE) + bmp)`.
Nesne banda **ilk çocuk** (`children.insert(0,..)`) ki yazılar üstte kalsın. Logo: stok raporlarda kutu
`Hint='PARAMETRE=SIRKETLOGO'` → werp baskıda şirket logosunu otomatik basar.

## Band yapısı (çok sayfa akışı — ✅ CANLI OK)
Tek `.arp`; "2. sayfa" = grid uzayınca detayın taşması. Doğru çözüm band tipleri:
`rbPageHeader`(gömülü BMP, her sayfa üstü) + `rbDetail`(akar) + **`rbSummary`**(detay bitince 1 kez: toplam
kutusu+şartlar; `KeepOnOnePage=True`) + **`rbPageFooter`**(www, her sayfa altı). TQuickRep'te `Bands`
koleksiyonu YOK; band = `BandType`'lı `TQRBand` kök çocuğu → çalışan banttan klonla, BandType+geometri değiştir.
Toplam alanları `QRDBText27`'den klonla, Hint `DATAFIELD=` satırını değiştir (ARA/KDV/GENEL hepsi TEKLIF dataset).
**KURAL: bundan sonra her .arp'de summary band (aksi söylenmedikçe).**

## Özet band'ını sabitleme (satır sayısından bağımsız) — ✅ CANLI OK 2026-12-04
Sorun: `rbSummary` band'ı **son detaydan sonra basılır** → ürün (detay) satırı çoğalınca aşağı kayar, azınca
yukarı fırlar. Kullanıcı "1 üründe de 20 üründe de aynı yerde" istedi (deltaagro teklif, 'SummDA' band'ı).

**Güvenli çözüm** (`fix_deltaagro_summda_sabit.py`): band tipini `rbPageFooter` yap. Page footer her zaman
sayfanın dibinde sabit basılır; kökte `Options`'ta **`LastPageFooter`** varsa yalnız SON sayfada görünür.

**⚠️ ÇÖKME TUZAĞI — `AlignToBottom=True` ELLE SET ETME:** ilk denemede band'ı rbPageFooter yapıp
`AlignToBottom=True` çevirince dosya werp **"Tasarla"da AÇILIRKEN werp'i ÇÖKERTTİ** (yazdırma değil).
Sebep tasarım-zamanı streaming: `SetAlignToBottom(True)` yüklenirken `AlignBands` yan-etkisini `TQuickRep`
tam kurulmadan tetikler → AV. Bayt-sadakat bunu YAKALAMAZ (TPF0 yapısal geçerli; sorun runtime semantik).
Native çalışan raporların **hepsinde** `AlignToBottom=False`'tur ve rbPageFooter zaten dibe otomatik oturur →
bu property GEREKSİZ. **Kanıt:** fabrika `DefDesign\taksitsozlesme.arp` `PageFooterBand1` = 43 çocuk/`Height=484`
(büyük/dolu footer) ve shipped → kesin açılır; yani band tipi veya footer büyüklüğü sorun DEĞİL, TEK suçlu
`AlignToBottom=True`'ydu.

**Doğru ayarlar:** `BandType=Ident('rbPageFooter')`, `AlignToBottom=False`, `KeepOnOnePage=False`
(native footer deseni; büyük band için zaten anlamsız), kökte `Options`'ta `LastPageFooter`.

**Alternatif (band tipini hiç değiştirmeden):** native teklif/fatura raporlarında summary sabit durur çünkü
detay band'ı TEK SATIR (24–36px) ve werp `HAREKETSAYISI` hint'iyle sabit sayıda satır basar (boşları doldurur).
Detay band'ı anormal büyükse (bu raporda 408px) detay geometrisi + `HAREKETBASLANGIC/HAREKETALANIYUKSEKLIK/
HAREKETSAYISI` hint'ini native tek-satır düzenine uydurmak da — BandType değiştirmeden — kaymayı giderir.
