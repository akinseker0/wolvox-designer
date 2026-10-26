# Genel Muhasebe (GM) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 27 fonksiyon. Belge→GM entegrasyonunun GM tarafı + yevmiye + toplu entegrasyon
(e-Defter/XML). Ham `.c` bu klasörde. (Belge tarafı: cari/irsaliye OZET'lerindeki GMAktar fonksiyonları.)

## GM entegrasyon çekirdeği (`GMGenelU`)
| Fonksiyon | Rol |
|---|---|
| `GMTempFisAktar` | Geçici yevmiye **fişi** aktar (YEVMIYE başlık) |
| `GMTempHrkAktar` | Geçici yevmiye **hareketi** aktar (borç/alacak satırları) |
| `GMTempMMAktar` | Masraf merkezi (MM) aktarımı |
| `GMYevmiyeFisiVarmi` / `GMYevmiyeHrkVarmi` | Fiş/hareket zaten var mı (tekrar engelleme) |
| `GMHesapKoduAktarEdit` | Muhasebe hesap kodu eşleme/düzenleme |
| `GMOnayKontrol` | Entegrasyon onay kontrolü |

Akış: belge (fatura/cari/irsaliye...) → GM temp tablolara fiş+hareket yazılır → onay sonrası YEVMIYE'ye işlenir.
Çift kayıt (borç=alacak) muhasebe mantığı; hesap kodu eşlemesi `GMHesapKoduAktarEdit` + MUH_HESKODU.

## Toplu entegrasyon / e-Defter (`K_GMTopluEntU`)
`WriteStr`, `XMLValueAktar_1`, `XMLSayiSifirKontrol`, `TempToFile` → GM kayıtlarını **XML**'e yazar
(e-Defter/toplu beyan formatı). Sayı/sıfır kontrolleriyle XML değer aktarımı.

## Yevmiye önizleme / detay
`K_YevmiyeOnIzlemeU`, `K_GmYevmiyeDetayU` — yevmiye fişi önizleme/detay ekranı.

## Pratik
"Belge muhasebeye nasıl geçiyor" → `GMTempFisAktar`/`GMTempHrkAktar` + hesap kodu eşleme; "e-Defter/XML" →
`K_GMTopluEntU` XML aktar; "mükerrer fiş" → `GMYevmiyeFisiVarmi`.
