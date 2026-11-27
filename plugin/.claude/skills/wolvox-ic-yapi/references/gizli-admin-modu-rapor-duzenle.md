# Gizli Admin Modu — Raporlarda "Toplu Düzenleme" Butonu

werp.exe tersine mühendislik bulgusu (2026-11-27, capstone + werp.map; canlı doğrulandı).
Fatura/cari hareket/irsaliye/servis/gelen e-fatura **rapor** ekranlarında normalde
görünmeyen **"Düzenle" (toplu düzenleme)** butonunu açan gizli mekanizma.

## Ne yapar
Buton, rapordaki **filtrelenmiş** kayıtları (fatura/irsaliye/cari hareket) doğrudan
grid üzerinden toplu düzenlemeye alır. Açılışta "Filtrelenmiş hareketler
düzenlenecektir. Emin misiniz?" uyarısı verir.

> ⚠️ **RİSK:** Bu düzenleme normal belge akışını, KDV/bakiye/stok/muhasebe
> hesaplarını **atlar** (doğrudan DB). Yanlış kullanım cari/stok/muhasebe
> bakiyelerini bozar. Kullanmadan önce **gbak yedeği** al, mümkünse **demo/test
> şirkette** dene. Lisans arkasında değil, gizli admin arkasında olmasının sebebi bu.

## Nasıl açılır
1. Wolvox içinde herhangi bir yerde **`Shift + Ctrl + Alt + A`** kısayolu.
2. Açılan **"Admin Girişi"** penceresi **"Giriş şifresi"** ister.
3. Şifre: gömülü varsayılan **`adminuser`** (büyük/küçük harf duyarsız).
   - Opsiyonel şifreli bir store dosyası ek giriş tanımlayabilir; dosya yoksa
     varsayılan geçerlidir.
4. Giriş başarılı olunca düzenleme bayrağı set olur **ve** "AKINSOFT Admin Ayarları"
   penceresi açılır.
5. İlgili **rapor ekranını kapatıp yeniden aç** (buton görünürlüğü `FormCreate`'te
   kurulduğu için, aktivasyondan önce açık olan ekranda buton görünmez).
   → Rapor ekranında **"Düzenle" / "Faturaları Düzenle" / "Hareketleri Düzenle"**
   butonu belirir.

## "AKINSOFT Admin Ayarları" penceresi
Bu pencere ayrı bir **ayar deposu** (TSabitler store): `EFATURA_MUS_GUN`,
`EIRSALIYE_MUS_GUN`, `FORMCREATE_TIMES`, `SCRIPT_COMPILE` gibi boolean anahtarlar.
**Rapor-düzenleme açma/kapama buradan yapılmaz** — o, giriş yapmakla olur.
Buradaki True/False değerlerine dokunmaya gerek yok.

## Nasıl kapanır
Çalışma anında kapatan bir düğme **yok**. Bayrak **oturumlukdur**
(`TAsAdminUser.Create`'te ve `WMAPPStartup`'ta 0; kısayol yalnızca 1 yapar;
`Sifirla` yalnızca store dosyasını siler). **Wolvox'u kapatıp yeniden açınca**
bayrak sıfırlanır → butonlar kaybolur.

## Teknik ayrıntı (RE)
- Bayrak = `AnaFormU.AnaF` (TAnaF) → alan **`+0x6e8` = `AsAdminUser1`
  (TAsAdminUser)** bileşeni → **`byte[+0x68]`**.
- Rapor formları (`TF_FaturalarF`, `TF_CariHrkRaporuF`, `TF_IrsaliyelerF`,
  `TF_ServisF`, `TF_EFaturaGelenF`, `TF_EIrsaliyeGelenF`) `FormCreate`/`FormShow`
  içinde `BtnDUZENLE.Visible := AsAdminUser1.byte[+0x68]` yapar. `BtnDUZENLE`
  DFM'de değil, runtime'da oluşturulan özel alandır.
- Tetik: `TAsAdminUser.OnShortCut` sabiti `Shift+Ctrl+Alt+A` → `PostMessage 0x1401`
  → `WndProc` → `Execute(1)` → `Login` (InputQuery "Admin Girişi"/"Giriş şifresi",
  girileni global 0x27aaf78'e yazar).
- `WndProc`: `LowerCase(girilen) == LowerCase(item.[+0x60])` ise `Execute(0)` →
  `byte[+0x68] := 1` + panel. `item.[+0x60]` varsayılanı `Create`'te **`'adminuser'`**.
  Store dosyası girişleri `MadSifreCoz`/`MadSifrele` ile şifreli.
- Bu, lisans Özel İzinleri'nden (WolvoxSabitler `data.OZEL_IZINLER`) ve rapor "Toplu"
  paneli yetkisinden (`WO_FNN_YNT_RPR_ISL_RPR_CR_HRK_RPR_TPL`) **farklı/bağımsızdır**.
