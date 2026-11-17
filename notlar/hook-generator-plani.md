---
name: hook-generator-plani
description: "Ertelenmiş: genel 'hook generator' planı — tek komutla (form+bileşen+olay+öncesi/sonrası+kod) lisanssız .asspack üretmek; data büyük ölçüde hazır, 2 analiz eksik"
metadata:
  node_type: memory
  type: project
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-16T08:41:35.780Z
---

**Kullanıcı kararı (2026-11-16): ERTELENDİ ("şimdilik kalsın"). Çözemediğimiz bir işte
işe yarayacaksa KULLANICIYA HATIRLAT.**

**Ne:** Diğer *gen.py üreteçlerinin genel hali. Tek çağrı →
`hook(form, bilesen, olay, tip=before/after, kod, genel_script?)` → native kancayı gömülü
lisanssız .asspack. Tek pakette birden çok kanca. Kapsadığı desenler: form OnStart (kurulum),
dataset BeforePost/BeforeInsert/BeforeDelete (doğrula/durdur + Abort), mevcut buton/action
OnClick/OnExecute'a ekleme, field OnChange.

**Ne zaman HATIRLAT:** Kullanıcı "şu forma/butona/olaya şunu tak", "şu kaydı durdur/araya gir",
ya da tek-seferlik bir gen.py'nin karşılamadığı yeni bir hook isteği getirdiğinde → "bunu hook
generator ile tekrarlanabilir yapabiliriz" diye hatırlat.

**Data durumu (hepsi OFFLINE, lisans engeline bağlı DEĞİL):**
- ✅ TPF0 ScriptEventStore düzeni çözüldü: CompBaseName=form, altında N tane
  `[BileşenAdı][EventName][Before/After kod]` kaydı (örnek: Sevk paketi → `CariBul`+OnExecute,
  `IQGrap1`+OnClick). GENELSCRIPT=global var bloğu (0x06/0x0c), CLASSLIST=derlenmiş bileşen ID listesi.
- ✅ Araçlar: wolvox_paket.py (encode/decode, _patch_*), `satisizinnativegen.py` bir vakayı
  template-klonlayarak zaten üretiyor (GENELSCRIPT+Before+After swap, KORUMA=0).
- ⚠️ EKSİK (data değil, 1 tur offline analiz): (1) **CLASSLIST semantiği** — başka bileşen
  hedeflenince ID listesini doğru üretmek; (2) **sıfırdan N-kayıt TPF0 koleksiyon çerçevesi**
  (şu an sadece mevcut template yamalanıyor). Çözülmüş örneklerden çıkarılabilir.
- Şimdi yapılabilir: **template-tabanlı** generator (yaygın şekiller, ~%90 vaka). Tam serbest
  için yukarıdaki 2 analiz gerek.

**Generator'a GÖMÜLECEK taşınabilirlik kuralları (kullanıcı: "her müşteri/DB'de şema değişmeden"):**
- SQL FB+MSSQL uyumlu (CONTAINING→LIKE, FIRST/SKIP→TOP, ||→+, generator→NewKodu). Bkz [[mssql-uyumu]].
- Alan adı SABİTLEME → `GetParamsValue('ALAN','vars')` + Özel Alan (OZELALANTANIM); müşteri-ID'leri
  runtime etikete göre çöz. Çakışma olmaz, şema bozulmaz. Bkz [[aselsan-efatura-cozuldu]].
- KORUMA=0 lisanssız ([[asspack-lisanssiz-varsayilan]]).
- Kısıt: bileşen/form adları müşteri-bağımsız ama **sürüm-bağımlı** (majör werp güncellemesi sonrası test).

Bkz [[ozellestirme-pipeline]], [[wolvox-designer-automation]].
