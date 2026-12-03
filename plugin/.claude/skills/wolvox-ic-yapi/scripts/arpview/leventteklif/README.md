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
| `build_pdf.py` | HSD şablonu → **195.pdf düzeni**; idempotent; 2 çıktı (sade + renkli) |
| `full_preview.py` | `.arp` → tam-sayfa PIL önizleme (Brush/Color/Font.Color render) |

## Renklendirme
TColor = int (BGR: `R|G<<8|B<<16`). Turuncu `#FF6000`=24831, krem `#FCF2E4`=14152444. Dolgulu şekil =
`TQRShape` klonla (`Brush.Color`=int, `Shape=qrsRectangle`, `Size.Values=[H,L,T,W]×2.6458`). Kutu/zemin =
label'da `Color`=int + `Transparent=False`. Çizim sırası = children sırası (sonra eklenen üstte).
