# Wolvox Designer (tek repo)

Wolvox 9 ERP için **özel/şirket içi** genişletme araç seti — her şey tek private repoda:

1. **Wolvox İç Yapı skill'i** (Claude plugin) — `plugin/.claude/skills/wolvox-ic-yapi/`
2. **WOLVOX uzmanı** plugin'i — `wolvox-uzmani/.claude/`
3. **Wolvox Designer** programı (kaynak + exe) — `WolvoxGridEditor/`

---

## 1) Skill'i Claude'a ekleme (VSCode / Claude Code)

Bu repo bir Claude Code **plugin marketplace**'idir. Tek seferlik:

```
/plugin marketplace add akinseker0/wolvox-designer
/plugin install wolvox-ic-yapi@wolvox-designer
/plugin install wolvox-uzmani@wolvox-designer
```

(Private repo; GitHub erişimin olan hesapla çalışır.) Güncelleme için:
`/plugin marketplace update wolvox-designer`.

## 2) Designer programını indirip çalıştırma

Repoyu klonla, exe'yi çalıştır (Python gerekmez):

```
git clone https://github.com/akinseker0/wolvox-designer.git
cd wolvox-designer/WolvoxGridEditor
./WolvoxDesigner.exe
```

Ya da kaynaktan: `python WolvoxGridEditor/gui.py` (Python 3 + pillow).

> `WolvoxDesigner.exe` doğrudan repoda tutulur; her güncellemede yenilenir.
> (Alternatif: GitHub Releases altından tek dosya indirme — gh ayarlanınca eklenecek.)

## Ne yapar

- **Skill**: Claude'a "şu formda şunu değiştir / şu raporu kur / şu butonu ekle" dediğinde
  Wolvox'u içeriden bilerek `.agr` düzenler, Pascal Script/SQL üretir, şema/ilişkileri bilir.
  Özellik mantığı gerektiğinde **özellik-özellik decompile** edilip `references/` altına işlenir.
- **Designer**: grid'leri WYSIWYG düzenler, formları tasarım görünümünde gösterir, ek kolon/buton
  için script üretir, FB/MSSQL otomatik tespit eder, grid düzeni dışa/içe aktarır, katalog güncellemesi yapar.

## Hukuki / kapsam

Resmi AKINSOFT ürünü **değildir**. Wolvox'un **lisanslı kullanıcısı** tarafından, kendi/müşteri
kurulumlarını **genişletme** amacıyla hazırlanmıştır; ürünü kopyalama/yeniden dağıtma amacı taşımaz.
Bu nedenle depo **private**'tır. Wolvox ve AKINSOFT, AKINSOFT'un ürün/markalarıdır.
