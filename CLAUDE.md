# wolvox-designer: depo rehberi

Bu dosya, bu depoda çalışacak her oturumun her şeyi baştan okumadan işe başlayabilmesi için yazıldı.
Ayrıntı her bölümde adı geçen belgelerde; burada yalnız harita, komutlar, kurallar ve verilmiş kararlar var.

## 1. Depo ne içeriyor

**Wolvox 9 ERP (AKINSOFT) genişletme bilgisi ve araçları.** Kod değil, çoğunlukla bilgi tabanı, Python üreteçleri ve
Claude Code eklentileri.

```
.claude-plugin/marketplace.json   Claude Code eklenti pazarı tanımı (2 eklenti)
plugin/.claude/                   wolvox-ic-yapi eklentisi: Wolvox iç yapısı, şema, üreteçler, 5 uzman agent
wolvox-uzmani/                    wolvox-uzmani eklentisi: AKINSOFT/Wolvox kullanıcı bilgi tabanı + agent
WolvoxGridEditor/                 Eski masaüstü grid düzenleyici (gui.py) ve eski üreteç kopyaları; günlük işte kullanılmıyor
README.md                         Eklenti kurulumu (not: README "private" diyor, depo artık PUBLIC)
```

## 2. Değişmez kurallar

- **Depo herkese açık (public).** Müşteri verisi, telefon, e-posta, şifre, lisans no, API anahtarı, canlı site adresi,
  `.fdb` / veritabanı dökümü asla commit'lenmez. Şema (DDL) eklenebilir, veri eklenemez.
- `.env` asla commit'lenmez (git-ignore'da). Koda sır, anahtar, token yazılmaz.
- Belgeler Türkçe yazılır. AKINSOFT kılavuzları birebir kopyalanmaz; kendi cümlelerinle özetle.
- Doğrulanmamış bilgi "doğrulanmadı" diye işaretlenir. Tablo adı, alan adı, API fonksiyonu uydurulmaz.
- `main` dalına birleştirme yalnız kullanıcının açık onayıyla yapılır. İş `claude/...` dalında, PR ile ilerler.
- Yeni paket eklemeden önce kullanıcıya sorulur.
- Kullanıcı Türkçe yazar; ona Türkçe yaz.

## 3. Wolvox tarafı

### Wolvox nedir, nerede
AKINSOFT Wolvox 9 ERP: Delphi/VCL masaüstü program (`werp.exe`) + **Firebird 2.5** veritabanı (MSSQL sürümü de var).
İş mantığı (fatura toplamı, KDV, cari bakiye, stok düşümü) **exe'nin içinde**, veritabanında değil (yalnız 11 trigger).

Veritabanı dosyaları (Windows, varsayılan kurulum):
```
C:\AKINSOFT\Wolvox9\Database_FB\SIRKET.FDB                     şirketler, kullanıcılar, yetkiler, script paketleri (SCRIPT tablosu)
C:\AKINSOFT\Wolvox9\Database_FB\<ŞİRKET>\<YIL>\WOLVOX.FDB      o yılın verisi: 422 tablo, her yıl ayrı dosya
C:\AKINSOFT\Wolvox9\Database_FB\DOSYA.FDB                      kayıtlara eklenmiş dosyalar
```
Karakter seti WIN1254. Bağlantı: Firebird 2.5 istemcisi 32-bit; Python'da `fdb` + `fbclient.dll` (32-bit Python),
MSSQL'de `pyodbc`. Ayrıntı ve örnek uygulama: `plugin/.claude/skills/wolvox-ic-yapi/references/harici-rapor-uygulamasi.md`.

### Veri modeli kuralları (özet; tamamı `references/veritabani.md`)
- Hiç FOREIGN KEY yok. Birincil anahtar `BLKODU BIGINT`, değeri `<TABLO>_GEN` generator'ından.
- Yabancı anahtar sütunları `BL<kısaltma>KODU`: `BLCRKODU`→CARI, `BLSTKODU`→STOK, `BLFTKODU`→FATURA, `BLSRKODU`→SERVIS...
- Ana/satır deseni: `FATURA`↔`FATURAHR`, `TEKLIF`↔`TEKLIFHR`, `SERVIS`↔`SERVISHR`, `IRSALIYE`↔`IRSALIYEHR`.
- Belge kaydedilince hareket yazılır ve kaynağı `ENTEGRASYON` metninde tutulur: `STOKHR.ENTEGRASYON='FT_<FATURA.BLKODU>'`,
  `CARIHR.ENTEGRASYON='FTO_<FATURA.BLKODU>'`. Fatura silinince bu metne uyan hareketler silinir; bu önekleri taklit etme.
- Belge numaraları `SAYAC_<ÖNEK>_<n>_GEN` generator'larında. Tutarlar `_KPB` (yerel para) / `_DVZ` (döviz) çiftleri.
- Fatura türü `FATURA.FATURA_DURUMU` (1 satış, 2 satış iade...). Servis fişi → fatura modeli: `references/servis-fatura-modeli.md`.

### Wolvox araçları (`plugin/.claude/skills/wolvox-ic-yapi/`)
- `SKILL.md`: giriş noktası; Wolvox işinden önce bunu oku.
- `scripts/wv.py`: 447 form, 935 grid, 422 tablo için sorgu aracı (`python scripts/wv.py tablo CARI`, `ara <kelime>`, `form TK_FaturaF`).
- `data/`: makine-okur şema (`wolvox_sema.json`, `sirket_sema.json`), form/grid dökümleri, gözlenen JOIN'ler (`iliskiler.json`),
  tabloyu yazan birimler (`tablo_yazanlar.json`).
- `data/werp-index/`: exe içindeki gömülü SQL, generator adları, metot sembolleri, Türkçe mesajlar (grep ile ara). SQL yazmadan önce buraya bak.
- `scripts/uretec/`: Wolvox'a içe aktarılabilir `.asspack` script paketi üreteçleri (buton, reçete, fatura, maliyet, native hook).
- `references/`: ekran özelleştirme, Pascal Script API, e-Fatura UBL, native hook, notlar.
- Agent'lar (`plugin/.claude/agents/`): `script-uzmani` (Pascal Script / .asspack), `arp-uzmani` (.arp rapor tasarımı),
  `harici-uzmani` (Wolvox DB'ye salt-okunur bağlanan bağımsız uygulama), `rea-uzmani` (tersine mühendislik), `yazi-editoru`.
- Kullanıcı tarafı bilgi (menüler, kurulum, SDK, e-Dönüşüm): `wolvox-uzmani/.claude/skills/wolvox/references/`.
- Wolvox'ta asla önerilmez: `werp.exe` yamalamak, lisans/koruma atlatmak, ikili form dosyası yazmak. Veri değişikliği önce yedek ve test şirkette.

## 4. Belgeler: nerede ne var

- Wolvox iç yapı: `plugin/.claude/skills/wolvox-ic-yapi/SKILL.md` ve `references/veritabani.md`.
- Wolvox kullanıcı bilgisi: `wolvox-uzmani/.claude/skills/wolvox/SKILL.md`.
- `wolvox-uzmani/CLAUDE.md` o klasöre özgü kuralları taşır.

## 5. Git ve çalışma düzeni

- Dal adı `claude/<konu>`; iş bitince PR açılır, `main`'e birleştirme kullanıcı onayıyla.
- Commit mesajları Türkçe, kısa başlık + gerekirse açıklama.
- Her iş grubundan sonra: ilgili aracı dene, commit, push.
- Büyük çıktıları (dökümler, `.fdb`, yedekler, `node_modules`, `uploads/`) commit'leme.
