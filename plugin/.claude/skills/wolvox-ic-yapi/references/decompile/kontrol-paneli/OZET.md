# Wolvox Kontrol Paneli — decompile (çözüldü)

**Ayrı binary:** `C:\AKINSOFT\Wolvox9\KontrolPanell\kontrolpanell.exe` (51 MB, v26.02.24), kendi `kontrolpanel.map`'i.
werp.exe ile **AYNI kod tabanı** (EFatura/EIrsaliye/EArsiv/AsUBL/K_ScriptDesignerU/F_SqlRaporFormPSU paylaşımlı)
+ servis/web/yönetim katmanı. Tam Ghidra analizi (ayrı proje `cpproj`). 24 fonksiyon. Ham `.c` bu klasörde.

## Kontrol Paneli ne yapar (mimari)
- **e-Dönüşüm servis merkezi**: e-Fatura/e-Arşiv/e-İrsaliye/e-Adisyon/e-Müstahsil'i entegratörlere (SUPER/EDM/IZIBIZ/QNB/DTP) **otomatik gönderen** arka plan servisi (`WControlPanelSrv.exe`).
- **Web paneli**: IntraWeb (`IWForm*`) + Indy HTTP server + Chromium (CEF) ile gömülü web arayüzü.
- **Firebird yönetimi**: `IBServices` (gbak backup/restore, `TLicenseInfo`/`TDatabaseInfo`/`TConfigParams`), `IBSQLMonitor`.
- **Güncelleme**: DB şema güncelleme + sürüm/haber bildirimi (aşağıda).
- **Banka API**: `BankaClass_Vakifbank` vb. (ekstre/provizyon).

## ÖNEMLİ: Güncelleme mekanizması (Designer "katalog güncelleme" için birebir)
- **`F_DBUpdateListU`** (DB şema güncelleme): şirket DB'lerine sürüm yükseltmede migration uygular —
  kanıt: `ALTER TABLE %s ADD GUID VARCHAR(60) COLLATE PXW_TURK_CI_AI;`, `.dbo.` (MSSQL), `Database`.
  "DBUpdateList" = her şirkete uygulanacak DB güncelleme listesi. `AsSpeedButtonSirketClick` şirket seçer.
- **`AsNotifyServerU`** (sürüm/haber): tablo `HABER_NOTIFY` + generator `HABER_NOTIFY_UPDATE_GEN`,
  alanlar `SURUM` (versiyon), `UPDATE_TIME`. `GetHTTPData` HTTP'den haber/güncelleme çeker,
  `SetUpdateTime` son kontrol zamanını yazar, `CreateTable` tabloyu kurar. → Sürüm kontrolü + duyuru.

## Servis auth / entegratör
- **`ServiceOrtak.KSifreYap2`**: servis (TCP) istemci şifre üretimi.
- **`AutServis_SUPER`**: SUPER entegratör SOAP auth — `https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc`
  (`AuthService`, `HttpSoap12`, loginRequest/loginResponse). GİB mükellef sorgu `GibUserListServis` (UserList/IsEInvoiceUser/IsEDespatchUser).
- **`AsAnalyzerServerU`**: analiz/istatistik sunucu thread'i.

## Pratik sonuç (Designer güncelleme kontrolü)
- "Yeni Wolvox sürümü/katalog değişikliğini tanı" → `AsNotify` (`SURUM`/`HABER_NOTIFY` + `GetHTTPData`) sürüm kontrolü
  mantığı + `F_DBUpdateListU` DB şema migration listesi. Designer'ın katalog güncelleme tespiti bu modele dayandırılabilir.
- e-Belge otomatik gönderim müşteride CP servisiyle; Designer'dan üretilen script/paket werp tarafında çalışır.

> Not: CP'nin e-belge servis gövdeleri werp ile ortak (ilgili modül OZET'leri geçerli). Burada CP'ye **özgün**
> yönetim/servis/güncelleme katmanı belgelendi.
