# Harici Rapor / Analiz Uygulaması (Pipeline Kanal 4)

Wolvox'un **veritabanına doğrudan bağlanan**, Wolvox'a hiç dokunmayan **bağımsız (standalone) exe**.
Özelleştirme pipeline'ının (bkz `references/notlar/ozellestirme-pipeline.md`) en güvenli kanalı:

- **Salt-okunur** → DB yapısı değişmez, Wolvox güncellemesi etkilemez, korumaya takılmaz (SCRIPT tablosu
  / werp.exe hiç ellenmez). Dashboard, hedef/analiz, özel rapor, KPI için.
- **KURAL: yalnız `SELECT`.** Asla INSERT/UPDATE. Yazma gerekiyorsa pipeline kanal 3 (SDK/REST) kullan.

Çalışan örnekler (Masaüstü): **VadeYaslandirma**, **IrsaliyeKarZarar**, **HedefAnaliz** (reference impl).

## Mimari (standart yığın)
- **GUI:** Python + `tkinter` + **`ttkbootstrap`** (tema `litera`). Üstte başlık şeridi, renkli **KPI kartları**
  (`tk.Frame` + accent bar), stilli `ttk.Treeview`, `ttkb.Notebook` sekmeler, `ttkb.Combobox` filtreler.
- **Grafik:** matplotlib YERİNE hafif **`tk.Canvas`** çizimi (çizgi/ızgara/lejant) — exe küçük kalır,
  PyInstaller şişmez.
- **Export:** `openpyxl` (Excel), opsiyonel `reportlab` (PDF).
- **Ayar:** `config.ini` (exe'nin YANINDA, gömülü değil — müşteride düzenlenebilir).

## Veritabanı katmanı — "Wolvox DB'sine göre çalışır"
- **Firebird:** `fdb` + `fbclient.dll`. Wolvox FB **2.5** → **32-bit** istemci → uygulama **32-bit Python/
  PyInstaller** ile derlenmeli. `fdb.load_api(fbclient)` sonra `fdb.connect(dsn, SYSDBA, masterkey, charset=UTF8)`.
  fbclient yolu: config → gömülü (onefile `sys._MEIPASS`) → exe dizini sırasıyla denenir.
- **MSSQL:** `pyodbc` + ODBC bağlantı dizesi (config). SQL **FB+MSSQL uyumlu** olmalı: ay çıkarımı
  `EXTRACT(MONTH FROM x)` (FB) vs `MONTH(x)` (MSSQL) — lehçeye göre üret.
- **Yıl-bazlı DB:** Wolvox her yılı AYRI veritabanında tutar (`...\Database_FB\<SIRKET>\<YIL>\WOLVOX.FDB`).
  "Geçen yıl" karşılaştırması için önceki yılın DB'sine ayrıca bağlan (FB: yoldaki yılı −1; MSSQL: ayrı connstr).
- **Otomatik tespit:** `find_wolvox_root` (C:..Z: `\AKINSOFT\Wolvox9`) → `SIRKET.FDB`'den
  `SELECT ... FROM SIRKET WHERE AKTIF=1` → şirket seç → `SIRKET_YIL`'den en güncel yıl → gerçek `WOLVOX.FDB`
  yolu (`VERIYOLU` sunucuysa onu kullan). Bulamazsa manuel ayar (yerel dosya / sunucu IP+port) diyaloğu.
- **IP SORMADAN otomatik bağlan (müşteriye exe atma deseni):** Wolvox'un kendi `SettingSR_<host>.ini`'sini
  okuyup **aynı sunucuya** bağlan — önce UZAK (VPN), sonra YEREL. Firebird portu **3050** (ini'deki 3055 değil),
  çok şirkette `VARSAYILAN_SIRKET_BLKODU` ile sessiz seçim, ekranda VPN uyarıları.
  **Tam yöntem + fonksiyon sözleşmeleri:** `references/notlar/wolvox-otomatik-baglanti.md`.

## Veri kaynağı = Wolvox'un KENDİ sorguları
Raporun SQL'ini uydurma; Wolvox'un ilgili formunun sorgusunu temel al:
- `data/werp-index/werp_sql.tsv`'de gömülü SQL ara, veya `scripts/wv.py form <TF_...F>` ile formun dataset'ini çıkar.
- Örn. Cari/Stok Hareket Analizi: `TF_CariHrkAnaliziF` / `TF_StokHrkAnaliziF` (12 aylık `CASE` pivot;
  ciro=`CARIHR.KPB_BTUT` ISLEM_TURU IN(9,10); stok çıkış=`STOKHR.KPB_CMIK/KPB_CTUT` TUTAR_TURU IN(0)).
- **Şube filtresi:** `SUBE_KODU` (CARIHR/STOKHR'de var). Liste: veriden `DISTINCT SUBE_KODU` + varsa `SUBE`
  tablosundan ad (`SUBE_ADI`). Filtre `AND <alias>.SUBE_KODU = ?` (parametreli).

## Derleme (32-bit)
```
# 32-bit Python (ör. Python312-32) + PyInstaller kurulu olmalı
py -3.12-32 -m PyInstaller HedefAnaliz.spec --noconfirm
```
`.spec`: onefile, `collect_data_files('ttkbootstrap')`, `binaries=[('.../fbclient.dll','.')]`, `console=False`.
MSSQL için `hiddenimports=['pyodbc']` + pyodbc kurulu. `config.ini`'yi `dist/` içine exe yanına kopyala.

## Geliştirme / test (bu makinede)
- Demo DB: `C:\AKINSOFT\Wolvox9\Database_FB\DEMOWOLVOX\2026\WOLVOX.FDB` (SYSDBA/masterkey).
- SQL doğrulama (bitness-bağımsız): `"C:\Program Files (x86)\Firebird\Firebird_2_5\bin\isql.exe" -u SYSDBA -p masterkey -i q.sql <DB>`.
- Uçtan uca: **32-bit** Python ile çalıştır (64-bit Python 32-bit fbclient'i yükleyemez: WinError 193).
- Demo'da geçmiş yıl DB'si / şube olmayabilir → hedef 0 / şube "(Tümü)"; gerçek müşteride dolu gelir.
