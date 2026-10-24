# Özellik decompile akışı (talep geldikçe, verimli)

Amaç: Wolvox'un bir özelliğinin **iç mantığını** anlayıp doğru genişletme/müdahale yapmak
(kopyalamak değil). 68 MB werp.exe'yi baştan sona değil, **özellik-özellik talep geldikçe** çöz.

## Büyük avantaj: sembol haritası var
`werp.map` (ve `data/werp_birimler.txt`) ~1951 birimin ve on binlerce fonksiyonun **adını** verir.
Yani bir özelliğin kodunu körlemesine değil, **adıyla bulup** sadece onu decompile ederiz.

## Nereden bakılır (sırayla, ucuzdan pahalıya)
1. **`data/ozellik_haritasi.json`** — modül → birimler → fonksiyon sayısı. Özelliğin hangi modülde olduğunu bul.
2. **`data/werp_stringler.json`** — birime bağlı string'ler (SQL, mesajlar, alan adları). Çoğu "ne yapıyor" sorusu buradan, decompile'sız yanıtlanır.
3. **`data/wolvox_sema.json`** — tablo/alan/trigger. Verinin nereye yazıldığı.
4. **`data/formlar.json`** — formun dataset/SQL/olayları.
5. **Decompile (REA/Ghidra)** — sadece gerektiğinde, hedef fonksiyon(lar)ı:

## Decompile komutu (doğrulanmış, snapshot ile)
```bash
# Ortam (kısa ASCII yollar şart — Türkçe karakter Ghidra'yı bozar):
export GHIDRA_INSTALL_DIR='C:\Users\AKN~1\tools\GHIDRA~1.4_P' JAVA_HOME='C:\Users\AKN~1\tools\JDK-21~1.1_1'
export GHIDRA_HEADLESS_MAXMEM=6G REA_GHIDRA_STARTUP_TIMEOUT_MS=10800000
export REA_GHIDRA_DISABLED_ANALYZERS='Decompiler Switch Analysis,Non-Returning Functions - Discovered,Function ID,Embedded Media,Stack,Create Address Tables,Scalar Operand References,Call Convention ID,Shared Return Calls,Demangler Microsoft'
SNAP='C:\Users\AKN~1\AppData\Local\Temp\wvx\werp.snapshot'   # ilk çağrı ~6 dk analiz eder, snapshot kurar; sonrakiler hızlı
npx -y rea-agents@6.7.0 decompile 'C:\AKINSOFT\Wolvox9\Erp\werp.exe' <ADRES> --provider ghidra --snapshot "$SNAP" --format json
```
Adres bulma: `werp.map`'te fonksiyon adını ara → `delphimap.py`/`load_map` ile `segs[seg][0]+off` adresini al.
İlk analiz uzun olduğundan **arka planda** (run_in_background) başlat; snapshot sonrası aynı özelliğin
tüm fonksiyonlarını bir döngüde çöz.

## Decompile okurken (Delphi/Ghidra)
- Pseudocode sembolsüz `FUN_xxxx` içerir; `.map` ile adlandır. String referansları (`PTR_LAB_...`) ipucu verir.
- vtable offset çağrıları (`(**(code**)(*p+0x54))()`) = sanal metod (örn. `Field.GetAsFloat`).
- Delphi string'leri UTF-16; alan erişimi genelde `Columns[i].Field.AsXxx`, dataset `FieldByName`.
- Doğrulama: bulguyu string/şema kanıtıyla eşle; "statik analiz" olduğunu, çalışmayı gözlemlemediğini belirt.

## Biriktirme
Her çözülen özelliğin özetini (hangi fonksiyon ne yapıyor, hangi tabloyu yazıyor, hesap formülü)
`references/` altına ekle ki bir daha decompile gerekmesin. Örnek yapılmış: grid export → calc kolon taşınır
(bkz. ekran-ozellestirme.md / veritabani.md'deki notlar).

## Öncelik önerisi (müşteri taleplerinde en sık)
Fatura toplam/KDV/tevkifat hesabı · Fiyat/iskonto kademeleri · Cari bakiye · Stok maliyeti (FIFO/ortalama) ·
e-Fatura/e-Arşiv UBL üretimi · Muhasebe entegrasyonu. Talep geldikçe ilgili modülden başla.

## Sınır (etik/hukuki)
Amaç **mevcut özelliği anlayıp genişletmek**. Ürünü komple klonlamak (Akınsoft'un telifli ERP'sini yeniden
üretmek) kapsam dışıdır — şirket lisanslı kullanıcıdır, sahibi değil.
