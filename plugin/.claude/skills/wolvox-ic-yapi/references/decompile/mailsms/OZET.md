# Mail / SMS (toplu gönderim) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `MailFormU` + `F_TopluSMSU` + `AsMailer` + `K_MailSMSSablonU` (14 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- Mail gönderimi (`AsMailer`/`MailFormU`): SMTP ile e-posta; şablon (`K_MailSMSSablonU`) değişken yerleştirme.
- Toplu SMS (`F_TopluSMSU`): SMS sağlayıcı DLL'i (`regsvr32` ile kayıt kanıtı) üzerinden; URL-encode (`%20`) ile API çağrısı.
- Şablon: mail/SMS metninde alan değişkenleri (cari adı, bakiye vb.) doldurulur.

## Çıkarım
SMS, harici sağlayıcı DLL'i/HTTP API ile; mail SMTP ile. Şablonlar `MAIL_SMS_SABLON` tablosunda, değişkenli metin.
Log `K_MailSMSLogU`.

## Pratik
"Toplu bakiye SMS'i / mail" → şablon + `F_TopluSMSU`/`AsMailer`; değişkenler şablondan doldurulur.
