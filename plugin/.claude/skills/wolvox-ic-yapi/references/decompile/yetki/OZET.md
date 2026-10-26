# Yetki / kullanıcı (login + izinler) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 16 fonksiyon. `K_PersonelYetkiU` + `AsAdminUserU`. Kullanıcı girişi, admin,
personel yetkileri (form/alan/işlem bazlı). Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `Login` | Kullanıcı girişi (doğrulama) — "Giriş Şifresi", "Admin Girişi" |
| `MadSifrele` / `MadSifreCoz` | Parola **şifreleme/çözme** (madCrypt — paket şifrelemeyle aynı; bkz. paket/OZET) |
| `GetPersonelEkSart` | Personele özel ek koşul (filtre/kısıt) |
| `WolvoxYetkiFormExecute` | Yetki tanım formunu aç |
| `FR_Yetki1CheckTree1Toggled` | Yetki ağacı (form/işlem checkbox) değişimi |
| `SirketYetki_*` / `CrmYetki_*` | Şirket/CRM bazlı yetki kayıtları |

String: `Admin Girişi`, `Giriş Şifresi`, `Şirket : %s`, paket GUID `{AE4BA909-...}` (lisans/oturum imzası).

## Çıkarım
Kullanıcı parolaları madCrypt ile saklanıyor (plain değil). Yetkiler ağaç yapısında (form/işlem/alan) kullanıcı/şirket
bazlı; `GetPersonelEkSart` ile veriye ek kısıt (ör. sadece kendi şubesi). Script'ten `YetkiKontrol(...)` ile okunur
(bkz. script-api-tam.md).

## Pratik
"Bu kullanıcı şunu görmesin/yapmasın" → yetki ağacı (form/işlem) + `GetPersonelEkSart` (veri kısıtı);
script içinde `YetkiKontrol('YETKI_ADI', ...)`.
