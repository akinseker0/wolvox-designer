---
name: wolvox-script-engine-gotchas
description: Wolvox Pascal Script motorunda int/int TAM SAYI bölmesi tuzağı ve grid kar-giriş çözümü
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-10T12:13:22.852Z
---

Wolvox (werp.exe) Pascal Script motoru `tamsayı / tamsayı` işlemini **tam sayı bölmesi** yapar: `50 / 100 = 0`, `100 / 100 = 1`, `200 / 100 = 2`. Belirti: yüzdeyle oran hesaplarken "100/200 çalışır, 50 çalışmaz" (ya da kuruşlar kırpılır). **Çözüm:** en az bir operandı `Extended` yap veya `/ 100.0` yaz → ondalık bölme. Para/kuruş ve yüzde hesabı yapan HER üreçte bunu uygula.

Grid'de elle sayı girişi (ör. Kar %) için kalıcı reçete — servis grid'inde CANLI çözüldü, commit 06bbe8f ([[wolvox-designer-automation]]):
- **Tampon alan:** FK/doğrulamalı alan KULLANMA (BLPAKETKODU gibi; geçersiz sayıyı 0'a düşürür). Ayrıca **native grid kolonu OLAN serbest alan da kullanma** (EKBILGI_1/2/3 gibi) → o native kolon girilen değeri KOPYALAR/gösterir. **EKBILGI_4** uygun: serbest, kullanılmıyor, native kolonu gizlenebilir. Yazmadan önce alanın serviste BOŞ olduğundan emin ol (muhasebe/FK alanları dolu gelebilir).
- **Tetik:** `OnColExit` (hücreden çıkışta AYNI SATIRDA + commit sonrası doğru değer). OnColEnter yanlış satırda okur; OnCellClick commit öncesi okur.
- **DÜZENLENEBİLİR eklenen kolonu native giriş kolonlarının ARASINA koyma** (fiyat öncesi gibi) → kar/fiyat değişiminden sonra yeni stok eklerken stok-giriş akışı bozulur ("stok gelmiyor"). Kolonu **grid'in EN SONUNA** koy (GridColumnAdd'e Index verme). Salt-görüntü kolonlar (Maliyet/Kalan) araya girebilir, sorun sadece DÜZENLENEBİLİR olanda.
- **Native kolonları script'le yeniden sıralama** (TColumn.Index ile EKBILGI_1'i taşımak gibi) de stok-girişini bozar → yapma; kullanıcı grid'in kendi "görünümü kaydet"iyle sıralasın.
- **EnsureKarCols'u (kolon yeniden-ekleme) sadece BLSTKODU dolu satırda çağır** → boş/yeni satırda kolon oynatma stok getirmeye karışır.
- **Native OnColExit'i biz alınca** elle fiyat değişiminde native toplam-hesabı gitmez → yalnızca KPB_FIYATI hücresinden çıkınca `ds.Post` (başka kolonlardan çıkışta Post stok-eklemeyi bozar).
- **Kolon kaybı** (stok seçince grid reload): BLSTKODU dolu satırda eksik kolonları yeniden ekle; varlık ayracı native kolonu olmayan `ANA_STOKKODU`.
- Teşhiste `MesajBilgi` ile okunan alan değerini göstermek kör denemeyi bitirir.
- Servis grid'i de `TASRXDBGrid`; yine de GridColumnAdd/GriddeAlanBulCol(TDBGrid(...)) çalışıyor.

## GÜNCELLEME (2026-11-18): grid kar/maliyet/kalan kolonu için EN İYİ reçete = ÖZEL ALAN (native kolon)
Yukarıdaki "tampon alan = EKBILGI_4" ve "düzenlenebilir kolon EN SONDA kalmalı" sınırları **synth (GridColumnAdd)
kolon** içindi. **Özel Alan (OZELALANTANIM) ile çözüldü** (fatura faturakargen + servis gridkargen, CANLI OK, commit f6a84bf):
- Kar%/Maliyet/Kalan'ı müşteri `OZELALANTANIM` özel alanı yapar (BASLIK 'Kar %'/'Maliyet'/'Kalan Mik.', SATIR tablosuna).
  Script `OzelAlanBul` ile BAŞLIK'tan bulur (`OZELALANTANIM_<BLKODU>`; çok-satır + `ds.FindField` guard → fatura/servis
  karışmaz, farklı müşteride farklı numarada da çalışır). **Alan adını gömmeye gerek yok** — başlıkla bulunur.
- Bu kolonlar NATIVE olduğu için: başlık doğru (BAŞLIK), **fiyatın yanına ALINABİLİR** (eski "en sonda kalmalı" sınırı
  YOK), renk/sıra "Görünümü Kaydet" ile native kalıcı (bkz [[grid-gorunum-agr-md5]] GÜNCELLEME). Maliyet/Kalan ReadOnly
  (üzerine OnDrawColumnCell çizer), Kar% düzenlenebilir. Özel alan yoksa eski synth yedeğe düşer (ANA_STOKKODU/BLPAKETKODU/EKBILGI_4).
- **Kâr AsFloat ile oku** (`ds.FieldByName(gKarAlan).AsFloat`), `StrToIntDef` DEĞİL → ondalık kâr (12,5) çalışır, locale (virgül/nokta) derdi yok.
- **EKBILGI_4 yedeğine DİKKAT:** müşterinin başka paketi (ör. başarı servis→teklif aktarımı) EKBILGI_1..4'ü kopyalıyorsa
  EKBILGI_4 tampon çakışır → o müşteride özel alan kullan (EKBILGI yedeğine düşme). Çakışma denetimi: diğer paketlerin
  grid `OnDrawColumnCell`/`OnColExit`/`OnCellClick`'i KULLANIP kullanmadığına bak (SetEventMethod son-yazan-kazanır).
- **Özel alan .asspack/script ile OLUŞTURULAMAZ** (ayrı alt sistem; `CreateField` sadece runtime alan, DB kolonu değil;
  ham SQL DDL önerilmez). Tek seferlik elle tanım (Tanımlar → Özel Alan). Bkz [[native-ogeyi-ele-gecirme-vs-ozel-alan]].

## ÇÜRÜTÜLDÜ — "bir paket yalnızca TEK olaya hook'lanabilir" YANLIŞMIŞ
Önceki "tek-hook sınırı" iddiası YANLIŞ çıktı: asıl sebep AFTER-format hatasıydı (çıplak-try + fazladan-dış-end; bkz "★ EN KRİTİK AFTER-FORMAT"). **DOĞRU: AFTER'ta İKİ `SetEventMethod` DERLENİR ve ÇALIŞIR** — çalışan çözüm (tekkalemmodugen.py, commit 10cb7d2, CANLI OK) AFTER'ta Hr_Q.AfterOpen + AsWinButton2.OnClick'i birlikte kancalıyor. Dolayısıyla "İptal=tek kalem, Faturalandır=normal" KURULDU. (GENEL yordam İÇİNDE SetEventMethod ayrı — o hâlâ doğrulanmadı, gerekmedi.)

## ÇÜRÜTÜLDÜ — "global var + birden fazla yordam derlenmiyor" YANLIŞMIŞ
Bu da AFTER-format hatasından gelen sahte bir sonuçtu. **DOĞRU: top-level `var gTek: Boolean` globali + İKİ yordam (Hr_FirstGated + OnToggle) DERLENİR ve ÇALIŞIR** (tekkalemmodugen.py, CANLI OK). Shared state için top-level global KULLANILABİLİR. (Eski probe2/48/53/63 başarısızlıkları AFTER-format hatasıydı, global+multiproc DEĞİL.)

## ★ EN KRİTİK AFTER-FORMAT KURALI (çok turluk kök neden — çalışan paketle byte-diff ile KESİN bulundu)
Motor, OnActivate **AfterScript**'in sonuna otomatik **`End;` EKLER** (wolvox_paket.py satır 176 notu: "olay gövdesi: 'begin <ifadeler>', Compile End; ekler"). Bu yüzden AFTER metni `var <decl>; begin <ifadeler>` biçiminde olmalı ve **dış begin KAPATILMAMALI** — son `end;`'i motor koyar. İki hata AFTER'ı patlatır ("X:1 begin expected", EOF):
1. **AFTER'ın sonuna kendi dış `end;`'ini koymak** → motorun eklediği `End;` ile ÇİFT end → derlenmez.
2. **`if kosul then try ... except end;`** (then'den sonra çıplak try) → derlenmez; **`if kosul then begin try ... except end; end;`** diye begin/end ile sar.
ÇALIŞAN format (fis_faturalandirma_tek_kalem.asspack ile byte-identik, CANLI OK): `var ds: TObject;\r\nbegin\r\n  ds := TComponent(Sender).FindComponent('Hr_Q');\r\n  if ds <> nil then\r\n  begin\r\n    try SetEventMethod(ds, 'AfterOpen', 'Hr_FirstOnly'); except end;\r\n  end;\r\n` — DIKKAT: sonda dış `end;` YOK (motor ekler), if gövdesi begin/end sarılı.
**UYARI — önceki birçok "olmaz" sonucu GEÇERSİZ:** 2025-11-10 oturumunda ~10 paket üst üste "X:1 begin" verdi; kök neden bu AFTER-format hatasıydı (son build'ler hem çıplak-try hem fazladan-dış-end içeriyordu), test edilen özellik DEĞİL. Dolayısıyla şu sonuçlar bu hatayla KİRLENDİ, yeniden test edilmeli (doğru AFTER ile): "bir pakette 2 SetEventMethod olmaz" (build_2hook_test çıplak-try'lıydı), "İptal.OnClick kancalanmıyor" (min_iptal çıplak-try'lıydı), "top-level global + AFTER yazımı olmaz" (oku4 fazladan-dış-end'liydi), "GlobalStore derlenmiyor" (iki_paket2 çıplak-try'lıydı), "Firebird RDB$ context derlenmiyor" (çıplak-try'lıydı), "DataSet.Owner olmaz", "This olmaz". Doğru AFTER ile yeniden kurup kanıtlamadan bunları KESİN sayma. Üretici: scratchpad'de karşılaştırma + BASELINE_ok (C:\Temp\wvx).

## DERLEME TUZAKLARI — olay (AfterScript) script'i (CANLI "X:1 begin expected")
- **Olay script'inden GENEL yordamı DOĞRUDAN ÇAĞIRMA.** AfterScript, GENELSCRIPT yordamlarını yalnız `SetEventMethod(obj,'Event','ProcAdi')` ile string-isimle HOOK'layabilir; `ProcAdi;` diye doğrudan çağırmak derlemiyor ("begin expected"). Çalışan paketler (fisdrmuretim, uretimtumgen) AfterScript'te sadece find+hook yapar. GENEL global DEĞİŞKENLERİ okumak/yazmak OK (`gTek := ...`); API fonksiyonları (MesajYESNO, Chr, QueryCreate, SetEventMethod) OK. Mantığı ya tümüyle AfterScript'e inline koy ya da hooklanan handler'ın içine.
- **`if ... then` sonrasında ÇIPLAK ifade koyma, `begin/end` ile sar.** Özellikle `if c then try ... except end;` DERLENMİYOR → `if c then begin try ... except end; end;`. RemObjects PS `then`den sonra `begin` bekliyor (çıplak try/çoklu ifade "begin expected" verir). Üretirken her `if...then` bloğunu begin/end ile sar.

## BUILDER TUZAĞI — paket açıklaması/metni çapa kelime İÇERMESİN (wolvox_paket.py)
`build_asspack2` alanları TPF0 içinde **çapa adıyla** (`b'AfterScript'`, `b'GENELSCRIPT'`, `b'CompBaseName'`, `b'EventName'`, `b'Description'`) `str.find` ile bulup yamalıyor; `_patch_longstr_after` **ilk** eşleşmeden sonraki `\x0c`'yi hedefler. `Description` (TPF0'da AfterScript+GENELSCRIPT'ten ÖNCE) bu kelimelerden birini içerirse, sonraki patch yanlış alanı bulur. CANLI belirti: description'da "Soru **GENELSCRIPT** yordaminda" yazınca GENEL kodu AfterScript alanına yazıldı → AFTER kayboldu → import'ta **"48:1 begin expected"** derleme hatası. **Kural:** paket_adi/description içinde `GENELSCRIPT`, `AfterScript`, `CompBaseName`, `EventName`, `Description` kelimelerini KULLANMA. Build sonrası doğrula: AfterScript alanı gerçekten AFTER mı (`tpf0.find(b'AfterScript')` sonrası \x0c'yi decode et) + `SetEventMethod` AFTER'da mı. (Kalıcı düzeltme: patcher'ı Description shortstr'ını atlayacak/collection-scope arayacak şekilde sağlamlaştırmak; şimdilik kelimeden kaçın.)

## Veri-bağlı combo'dan SEÇİLEN değeri okuma (CANLI tespit, servis TK_ServisF DBComboFISDRM)
Bir TJvDBComboBox'ın (ör. fiş durumu `DBComboFISDRM` -> `Servis_S.SERVIS_DURUMU`) seçilen değerini script'ten okumak ZOR:
- **`OnChange` anında bağlı alan STALE** — bir ÖNCEKİ değeri verir (datalink flush henüz olmamış). Teslim Edildi(4) seçince field hâlâ 2 okunur. (v1'in "yanlış durumda tetiklenmesi" bundandı.)
- **`GetPropValue(combo,'Text'/'Value'/'ItemIndex',True)` ÇALIŞMIYOR** — üçü de exception (combo RTTI script'e açılmamış). Canlı doğrulandı: hepsi `(err)`.
- **`OnCloseUp` ATEŞLENMİYOR** (SetEventMethod ile takılsa da gelmedi).
- **ÇÖZÜM = `OnExit`**: odak combodan çıkınca veri-bağlı kontrol alanı yazar -> field GÜNCEL. `SetEventMethod(cmb,'OnExit','handler')`, handler'da `Servis_Ds.FieldByName('SERVIS_DURUMU')` doğru (yeni) değeri verir. CANLI OK ([[wolvox-servis-grid-pipeline]] "Teslim Edildi otomatik üretim"). Not: OnExit her odak çıkışında çıkar; "sadece teslim kodunda + mükerrer + onay" guard'larıyla sınırla.
- Kullanıcı-tanımlı durumların kodu KURULUMA GÖRE: `SERVIS_FISDURUMU` (TANIMI=etiket, BLKODU=kod; SERVIS.SERVIS_DURUMU=BLKODU). Gömme, etikete göre çöz: `SELECT BLKODU FROM SERVIS_FISDURUMU WHERE TANIMI CONTAINING '...'`.
- **Özel Alan (OZELALANTANIM)**: Evet/Hayır (VERITIPI=6) = GERÇEK kolon `SERVIS.OZELALANTANIM_<BLKODU>` (SMALLINT); kolon adı=`OZELALANTANIM_`+BLKODU, BLKODU paylaşılan `OZELALANGRUP_GEN`'den, kolonu TRIGGER DEĞİL uygulama açar (grup=OZELALANGRUP MODUL='SERVIS'). AMA checkbox'ı dinamik `TASOzelAlan` konteyneri çiziyor (DataField'a bağlı değil, sekme açılınca geç yaratılıyor) -> script'ten "tıklanınca" güvenilir HOOKLANAMADI. `FindClassToCompList(form,'TWinControl')` kalıtımlı eşliyor (215 kontrol); `FindClassToCompList(form,'TsDBCheckBox')` çalışıyor ama özel-alan kutusu bu listede bağlı görünmedi.
