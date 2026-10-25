# Script olay bağlama + form oluşturma mekanizması (#4) — ve 2 buton bug'ının sebebi

werp.exe tam Ghidra analizi + force-decompile. Ham `.c` bu klasörde. Statik analiz; çalışma gözlenmedi
ama akış net. Asıl değer: **script tasarımcıda eklenen butonların neden çalışmadığının kesin sebebi.**

## Olay bağlamanın çekirdeği: `SetEventMethod` (AsPascalScriptU, 0x1714b2c)
```
SetEventMethod(engine, AObject, AEventName, AMethodName):
  method adını script proc tablosunda çöz  (engine+0x48 tablosu)   -> local_10
  AObject üstünde AEventName published OLAY property'sini bul       -> iVar2
  EĞER (olay property bulundu) VE (method çözüldü) VE (local_c):
     olay property'sini method'a bağla (RTTI SetMethodProp)
  AKSİ HALDE: SESSİZCE HİÇBİR ŞEY YAPMA (hata yok!)
```
- `ToolButtonAdd` (0x17144b8): butonu oluşturur, Parent=toolbar yapar, caption verir, **sonra
  `SetEventMethod(engine, button, "OnClick", AMethodName)`** çağırır. Yani buton OnClick'i bu yoldan bağlanır.
- `ExecEvent` (0x17141e0): handler'ı **SENKRON** çağırır (asıl invoke 0x1713eb4).
- `GetEvent` (0x1713904): olay adını TMethod'a (Code/Data) çözer (proc tablosundan ya da nesnenin olay property'sinden).

## BUG #1 — "sonradan eklenen butonların fonksiyonları çalışmıyor"
**Sebep:** `SetEventMethod`, method adını **bağlama anında** script proc tablosunda arar. Üç koşulun
**HEPSİ** sağlanmazsa olayı bağlamaz ve **hata vermez** (sessiz). En sık düşülen:
- Handler metodu bağlama anında henüz **derlenmiş/kayıtlı değil** (method adı çözülemiyor → local_10=0), veya
- Method adı yanlış yazılmış / top-level bir `procedure` değil, veya
- Kontrolün o olayı (`OnClick`) **published değil** (iVar2=0).

Sonuç: OnClick `nil` kalır, butona basınca hiçbir şey olmaz — hata da çıkmaz.

**Doğru yazım:**
1. Handler'ı paketin **top-level `procedure`'ü** olarak tanımla (ör. `procedure btnXClick(Sender: TObject);`).
2. `ToolButtonAdd`/`SetEventMethod`'u **kontrol oluştuktan VE handler kayıtlı olduktan sonra** çağır —
   yani formun `OnCreate`/`OnShow` kancasında, handler aynı derlenmiş pakette mevcutken.
3. Butonu bağladıktan *sonra* handler eklemeye/yeniden derlemeye güvenme; "önce bağla sonra yaz" çalışmaz.

## BUG #2 — "açılan formdaki buton ancak formu KAPATARAK çalışıyordu"
**Sebep:** Bazı script olay-dağıtımları **ASENKRON**:
- `PostMessageCalcEvent` (0x17153a4): olayı çözer, `{method, methodB, sender}` paketler ve
  **`PostMessage(engine+0x68 penceresi, 0x1416, ...)`** ile kuyruğa atar — handler mesaj pompası onu
  işleyince çalışır, basıldığı an değil.
- `AsDesignerForm.FormShow` (0x10e9acc): gösterilince **`PostMessage(hWnd, 0x1400, 0, 0)`** atar.

`AsFormCreate` ile açılan form **modal** gösterildiğinde modal döngü kendi girdisini işler ama dağıtım
penceresine (engine+0x68) atılan `0x1416`/`0x1400` WM_USER mesajları modal döngü bitene kadar
pompalanmaz → handler **ancak form kapanınca** çalışmış gibi görünür. (Senin gözlemin birebir bu.)

**Doğru yazım:**
- Buton işini **doğrudan OnClick** ile bağla (SetEventMethod → ExecEvent **senkron** yolu); calc/posted
  olaya güvenme.
- Form bir diyalogsa: `button1` formu **kapatsın** (ModalResult ver) ve asıl işi **çağıran tarafta**,
  `ShowModal` döndükten sonra yap (zaten çalışan workaround bu). İşin form açıkken olması gerekiyorsa
  formu **modalsız** göster.

## Tasarım-zamanı tarafı (K_ScriptDesignerU)
- `AddDesignerScriptMethodName` (0x10b5de8): tasarımcıda bir kontrolün olayına method atayınca
  (kontrol, olay, method_adı) eşlemesini bir dataset'e yazar (yoksa Append).
- `GetDesignerScriptMethodName` (0x10b5b60): kayıtlı eşlemeyi okur.
- `Dsn_SetEventValue`/`Dsn_GetEventValue`: property inspector'ın olay sekmesi.
- `KontroltoEvent`: "Yeni Sekme/Action Ekle" sağ-tık menüsü.
Bunlar sadece **tasarım anında** eşlemeyi saklar; runtime'da `SetEventMethod` yukarıdaki kurallarla bağlar.

## Pratik özet
"Script'te buton ekle çalışsın" → handler top-level procedure + kontrol oluştuktan sonra OnClick bağla
(senkron). "Açılan formda buton" → doğrudan OnClick; modal ise kapat+çağırana dön. Bkz. `script-api-tam.md`.
