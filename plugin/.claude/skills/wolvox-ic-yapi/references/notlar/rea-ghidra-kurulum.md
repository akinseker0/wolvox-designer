---
name: rea-ghidra-kurulum
description: REA/Ghidra bu makinede ÇALIŞIR hale getirildi — eksik olan JAVA_HOME'du; kurulum yolları + düzeltme adımları
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-11T07:15:21.266Z
---

**ÇÖZÜLDÜ (2026-11-11, CANLI doğrulandı): REA/Ghidra çalışıyor.** Eski "REA/Ghidra KIRIK / Türkçe user.home yüzünden" notları YANLIŞTI — gerçek sebep JDK'nın bulunamamasıydı.

Zaten KURULU (indirmeye gerek YOK):
- JDK 21: `C:\Users\Akın\tools\jdk-21.0.12.1+1` (Temurin 21.0.12, 64-bit; kısa yol `C:\Users\AKN~1\tools\JDK-21~1.1_1`)
- Ghidra 12.1.4: `C:\Users\Akın\tools\ghidra_12.1.4_PUBLIC` (kısa yol `...\GHIDRA~1.4_P`)
- Node v24. (`AppData\Roaming\ghidra` = sadece kullanıcı ayar klasörü, 2.ci kurulum DEĞİL.)

Kök neden: `JAVA_HOME` ve `GHIDRA_INSTALL_DIR` BOŞtu, java PATH'te yoktu. Ghidra `support\launch.bat` önce PATH'te `java.exe` ya da `%JAVA_HOME%\bin\java.exe` arar (satır 133-147); bulamayınca "The 'java' command could not be found… exit 3 / Sistem belirtilen yolu bulamıyor" verir. `launch.properties`'teki `JAVA_HOME_OVERRIDE` ancak bu bootstrap java bulunduktan SONRA LaunchSupport tarafından okunur (chicken-and-egg).

DÜZELTME (uygulandı):
1. `ghidra_12.1.4_PUBLIC\support\launch.properties` → `JAVA_HOME_OVERRIDE=C:\Users\AKN~1\tools\JDK-21~1.1_1` (ASCII kısa yol; batch dosyayı sistem kod sayfasıyla okuduğu için Türkçe `ı` riskinden kaçınmak üzere kısa yol).
2. Kalıcı kullanıcı env (setx): `JAVA_HOME=C:\Users\Akın\tools\jdk-21.0.12.1+1`, `GHIDRA_INSTALL_DIR=C:\Users\Akın\tools\ghidra_12.1.4_PUBLIC` (env değişkeni UTF-16 saklandığı için tam yol+Türkçe karakter sorunsuz).
3. **Claude uygulamasını yeniden başlat** — REA MCP sunucusu env'i açılışta okur.

REA mekanizması: hedefi temp'e kopyalar (`%TEMP%\rea-ghidra-<hash>\`), `analyzeHeadless.bat`'i cmd ile çalıştırır, ephemeral Ghidra projesi kurar (`rea-project.rep`), kapanınca siler. `open_binary` anında döner (sadece header); İLK derin sorgu (binary_overview/list_documents/decompile) tam auto-analiz BİTENE kadar bloklar — büyük dosyada MCP çağrı timeout'unu aşar ve oturum düşebilir ("No app is open"). REA sadece analiz bitince sonuç verir (kısmi yok).

Doğrulama (CANLI OK): `borlndmm.dll` (40KB native Delphi) → Ghidra 12.1.4, 238 prosedür + 116 string + segment haritası. `pdTcpIpService.dll` managed(.NET) → "Windows Ghidra P0 managed PE unsupported" (beklenen; native olmayan PE'ler retlenir).

werp.exe (71MB) İÇİN HIZLI YOL — CANLI OK (2026-11-11, ~56 sn / 13 fonksiyon):
TAM auto-analiz YAPMA (dakikalar sürer, REA bu yolu kullanır → MCP timeout). Bunun yerine:
`analyzeHeadless.bat <projdir> p -import werp.exe -noanalysis -scriptPath <dir> -postScript ForceDecompile.java <hedefListesi> <outDir>` (GHIDRA_HEADLESS_MAXMEM=4G, PowerShell'den çalıştır — Git Bash→cmd bat'i çalıştıramıyor).
- Script'ler: `C:\Users\Akın\.claude\skills\wolvox-ic-yapi\scripts\ghidra\` (ForceDecompile.java = adreste force-create + decompile; enrich.py = func_0x/DAT_ → werp.map adı + string; targets13.txt = örnek liste).
- Hedef ADRESLER güncel `C:\AKINSOFT\Wolvox9\Erp\werp.map`'ten alınır (werp.exe'nin yanında, build'le eşleşir). targets13.txt ESKİ build'den — bazı adresler kaymış (stok_FiyatOlustur bozuk çıktı); yeni iş için HER ZAMAN güncel map'ten adres çek.
- Adres doğru fonksiyon başına denk gelince çıktı TEMİZ ve okunur (irs_IrsaliyeNumarasiUret 2148 byte → düzgün VCL deseni). -noanalysis olduğu için yanlış/kaymış adres = çöp; o fonksiyon için tam analiz gerekir.
- log4j "Opaque part contains invalid character" uyarısı Türkçe `ı` yolu yüzünden SADECE loglama; decompile'a zarar vermez (zararsız).
## TAM ANALİZ projesi (2026-11-17) — werp.exe full auto-analiz HAZIR
werp.exe'nin **tam Ghidra auto-analizi tamamlandı**: `scratchpad/re_full/wfull.rep` (**976 MB**, Ghidra 12.1.4).
- Reuse: `analyzeHeadless <...>/re_full wfull -process werp.exe -noanalysis -postScript ForceDecompile.java <liste> <out>`
  → **saniyeler içinde** istenen fonksiyonlar decompile olur (yeniden analiz yok).
- `-noanalysis` force-create, registration/RTTI/register-conv fonksiyonlarda "no function could be created" ya da
  bozuk gövde verir → bu fonksiyonlar için **tam analiz şart** (yukarıdaki wfull projesi).
- Adres: güncel `C:\AKINSOFT\Wolvox9\Erp\werp.map`'ten; **VA = map'teki değer (colon sonrası) DOĞRUDAN** (segment
  başı 0x401000 zaten VA; `.data`=0x02676000 / `.bss`=0x026D3000 decompile'daki `_DAT_0267../026D..` ile birebir).
  (Not: eski "+0x401000" düzeltmesi bu build/akış için gereksiz; ampirik doğrulandı — AsFormCreate 0x1338ED4 direct = 33KB gerçek gövde.)
- ⚠️ **scratchpad GEÇİCİ** (reboot/temizlik siler). wfull.rep **976 MB → repoya KONMAZ**. Silinirse 30-90 dk'da
  yeniden kurulur: `analyzeHeadless <proj> w -import werp.exe -postScript ...` (-noanalysis OLMADAN, auto-analiz çalışır).
- String'ler decompile'da `&DAT_xxxx` kalır (Ghidra oto-string tipi atamaz) → sınıf-adı stringlerini ayrıca PE'den okumak gerekir.

Bkz [[wolvox-designer-automation]], [[wolvox-faturalandir-native-hook]].
