# Wolvox'a Otomatik Bağlanma (IP sormadan) — harici exe deseni

**Amaç:** Müşteriye harici exe'yi (HedefAnaliz, FisWolvox vb.) atınca, kullanıcıya IP/yol sormadan
**Wolvox nereye bağlanıyorsa oraya** bağlanmak. "Otomatik bağlan" deyince yereli de uzağı da (VPN) kendisi bulur.

Çalışan referans implementasyon: `HedefAnalizApp\hedef_analiz.py` (repoda DEĞİL). Bu not o yöntemin kalıcı özeti.
Çapraz: [[harici-rapor-uygulamasi]], `ozellestirme-pipeline.md`, canlı-DB erişim memory notu (makine-yerel).

## 1. Bağlantı bilgisinin kaynağı = Wolvox'un KENDİ ayar ini'si
Wolvox istemcisi nereye bağlanacağını `SettingSR_<HOST>.ini` dosyasında tutar. Bunu okuyup aynı yere bağlanırız:

- **Yol:** `<WolvoxRoot>\Erp\Settings\Ini\SettingSR_<BILGISAYARADI>.ini` (yoksa `HizliSatis\Settings\Ini`).
  `<WolvoxRoot>` = `find_wolvox_root()` (C:..Z: altında `\AKINSOFT\Wolvox9`).
- **Format tuzağı:** section başlığı **`[]`** (boş), altında **çıplak `KEY=VALUE`** satırları. Encoding **cp1254**
  (`errors="replace"`). `[`/`;`/`#` ile başlayan ve `=` içermeyen satırları atla.
- **Okunacak anahtarlar:**
  | Anahtar | Anlamı |
  |---|---|
  | `SERVERNAME` | Sunucu IP'si. Yerel kurulumsa boş / `localhost` / makine adı. |
  | `PORT` | **KONTROL PANELİ portu (genelde 3055). Firebird DEĞİL!** fdb için KULLANMA. |
  | `VARSAYILAN_SIRKET_BLKODU` / `_ADI` | Varsayılan şirket (çok şirket varsa **sessiz seçim** için). |
  | `VARSAYILAN_CALISMA_YILI` | Çalışma yılı (doğru `...\<SIRKET>\<YIL>\WOLVOX.FDB` için). |
  | `HOSTS` | Geçmiş sunucular, **CR ayraçlı** (ini'de `^M` görünür). |
  | `USERS` | Kullanıcılar (`SYSDBA^MAKIN^M`), CR ayraçlı. |

- **HOSTS/USERS ayırma:** CR (`\r`, ini'de `^M`) / satır / virgül olabilir → normalize et:
  `raw.replace("^M","\n").replace("\r","\n")` sonra `re.split(r"[\n;,]+", raw)`.

## 2. KRİTİK: Firebird portu 3050, ini'deki 3055 DEĞİL
`SettingSR.PORT=3055` **WControlPanelSrv** (Kontrol Paneli servis) portudur. Buna fdb ile bağlanınca
**SQLCODE -923 (reddedilir)**. Firebird veri portu **daima 3050**. Sabit tut: `WOLVOX_FB_PORT = "3050"`.

## 3. VPN / uzak sunucu gerçeği
Müşteriler sabit IP alır ama biz VPN'le bağlanırız. VPN istemciye farklı alt ağ verir
(ör. `<VPN_ALTAG>.x`), sunucu başka alt ağdadır (`<SUNUCU_IP>`), arada bir route vardır.
- **Alt ağ taraması sunucuyu GÖRMEZ** (`<VPN_ALTAG>.0/24` taraması boş döner) → **doğrudan sunucu IP'sine** git
  (IP = Wolvox ini'deki `SERVERNAME`; biz uydurmuyoruz).
- VPN kapalıysa port kapalıdır → `check_port_reachable(srv, "3050", timeout=2.0)` ile **hızlı geç**, yerele düş.

## 4. Otomatik akış (sıra önemli)
```
fdb.load_api(fbclient)
info = read_wolvox_settings()                 # Wolvox ini
# 1) UZAK sunucu(lar) — SERVERNAME + HOSTS, yerel olanlar elenir, tekil+sıralı
for srv in wolvox_remote_hosts(info):
    if not check_port_reachable(srv, WOLVOX_FB_PORT, 2.0):   # VPN yoksa 2sn'de atla
        continue
    root, companies, _ = autodetect_companies_remote(srv, WOLVOX_FB_PORT, fbclient)
    if companies:
        dsn = _choose_company_path(root, companies, info.sirket_blkodu, info.yil); break
# 2) YEREL kurulum
if not dsn:
    root, companies = autodetect_companies()
    if companies: dsn = _choose_company_path(root, companies, info.sirket_blkodu, info.yil)
# 3) kayıtlı config  → 4) manuel ekran (SetupDialog)
```
- **`_choose_company_path(root, companies, default_blkodu, prefer_yil)`:** çok şirket olsa bile
  `default_blkodu` eşleşirse **sorgusuz** onu seçer (çok şirketli kurulumda ör. 9 aktif şirket içinden
  varsayılan BLKODU sessiz seçilir);
  yoksa tek şirketi; yoksa kullanıcıya `CompanySelectDialog` ile sorar. Sonra `resolve_company_dsn(...,prefer_yil)`.
- `resolve_company_dsn` **`prefer_yil`** parametresi alır: `SIRKET_YIL`'de o yıl varsa onu, yoksa en günceli.

## 5. Yardımcı fonksiyon sözleşmeleri (kopyalanabilir desen)
- `read_wolvox_settings() -> {} | {"root","server","hosts":[...],"sirket_blkodu":int|None,"sirket_adi","yil":int|None}`
- `_is_local_server(name) -> bool` ("", localhost, 127.0.0.1, ::1, (local), ., local, == socket.gethostname()).
- `wolvox_remote_hosts(info) -> [uzak IP...]` ([server]+hosts, yerel elenir, tekil, sıra korunur).
- `WOLVOX_FB_PORT = "3050"` sabiti.
- `_choose_company_path(root, companies, default_blkodu=None, prefer_yil=None) -> dsn|None`.

## 6. Kullanıcıyı bilgilendirme (bağlantı ekranı uyarıları)
Kullanıcı "bağlanırken bilsin" — ekranda net:
- **ConnectionModeDialog** (Otomatik/Manuel seçimi): Wolvox ini uzak sunucu gösteriyorsa
  "⚠ Sunucu uzakta ({IP}) — bağlanmak için **VPN AÇIK olmalı** (port 3050)"; yerelse "YEREL kurulum".
- **SetupDialog** (manuel): üstte bilgi bandı (sunucu/şirket/port) + uzaksa sarı "VPN AÇIK olmalı" +
  modu "Sunucuda"ya alıp IP/3050'i **önceden doldur**; ulaşılamayınca hata "► **VPN AÇIK mı?** (uzak için şart)".

## 7. configparser tuzağı (ilgili)
`config.ini`'de `%` içeren değer (ör. `son_yontem = Geçen yıl × (1+büyüme%)`) varsayılan ConfigParser'ı
`InterpolationSyntaxError` ile çökertir → `configparser.ConfigParser(interpolation=None)` (load **ve** save'de).
