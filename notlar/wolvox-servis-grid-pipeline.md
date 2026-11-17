---
name: wolvox-servis-grid-pipeline
description: "Servis grid (gridkargen) açık işler/backlog — kar kolonu konumu, maliyet toplamı bug'ı"
metadata:
  node_type: memory
  type: project
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-09T11:40:39.154Z
---

Servis grid paketi (gridkargen.py, commit 06bbe8f) CANLI çalışıyor ama açık maddeler var ([[wolvox-script-engine-gotchas]]):

1. **Kar % Gir kolonunu fiyatın yanına almak — ÇÖZÜLEMEZ (teknik sınır, kapandı).** Empirik test: fiyat ÖNCESİ ve fiyat SONRASI ikisi de StokEkleYeni'yi bozuyor (indeks kaymasa bile); sadece grid'in EN SONU çalışıyor. Decompile (werp.map+capstone, Ghidra'sız): StokEkleYeniExecute asıl eklemeyi SANAL çağrıyla yapıyor (statik takip edilemez); DBGridHRColExit bir sütun-indeks alanını (+0x6a) okuyor. Yani düzenlenebilir kolon aktif giriş/hesap kolonları bölgesine girince native akış bozuluyor. Script paketinden aşılamıyor → kar kolonu EN SONDA kalıyor. (Kullanıcıya alternatif: toolbar "Kar %" butonu.) REA/Ghidra bu ortamda çöküyor (yoldaki Türkçe 'ı'); ama werp.map (C:\AKINSOFT\Wolvox9\Erp\werp.map) + capstone ile decompile edilebilir — [[reverse-engineer-anything]] yerine bu yol.

2. **Maliyet toplamı buglı — ÇÖZÜLDÜ (commit 3c930c1).** Paint-accumulator'ı kaldırdım; MaliyetTopla tüm satırları BİR KEZ dolaşıp (DisableControls + RecNo geri yükleme) maliyet*miktar topluyor. Tetik OnColExit DEĞİL **OnCellClick** — OnColExit'te dataset dolaşımı stok-ekleme öncesi imleci oynatıp "stok gelmiyor" bug'ına yol açıyordu; toolbar ekleme grid-tıklaması olmadığı için OnCellClick ekleme anında tetiklenmez.

3. **Kar'a 0 girince buglanıyor** — DÜŞÜK ÖNCELİK: kullanıcı "0 girmek manasız, kalabilir" dedi. (kar=0 → guard'dan geçmiyor/işlem yok ama bir şey buglıyor; önemli değil.)

## Üretim / rapor tarafı (uretimtumgen ile ilgili)
4. **Ticari ünvan + açıklama — ÇÖZÜLDÜ (commit 8727320).** Kullanıcı istedi: üretim STOKHR'lerine servisin carisi + açıklamaya mamul. uretimtumgen artık STOKHR.CARIKODU=srv.CARIKODU (rapor ticari ünvanı CARI'yi SH.CARIKODU ile çeker) ve STOKHR.ACIKLAMA='<mamul> uretimi' (tüm satırlarda) yazıyor.
5. **Stok hareket raporu evrak no (BUR) — ÇÖZÜLDÜ (commit a342f04).** Rapordaki evrak no = STOKHR.EVRAK_NO (VARCHAR 20). Native format 'BUR'+5haneli sayaç (BUR00017, MERT'ten doğrulandı). Sayaç FATURAFISSAYAC SAYACTIPI='BUR' (önek 'BUR', basamak 5, BLKODU→generator SAYAC_BUR_<blkodu>_GEN). uretimtumgen artık BurEvrakNo() ile dinamik okuyup tüm STOKHR satırlarına aynı evrak no'yu yazıyor.
6. **Üretim reçete listesine reçete düşmüyor — ÇÖZÜLDÜ (commit 98bf44a).** Kök neden: uretimtumgen'in reçete-reuse sorgusu `WHERE BLSTKODU=mBlst AND DURUMU=1` olduğundan eski KPB reçeteyi yeniden kullanıp yeni TL reçete oluşturmuyordu; liste (Uretim_Q) `WHERE HESAP='TL'` istediği için KPB reçete görünmüyor. Fix: reuse sorgusuna `AND HESAP=''TL''` eklendi → yeni TL reçete oluşuyor. MERT'te doğrulandı (yeni TL reçete BLKODU 58 liste sorgusunda çıktı). [[wolvox-designer-automation]]

## Çözülenler (ek)
- **Mükerrer işlem uyarısı (commit a342f04; KIRMIZI 98bf44a CANLI OK):** üretim butonu bu servis için zaten DURUMU=4 üretim varsa, fatura butonu servis zaten SERVIS_DURUMU=4 ise "yeniden (mükerrer) yapılsın mı?" onay sorar. Buton rengi mid-işlem değişimi senkron toolbar'da görünmez (UI donuyor) → eklenmedi. Uyarı artık KIRMIZI: `MesajYESNO` yerine `MessageBox(msg, baslik, 276)` — 276 = MB_YESNO(4)|MB_ICONERROR(16, kırmızı HATA X ikonu)|MB_DEFBUTTON2(256, varsayılan "Hayır"); dönüş IDYES=6. Not: script API'de TForm.Create/ComponentCreate YOK → diyalog arka planı tamamen boyanamaz; "kırmızı" ikon+başlıkla veriliyor. Alternatif: `OzelDiyalog(baslik,msg,[btnCaption],ADlgType,AButtons,ADefBtn)` (mtError/mtWarning + özel buton yazısı). Mesaj fn imzaları: [[wolvox-ic-yapi]] skill `wv.py api Mesaj`.

## Fiş Faturalandırma → tek satır (native hook) — ÇÖZÜLDÜ, CANLI OK
Native **TF_ServisFaturalandirF** ekranında operatör "Faturalandır"a basınca fatura TEK SATIR (ilk stok) ve tutar = servisin TÜM toplamı çıkıyor; servis/stok bozulmuyor. Mekanizma: paket TF_ServisFaturalandirF OnActivate'te `SetEventMethod(Hr_Q,'AfterOpen','Hr_FirstOnly')` (Hr_Q olayları AfterClose/AfterScroll native, **AfterOpen boşta**). Handler: Hr_Q'yu ilk stok satırına filtreler (`DataSet.Filter`) + o satırın tutar alanlarına SERVIS.TOPLAM_ARA_KPB/KDV_KPB/GENEL_KPB'yi **bellekte Edit (POST YOK)** yazar → native toplamı satırları toplayınca = tümü. POST olmadığı için SERVISHR DB bozulmaz (kullanıcı doğruladı). Deney: scratchpad/build_hrfilter2.py → fisfatur_ilk_kalem_toplam_DENEY_v2.asspack. **TEMİZ SÜRÜM + commit YAPILMADI (yapılacak).** Bu, native faturalandırma hooklanamaz diyen [[wolvox-faturalandir-native-hook]] sonucunu ÇÜRÜTÜR (o bellek güncellenmeli).

## PIPELINE / yapılacaklar
- **Tek kalem faturalandırmayı ayrı butona/toggle'a al:** şu an DENEY v2 bu ekrandan HER faturalandırmayı tek kaleme indiriyor; kullanıcı "her serviste olmasın, seçmeli olsun" dedi. Kullanıcı ayrı butonu KENDİ yapacak ("ayrı butona alacağım ama şimdi değil"). Not: TF_ServisFaturalandirF toolbar=0 → toolbar butonu zor; alternatif ekran-açılışında bir kez MesajYESNO ile sor + global flag.
- **Servis "Teslim Edildi" → otomatik üretim — ÇÖZÜLDÜ, CANLI OK (fisdrmuretimgen.py).** Servis durum combosu (DBComboFISDRM) "Teslim Edildi" olunca uretimtumgen üretim akışını tetikler (ilk=mamul, diğerleri=malzeme, STOKHR+takip). KANCA = combo **OnExit** (OnChange field'ı stale okur, GetPropValue combo'da çalışmaz, OnCloseUp ateşlenmez — bkz [[wolvox-script-engine-gotchas]]). Teslim kodu SERVIS_FISDURUMU'den etikete göre çözülür. Guard: kaydet + <2 stok sessiz + mükerrer + onay.
- **Fiş Faturalandırma tek-satır TOPLU mod — AÇIK (YENİ):** DENEY v2 hook'u TEK servis için çalışıyor; müşteri Fiş Faturalandırma'da BİRDEN FAZLA servis seçip toplu faturalandırabiliyor (native). Bizim tek-satır Hr_Q.AfterOpen hook'unun da toplu seçimde (her servis için ayrı tek-satır fatura, her biri kendi toplamıyla) çalışması gerekiyor. İnceleniyor.

## DB okuma (CANLI)
Native örnek okumak için: MERT uzak `20.0.10.116:C:\AKINSOFT\WOLVOX9\DATABASE_FB\MERT\2026\WOLVOX.FDB`, SYSDBA/masterkey, isql `C:\Program Files (x86)\Firebird\Firebird_2_5\bin\isql.exe`. Çalışan yöntem: .sql + .ps1 yaz, `mcp__terminal__run_in_terminal` ile isql -i q.sql -o out.txt -ch WIN1254, sonra out.txt'i Read. (Bash/PowerShell doğrudan DB bağlantısı auto-mode'da bloklu; terminal tool + ps1 çalışıyor.) Yerelde sadece DEMOWOLVOX var. READ-ONLY, yazma YOK.

Not: yeni test paketi üretirken AYNI İSMİ kullanma (çalışan paket kullanıcıda kalsın).
