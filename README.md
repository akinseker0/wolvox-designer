# Wolvox Designer (tek repo)

Wolvox 9 ERP için **özel/şirket içi** genişletme araç seti — her şey tek private repoda.
**Ana kanal: Claude plugin install.** Plugin kurulduğunda tüm bilgi + araçlar birlikte gelir;
ayrı program kurmaya gerek yok.

> **Sonka demosunu açmak için:** `sonka-uygulama/demo-baslat.bat` (Windows, çift tıklama) veya `npm run demo`.
> Ayrıntı: `sonka-uygulama/README.md`, "Demo olarak açma".

---

## Kurulum (Claude Code / VSCode)

Bu repo bir Claude Code **plugin marketplace**'idir. Tek seferlik:

```
/plugin marketplace add akinseker0/wolvox-designer
/plugin install wolvox-ic-yapi@wolvox-designer
/plugin install wolvox-uzmani@wolvox-designer
/plugin install sonka-teknik-servis@wolvox-designer
```

(Private repo; GitHub erişimin olan hesapla çalışır.) Güncelleme:
`/plugin marketplace update wolvox-designer`.

### `plugin install` ne getirir

`wolvox-ic-yapi` plugin'i kurulduğunda **hepsi birlikte** gelir
(`plugin/.claude/skills/wolvox-ic-yapi/` altında):

- **Skill bilgisi** — formlar, grid'ler, ekran özelleştirme, Pascal Script, DB şeması/ilişkileri,
  özellik haritası (`SKILL.md`, `references/`, `data/`).
- **Üreteçler** (`scripts/uretec/`) — içe-aktarılabilir `.asspack` üreten Python araçları (buton, reçete/üretim,
  fatura, maliyet, grid kolonu, native hook'lar). Varsayılan **lisanssız**, SQL **FB+MSSQL uyumlu**. GUI gerekmez.
- **Notlar** (`references/notlar/`) — oturumlarda biriken sanitize bilgi: kırma yöntemi, teknikler, pipeline,
  RE bulguları. Yeni makinede hiçbir şey yeniden keşfedilmez.
- **Çözülmüş / teslim paketler** (`paketler/`) — decompile edilmiş örnekler (`.decoded.pas`) + hazır `.asspack`'ler
  + çözme araçları (aselsan e-fatura, satışa izin verme, …).
- **Decompile hızlı yolu** (`scripts/ghidra/`) — ForceDecompile.java + enrich.py.

İkinci plugin `wolvox-uzmani` = AKINSOFT/WOLVOX bilgi tabanı ve uzman agent'ı.

Üçüncü plugin `sonka-teknik-servis` = Sonka teknik servis yazılımının ekran ekran yapısı, yetki matrisi,
çıkarım veri modeli ve kopyasını geliştiren `sonka-gelistirici` agent'ı (bkz. `sonka-teknik-servis/README.md`).

## Repo yapısı

```
.claude-plugin/marketplace.json     # marketplace tanımı (3 plugin)
plugin/.claude/                     # wolvox-ic-yapi plugin'i (install ile gelen HER ŞEY)
  skills/wolvox-ic-yapi/
    SKILL.md  references/  data/  scripts/  paketler/
wolvox-uzmani/.claude/              # wolvox-uzmani plugin'i
sonka-teknik-servis/.claude/        # sonka-teknik-servis plugin'i
WolvoxGridEditor/                   # Designer GUI (opsiyonel, plugin'e dahil DEĞİL — aşağı bak)
README.md
```

## Designer GUI (opsiyonel, kullanılmıyor)

`WolvoxGridEditor/` altında grid'leri WYSIWYG düzenleyen ayrı bir masaüstü program (`WolvoxDesigner.exe` +
kaynak) var. **Günlük işte kullanılmıyor** — paket üreteçleri bu GUI olmadan çalışıyor, o yüzden plugin'e
dahil edilmedi. İstersen git clone ile çalıştırabilirsin:

```
git clone https://github.com/akinseker0/wolvox-designer.git
cd wolvox-designer/WolvoxGridEditor
./WolvoxDesigner.exe        # ya da: python gui.py  (Python 3 + pillow)
```

## Hukuki / kapsam

Resmi AKINSOFT ürünü **değildir**. Wolvox'un **lisanslı kullanıcısı** tarafından, kendi/müşteri
kurulumlarını **genişletme** amacıyla hazırlanmıştır; ürünü kopyalama/yeniden dağıtma amacı taşımaz.
Bu nedenle depo **private**'tır. Wolvox ve AKINSOFT, AKINSOFT'un ürün/markalarıdır.
