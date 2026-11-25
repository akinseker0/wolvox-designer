# -*- coding: utf-8 -*-
"""
uretimtumgen.py — TEK BUTONDA TÜM SÜREÇ: Servis fişinden Üretim Reçetesi + NATIVE fiili ÜRETİM.

AYRI paket (çalışan recetegen/uretimyapgen paketlerine DOKUNMAZ). Buton: "Receteyle Uret".
Native üretim şablonu CANLI MERT DB'den birebir çıkarıldı (BASIT_URETIM BLKODU=53 "bardak"):

Genel "üretilsin mi?" onayı YOK (müşteri isteği: her tıklamada sormasın). Yalnızca MÜKERRER
üretim uyarısı var (aynı servis için 2. kez üretimde "zaten üretildi, emin misiniz?" sorar).
Tek tıkta:
  1) RECETE (yoksa): BASIT_URETIM DURUMU=1, RECETE_TIPI=1, HESAP='TL' + BASIT_URETIMHR
     (MALIYET_TIPI=5, FIYATI=son alış, DOVIZ_KURU=1, BIRIM_CARPANI=1). Aynı mamulde reçete varsa YENİDEN
     açmaz, mevcudu kullanır. → Üretim Reçetesi listesinde görünür.
  2) ÜRETİM-OLAY: BASIT_URETIM DURUMU=4 (RECETE_TIPI=NULL), URETIM_KODU benzersiz, BLRECETEKODU=reçete,
     S_URETIM_MIKTARI/S_NET_URETILEN=mamul mik, S_BRM_*=birim maliyet, S_TPL_*=toplam maliyet,
     S_URETIM_TARIHI=now, ENTEGRASYON_YAPILDI=1 + BASIT_URETIMHR. → **Üretim Takip raporuna düşer**
     (rapor WHERE DURUMU IN(3,4,5,6)).
  3) STOKHR (ENTEGRASYON='BUR_'+<üretim BLKODU>, native format): MAMUL giriş (TUTAR_TURU=1, KPB_GMIK,
     fiyat=toplam malzeme maliyeti/mamul) + her MALZEME çıkış (TUTAR_TURU=2, KPB_CMIK, fiyat=son alış).
     STOKHR_ONINSERT trigger'ı maliyet/bakiyeyi işler. Hareketler üretime bağlı → Wolvox'tan geri alınır.

Maliyet = son alış (STOKHR son giriş). TR locale: AsString virgülü → Dot; sayı NumF; tek tırnak → EscQ.
NOT: Native ayrıca korumalı SP'ler (ISTATISTIKAYARLA_2 / STOK_ALIS_FIYATI_DEGISTIR) çağırır (kaynak NULL,
okunamadı) — bu sürüm onları çağırmaz; stok/reçete/üretim-kaydı/maliyet işler, istatistik önbelleği farklı
hesaplanabilir. CANLI TEST stok/fişinde doğrulanmalı.
"""
from __future__ import annotations

_GENEL = (
"function EscQ(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = '''' then r := r + '''''' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function Dot(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = ',' then r := r + '.' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function NumF(x: Extended): string;\r\n"
"begin\r\n"
"  Result := Dot(FormatFloat('0.######', x));\r\n"
"end;\r\n\r\n"
"function Zp(s: string; n: Integer): string;\r\n"
"begin\r\n"
"  Result := s;\r\n"
"  while Length(Result) < n do Result := '0' + Result;\r\n"
"end;\r\n\r\n"
# BUR uretim evrak no: native gibi FATURAFISSAYAC(SAYACTIPI='BUR')'tan sayac tanimini DINAMIK oku
# -> 'BUR' + sifir-dolgu(NewKodu('SAYAC_BUR_'+blkodu+'_GEN'), basamak) + sonek ( or. BUR00018).
"function BurEvrakNo: string;\r\n"
"var sq: TDataSet; blk, onek, sonek: string; bsm: Integer;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, COALESCE(BASINA_EKLE,'''') ONEK, COALESCE(BASAMAK_SAYISI,5) BSM, COALESCE(SONUNA_EKLE,'''') SONEK FROM FATURAFISSAYAC WHERE SAYACTIPI=''BUR''');\r\n"
"  if (sq = nil) or sq.IsEmpty then Exit;\r\n"
"  blk := sq.FieldByName('BLKODU').AsString;\r\n"
"  onek := sq.FieldByName('ONEK').AsString;\r\n"
"  sonek := sq.FieldByName('SONEK').AsString;\r\n"
"  bsm := sq.FieldByName('BSM').AsInteger;\r\n"
"  Result := onek + Zp(IntToStr(NewKodu(Wolvox_DB, 'SAYAC_BUR_' + blk + '_GEN', 1)), bsm) + sonek;\r\n"
"end;\r\n\r\n"
"function SonAlis(bbb: string): Extended;\r\n"
"var q: TDataSet;\r\n"
"begin\r\n"
"  Result := 0;\r\n"
"  if bbb = '' then Exit;\r\n"
"  q := QueryCreate(Wolvox_DB, 'SELECT COALESCE(MAX(KPB_FIYATI),0) FY FROM STOKHR WHERE BLSTKODU=' + bbb + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR WHERE BLSTKODU=' + bbb + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('FY').AsFloat;\r\n"
"end;\r\n\r\n"
# acik = ACIKLAMA (uretilen mamul adi, tum satirlarda ayni); cari = servisin CARIKODU'su (rapor ticari unvani
# CARI'yi SH.CARIKODU ile cekiyor -> uretim cikis/giris hareketlerinde servis carisi gorunur).
"procedure StokHr(giris: Boolean; blst, acik, mikS, fyS, tutS, depo, ent, sube, evrak, cari: string);\r\n"
"var cols: string;\r\n"
"begin\r\n"
"  if giris then cols := 'KPB_GMIK,KPB_GTUT,KPB_GMIK_M,KPB_GFYT_M'\r\n"
"  else cols := 'KPB_CMIK,KPB_CTUT,KPB_CMIK_M,KPB_CFYT_M';\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,TUTAR_TURU,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"    + cols + ',DEPO_ADI,ENTEGRASYON,EVRAK_NO,SUBE_KODU,CARIKODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + blst + ',CURRENT_TIMESTAMP,'\r\n"
"    + IntToStr(Ord(giris = False) + 1) + ','\r\n"  # giris->1, cikis->2
"    + '''' + EscQ(acik) + ''','\r\n"  # ACIKLAMA = uretilen mamul (tum satirlarda)
"    + mikS + ',' + mikS + ',' + fyS + ',' + tutS + ','\r\n"
"    + mikS + ',' + tutS + ',' + mikS + ',' + fyS + ','\r\n"
"    + '''' + EscQ(depo) + ''','\r\n"
"    + '''' + EscQ(ent) + ''','\r\n"
"    + '''' + EscQ(evrak) + ''','\r\n"  # EVRAK_NO = BUR000xx (native format)
"    + '''' + EscQ(sube) + ''','\r\n"
"    + '''' + EscQ(cari) + ''',1,0,''SERVIS'',CURRENT_TIMESTAMP)');\r\n"  # CARIKODU = servis carisi
"end;\r\n\r\n"
# Malzeme BASIT_URETIMHR satiri (hem recete hem uretim icin; mas=BLMASKODU)
"procedure UrHrEkle(mas, blst, stkod, stad, birim, mikS, fyS, depo: string; sira: Integer);\r\n"
"begin\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO BASIT_URETIMHR (BLKODU,BLMASKODU,BLSTKODU,STOKKODU,STOK_ADI,MIKTARI,TOPLAM_MIKTAR,BIRIMI,BIRIMI_2,BIRIM_CARPANI,DEPO_ADI,SIRA_NO,MALIYET_TIPI,HESAP,DOVIZ_KURU,FIYATI,KPB_FIYATI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIMHR_GEN', 1)) + ',' + mas + ',' + blst + ','\r\n"
"    + '''' + EscQ(stkod) + ''',''' + EscQ(stad) + ''','\r\n"
"    + mikS + ',' + mikS + ',''' + EscQ(birim) + ''',''' + EscQ(birim) + ''',1,'\r\n"
"    + '''' + EscQ(depo) + ''',' + IntToStr(sira) + ',5,''TL'',1,' + fyS + ',' + fyS + ')');\r\n"
"end;\r\n\r\n"
# ITEM 1 (reset fix): butonu frm uzerinden LOKAL bul + bu fisin uretilmis olup olmadigina gore caption/ikon ayarla.
# ServisHr_Ds.AfterOpen'dan cagrilir -> YENI FIS / fis gezince DETAY yeniden acilir -> buton tazelenir (form kapatmaya
# gerek yok). Yeni/bos fiste SERVIS_NO='' -> uretildi=False -> 'Receteyle Uret'. GLOBAL YOK (frm = DataSet.Owner).
# !! Servis_Ds.AfterScroll/AfterInsert HOOKLANMAZ: onlarin NATIVE handler'i var (Servis_DsAfterScroll/AfterInsert
#    master-detail'i yeniler); SetEventMethod ezince ServisHr_Ds acilamiyor ("closed dataset"). ServisHr_Ds.AfterOpen
#    ise formda BOS (native handler yok) -> ezmek guvenli + her detay aciliminda (fis degis/yeni fis) ateslenir.
"procedure UretBtnRefresh(frm: TObject);\r\n"
"var tb, b: TObject; srv: TDataSet; q: TDataSet; sn: string; uretildi: Boolean;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  tb := TComponent(frm).FindComponent('ToolBar1');\r\n"
"  b := nil;\r\n"
"  if tb <> nil then b := TComponent(tb).FindComponent('btnRecUret');\r\n"
"  if b = nil then b := TComponent(frm).FindComponent('btnRecUret');\r\n"
"  if b = nil then Exit;\r\n"
"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"  sn := '';\r\n"
"  if srv <> nil then begin try sn := srv.FieldByName('SERVIS_NO').AsString; except end; end;\r\n"
"  uretildi := False;\r\n"
"  if sn <> '' then\r\n"
"  begin\r\n"
"    try\r\n"
"      q := QueryCreate(Wolvox_DB, 'SELECT MAX(URETIM_KODU) UK FROM BASIT_URETIM WHERE DURUMU=4 AND URETIM_KODU LIKE ''SRVU' + sn + '-%''');\r\n"
"      if (q <> nil) and (not q.IsEmpty) and (q.FieldByName('UK').AsString <> '') then uretildi := True;\r\n"
"    except end;\r\n"
"  end;\r\n"
"  try\r\n"
"    if uretildi then begin TToolButton(b).Caption := 'URETILDI'; TToolButton(b).ImageIndex := 68; end\r\n"
"    else begin TToolButton(b).Caption := 'Receteyle Uret'; TToolButton(b).ImageIndex := 211; end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
"procedure ServisHr_AfterOpen(DataSet: TDataSet);\r\n"
"begin\r\n"
"  try UretBtnRefresh(TComponent(DataSet).Owner); except end;\r\n"
"end;\r\n\r\n"
"procedure Btn_RecUret_Click(Sender: TObject);\r\n"
"var frm: TObject; det: TDataSet; srv: TDataSet; q: TDataSet;\r\n"
"    servisNo, sube, depo, ent, recBL, prBL, uretimKodu, evrakNo, cari, acikMamul: string;\r\n"
"    mBlst, mAdi, mBirim, mMikS, tmS, bmS: string;\r\n"
"    mMik, fy, tut, toplamMly, birimMly, mik: Extended;\r\n"
"    blstM, sadM, mikMS: string; sira: Integer;\r\n"
"    tb2, b2: TObject;\r\n"
"begin\r\n"
"  { Native 'Basit Uretim > Yeni Uretim Yap' yetkisi yoksa buton da uretmesin.\r\n"
"    Admin Program Kullanim Yetkileri'nden kullaniciyi kisitlar; buton otomatik uyar. }\r\n"
"  if not YetkiKontrol('WO_URT_YNT_BST_URT_ISL_YN_URT_YP_NRM', True) then\r\n"
"  begin MesajBilgi('Uretim yetkiniz yok. Yoneticinizle gorusun.', nil); Exit; end;\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if det = nil then begin MesajBilgi('Servis urun listesi (ServisHr_Ds) bulunamadi.', nil); Exit; end;\r\n"
"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"  servisNo := ''; sube := ''; cari := '';\r\n"
"  if (srv <> nil) and (not srv.IsEmpty) then begin servisNo := srv.FieldByName('SERVIS_NO').AsString; sube := srv.FieldByName('SUBE_KODU').AsString; cari := srv.FieldByName('CARIKODU').AsString; end;\r\n"
"  det.First;\r\n"
"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
"  if det.Eof then begin MesajBilgi('Fiste stok urunu yok.', nil); Exit; end;\r\n"
"  mBlst := det.FieldByName('BLSTKODU').AsString;\r\n"
"  mAdi  := det.FieldByName('STOK_ADI').AsString;\r\n"
"  mBirim := det.FieldByName('BIRIMI').AsString;\r\n"
"  mMik  := det.FieldByName('MIKTARI').AsFloat; if mMik = 0 then mMik := 1;\r\n"
"  mMikS := NumF(mMik);\r\n"
"  depo := det.FieldByName('DEPO_ADI').AsString;\r\n"
"  if depo = '' then begin q := QueryCreate(Wolvox_DB, 'SELECT DEPO_ADI FROM STOK WHERE BLKODU=' + mBlst); if (q <> nil) and (not q.IsEmpty) then depo := q.FieldByName('DEPO_ADI').AsString; end;\r\n"
"  if depo = '' then begin q := QueryCreate(Wolvox_DB, 'SELECT DEPO_ADI FROM DEPO WHERE AKTIF=1 ORDER BY DEPO_ADI'); if (q <> nil) and (not q.IsEmpty) then depo := q.FieldByName('DEPO_ADI').AsString; end;\r\n"
"  det.Next;\r\n"
"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
"  if det.Eof then begin det.First; MesajBilgi('En az 2 stok urunu gerekli (1 mamul + malzeme).', nil); Exit; end;\r\n"
# MUKERRER URETIM KONTROLU: bu servis icin zaten DURUMU=4 uretim varsa SOR (kullanici 2026-11-25:
# "uretilmis fis degisiklik icin tekrar acildiginda buton URETILDI'de kaldigi icin tekrar uretmiyor;
#  tiklaninca 'daha once uretildi' diye sorsun, Evet denirse tekrar uretilsin"). Hayir -> cik (mukerrer olmaz).
"  if servisNo <> '' then\r\n"
"  begin\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT MAX(URETIM_KODU) UK FROM BASIT_URETIM WHERE DURUMU=4 AND URETIM_KODU LIKE ''SRVU' + EscQ(servisNo) + '-%''');\r\n"
"    if (q <> nil) and (not q.IsEmpty) and (q.FieldByName('UK').AsString <> '') then\r\n"
"    begin\r\n"
"      if MesajYESNO('Bu servis fisi daha once uretildi. Tekrar uretilsin mi?', 0, 0) <> 6 then begin det.First; Exit; end;\r\n"
"    end;\r\n"
"  end;\r\n"
# NOT: Ilk uretimde onay YOK (direkt uretir); SADECE zaten uretilmis fiste "tekrar uretilsin mi?" sorulur.
# toplam maliyet (son alis) hesapla
"  toplamMly := 0;\r\n"
"  det.First; while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next; det.Next;\r\n"
"  while not det.Eof do begin\r\n"
"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"    begin\r\n"
"      mik := det.FieldByName('MIKTARI').AsFloat; if mik = 0 then mik := 1;\r\n"
"      toplamMly := toplamMly + mik * SonAlis(det.FieldByName('BLSTKODU').AsString);\r\n"
"    end;\r\n"
"    det.Next;\r\n"
"  end;\r\n"
"  if mMik > 0 then birimMly := toplamMly / mMik else birimMly := toplamMly;\r\n"
"  tmS := NumF(toplamMly); bmS := NumF(birimMly);\r\n"
# RECETE: mamul icin mevcut recete varsa kullan, yoksa olustur
"  recBL := '';\r\n"
# REUSE: SADECE HESAP='TL' recete yeniden kullan. Eski KPB recete (DURUMU=1 ama HESAP='KPB') listede
# GORUNMEZ (liste WHERE HESAP='TL'); HESAP'i filtrelemezsek onu reuse edip yeni TL recete olusturmayiz.
"  q := QueryCreate(Wolvox_DB, 'SELECT MAX(BLKODU) BK FROM BASIT_URETIM WHERE BLSTKODU=' + mBlst + ' AND DURUMU=1 AND HESAP=''TL''');\r\n"
"  if (q <> nil) and (not q.IsEmpty) and (q.FieldByName('BK').AsString <> '') then recBL := q.FieldByName('BK').AsString;\r\n"
"  if recBL = '' then\r\n"
"  begin\r\n"
"    recBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_GEN', 1));\r\n"
"    ExecSQL(Wolvox_DB,\r\n"
"      'INSERT INTO BASIT_URETIM (BLKODU,BLSTKODU,RECETE_TIPI,DURUMU,URETIM_KODU,URETIM_TANIMI,MIKTARI,HESAP,DEPO_ADI,KAYIT_TARIHI,ENTEGRASYON_YAPILDI,STOK_BLOKE) VALUES ('\r\n"
"      + recBL + ',' + mBlst + ',1,1,'\r\n"
"      + '''SRVR' + EscQ(servisNo) + '-' + recBL + ''',''' + EscQ(mAdi) + ''','\r\n"
"      + mMikS + ',''TL'',''' + EscQ(depo) + ''',CURRENT_TIMESTAMP,0,0)');\r\n"
"    sira := 0;\r\n"
"    det.First; while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next; det.Next;\r\n"
"    while not det.Eof do begin\r\n"
"      if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"      begin sira := sira + 1; blstM := det.FieldByName('BLSTKODU').AsString;\r\n"
"        UrHrEkle(recBL, blstM, det.FieldByName('STOKKODU').AsString, det.FieldByName('STOK_ADI').AsString, det.FieldByName('BIRIMI').AsString, Dot(det.FieldByName('MIKTARI').AsString), NumF(SonAlis(blstM)), depo, sira);\r\n"
"      end;\r\n"
"      det.Next;\r\n"
"    end;\r\n"
"  end;\r\n"
# URETIM-OLAY: DURUMU=4, S_ alanlari
"  prBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_GEN', 1));\r\n"
"  uretimKodu := 'SRVU' + servisNo + '-' + prBL;\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO BASIT_URETIM (BLKODU,BLSTKODU,DURUMU,URETIM_KODU,URETIM_TANIMI,MIKTARI,HESAP,KAYIT_TARIHI,BLRECETEKODU,'\r\n"
"    + 'S_URETIM_MIKTARI,S_NET_URETILEN,S_FIRE_MIKTARI,S_FIRE_ORANI,'\r\n"
"    + 'S_BRM_MAMUL_MALIYETI,S_BRM_MAMUL_FIRE_MLY,S_BRM_DIGER_MALIYETLER,S_BRM_ARA_MALIYET,S_BRM_TOPLAM_MALIYET,S_BRM_URETIM_FIREMLYT,'\r\n"
"    + 'S_TPL_MAMUL_MALIYETI,S_TPL_MAMUL_FIRE_MLY,S_TPL_DIGER_MALIYETLER,S_TPL_FIRE_MALIYETI,S_TPL_TOPLAM_MALIYET,'\r\n"
"    + 'S_URETIM_TARIHI,S_URETIM_ACIKLAMA,ENTEGRASYON_YAPILDI,STOK_BLOKE,SUBE_ORTAK,DEPO_ADI,KAYDEDEN) VALUES ('\r\n"
"    + prBL + ',' + mBlst + ',4,'\r\n"
"    + '''' + EscQ(uretimKodu) + ''',''' + EscQ(mAdi) + ''','\r\n"
"    + mMikS + ',''TL'',CURRENT_TIMESTAMP,' + recBL + ','\r\n"
"    + mMikS + ',' + mMikS + ',0,0,'\r\n"  # S_URETIM_MIKTARI, S_NET_URETILEN, S_FIRE_MIKTARI, S_FIRE_ORANI
"    + bmS + ',0,0,' + bmS + ',' + bmS + ',0,'\r\n"  # BRM: mamul, fire, diger, ara, toplam, uretim_firemlyt
"    + tmS + ',0,0,0,' + tmS + ','\r\n"  # TPL: mamul, fire, diger, fire_maliyeti, toplam
"    + 'CURRENT_TIMESTAMP,'\r\n"
"    + '''' + EscQ(mAdi) + ' uretimi'',1,0,0,''' + EscQ(depo) + ''',''SERVIS'')');\r\n"
"  ent := 'BUR_' + prBL;\r\n"
"  evrakNo := BurEvrakNo;\r\n"  # tum satirlar ayni evrak no'yu paylasir (native gibi)
"  acikMamul := mAdi + ' uretimi';\r\n"  # ACIKLAMA: uretilen mamul (tum STOKHR satirlarinda)
# uretim malzemeleri (HR) + STOKHR cikis
"  sira := 0;\r\n"
"  det.First; while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next; det.Next;\r\n"
"  while not det.Eof do begin\r\n"
"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"    begin\r\n"
"      sira := sira + 1; blstM := det.FieldByName('BLSTKODU').AsString; sadM := det.FieldByName('STOK_ADI').AsString;\r\n"
"      mik := det.FieldByName('MIKTARI').AsFloat; if mik = 0 then mik := 1; mikMS := NumF(mik);\r\n"
"      fy := SonAlis(blstM); tut := mik * fy;\r\n"
"      UrHrEkle(prBL, blstM, det.FieldByName('STOKKODU').AsString, sadM, det.FieldByName('BIRIMI').AsString, mikMS, NumF(fy), depo, sira);\r\n"
"      StokHr(False, blstM, acikMamul, mikMS, NumF(fy), NumF(tut), depo, ent, sube, evrakNo, cari);\r\n"
"    end;\r\n"
"    det.Next;\r\n"
"  end;\r\n"
"  StokHr(True, mBlst, acikMamul, mMikS, bmS, tmS, depo, ent, sube, evrakNo, cari);\r\n"
"  det.First;\r\n"
# ITEM 3: uretim yapildi -> SERVIS.STOKHRK_ISLE=0 (Kaydet'te stok hareketine ISLEMESIN; BUR_ ile cift dusme olmasin).
# Tik normalde ACIK kalir; sadece uretimde dusurulur. Bellekte Edit; kullanicinin Kaydet'i persist eder.
"  if srv <> nil then\r\n"
"  begin\r\n"
"    try srv.Edit; srv.FieldByName('STOKHRK_ISLE').AsInteger := 0; except end;\r\n"
"  end;\r\n"
# ITEM 1: BUTONU DOGRUDAN (lokal, frm uzerinden) guncelle -> global gUretBtn'e guvenme (AFTER<->GENEL global
# paylasimi belirsiz). Butonu toolbar'da/formda bul, caption+ikon degistir.
"  tb2 := TComponent(frm).FindComponent('ToolBar1');\r\n"
"  b2 := nil;\r\n"
"  if tb2 <> nil then b2 := TComponent(tb2).FindComponent('btnRecUret');\r\n"
"  if b2 = nil then b2 := TComponent(frm).FindComponent('btnRecUret');\r\n"
"  if b2 <> nil then begin try TToolButton(b2).Caption := 'URETILDI'; TToolButton(b2).ImageIndex := 68; except end; end;\r\n"
# Mesaj YOK (kullanici istegi: direkt uretsin). Uretim bitti -> buton 'URETILDI' = gorsel geri bildirim.
"end;"
)


def _after(toolbar: str = "ToolBar1", img: int = 211) -> str:
    return (
        f"var tb: TObject; b: TObject; srv: TDataSet; det: TDataSet; q: TDataSet; sn: string; uretildi: Boolean;\r\n"
        f"begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        f"  if tb = nil then Exit;\r\n"
        f"  b := TComponent(tb).FindComponent('btnRecUret');\r\n"
        f"  if b = nil then b := TComponent(Sender).FindComponent('btnRecUret');\r\n"
        f"  if b = nil then\r\n"
        f"  begin\r\n"
        f"    b := ToolButtonAdd(tb, 'Btn_RecUret_Click', 'Receteyle Uret');\r\n"
        f"    if b <> nil then TComponent(b).Name := 'btnRecUret';\r\n"
        f"  end;\r\n"
        f"  if b = nil then Exit;\r\n"
        f"  TToolButton(b).ImageIndex := {img};\r\n"
        # ITEM 1: OnActivate'te uretildi tespiti -> TANIDA reopen'i (fis raporundan girince) BU SAGLADI.
        # Local srv + QueryCreate; tumunu try/except'e aldim ki hata OnActivate'i bozmasin. (Owner/hook YOK - calismadi.)
        f"  srv := TDataSet(TComponent(Sender).FindComponent('Servis_Ds'));\r\n"
        f"  sn := '';\r\n"
        f"  if srv <> nil then\r\n"
        f"  begin\r\n"
        f"    try sn := srv.FieldByName('SERVIS_NO').AsString; except end;\r\n"
        f"  end;\r\n"
        f"  uretildi := False;\r\n"
        f"  if sn <> '' then\r\n"
        f"  begin\r\n"
        f"    try\r\n"
        f"      q := QueryCreate(Wolvox_DB, 'SELECT MAX(URETIM_KODU) UK FROM BASIT_URETIM WHERE DURUMU=4 AND URETIM_KODU LIKE ''SRVU' + sn + '-%''');\r\n"
        f"      if (q <> nil) and (not q.IsEmpty) and (q.FieldByName('UK').AsString <> '') then uretildi := True;\r\n"
        f"    except\r\n"
        f"    end;\r\n"
        f"  end;\r\n"
        f"  try\r\n"
        f"    if uretildi then\r\n"
        f"    begin\r\n"
        f"      TToolButton(b).Caption := 'URETILDI';\r\n"
        f"      TToolButton(b).ImageIndex := 68;\r\n"
        f"    end\r\n"
        f"    else\r\n"
        f"    begin\r\n"
        f"      TToolButton(b).Caption := 'Receteyle Uret';\r\n"
        f"      TToolButton(b).ImageIndex := {img};\r\n"
        f"    end;\r\n"
        f"  except\r\n"
        f"  end;\r\n"
        # ITEM 1 (reset fix): ServisHr_Ds.AfterOpen'a kanca -> YENI FIS / fis gezince detay yeniden acilir, buton
        # tazelenir (form kapatmaya gerek kalmadan). OnActivate yeni fiste ATESLEMEDIGI icin tek basina yetmiyordu.
        # !! Servis_Ds.AfterScroll/AfterInsert EZILMEZ (native handler'lari master-detail'i yeniliyor -> closed dataset).
        # ServisHr_Ds.AfterOpen formda BOS -> guvenli.
        f"  det := TDataSet(TComponent(Sender).FindComponent('ServisHr_Ds'));\r\n"
        f"  if det <> nil then\r\n"
        f"  begin\r\n"
        f"    try SetEventMethod(det, 'AfterOpen', 'ServisHr_AfterOpen'); except end;\r\n"
        f"  end;\r\n"
    )


def generate(form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1") -> dict:
    """Tek buton: Servis fişi → Üretim Reçetesi + NATIVE üretim-olay (takibe düşer) + STOKHR (BUR_).
    AYRI paket — recetegen / uretimyapgen paketlerine dokunmaz."""
    return {"genel_script": _GENEL, "after_script": _after(toolbar),
            "form_cls": form_cls, "handler": "Btn_RecUret_Click", "button": "btnRecUret"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis->Recete+Native Uretim tek buton (takibe duser, BUR_ entegrasyon)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
