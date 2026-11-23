# -*- coding: utf-8 -*-
"""
toplufaturagen.py — TOPLU ABONELİK FATURASI üreteci (AKINSOFT "Toplu Fatura" görseli esinli).

AMAÇ: Abonelik usulü çalışan (asansör bakımı, güvenlik, temizlik vb.) aynı cariye düzenli, sabit
tutarlı fatura kesen firmalar için — cari kartına ÖZEL ALANLARLA abonelik bilgisi işaretlenir, sonra
TEK TUŞLA tüm abone carilere o dönemin faturası toplu kesilir.

HOST: TF_CariKartlarF (Cari Kartları listesi). ToolBar1'e "Toplu Abonelik Faturası" butonu eklenir
(OnActivate, idempotent). Butona basınca: abone cariler bir TListBox'ta dönem + tutarla listelenir
(bu dönem zaten kesilmiş olanlar [KESILMIS] işaretlenip atlanır) -> "Toplu Fatura Baslat" -> her
cariye FATURA + FATURAHR kesilir.

CARİ KARTINA GEREKLİ ÖZEL ALANLAR (Tanimlar->Ozel Alan, MODUL=CARI):
  - BASLIK "Abonelik Tutari"  (Ondalikli Sayi)  -> donemlik birim fiyat, KDV HARIC. >0 ise cari abonedir.
  - BASLIK "Abonelik Stok Kodu" (Metin)         -> faturalanacak STOK.STOKKODU VEYA HIZMET.OZEL_KODU.
  - BASLIK "Abonelik Aciklamasi" (Metin, ops.)  -> fatura/satir aciklamasi (bos ise "Abonelik Faturasi: <donem>").
Alanlar BASLIK'tan otomatik cozulur (OZELALANTANIM_<BLKODU>), Cari_Q.FindField ile SADECE CARI'de olani
secilir -> sabit alan adina/numaraya bagimli degil, tasinabilir. Alan yoksa buton uyarir, is yapmaz.

KALEM STOK MU HIZMET MI (kullanici "stok da olabilir hizmet de olabilir" dedi -> kalem bazinda otomatik):
  - Kod STOK.STOKKODU'de bulunursa  -> FATURAHR.BLSTKODU dolu, stok satiri; STOKHRK_ISLE=1 (stok cikisi islenir).
  - Kod HIZMET.OZEL_KODU'de bulunursa -> FATURAHR.BLHZMKODU dolu, hizmet satiri; STOKHRK_ISLE=0 (stok hareketi YOK).
  - CARI BORC (CARIHR) her iki durumda da islenir. KDV orani STOK/HIZMET kartindan okunur.
  - Kod iki yerde de yoksa cari atlanir (hata sayilir).

FATURA MODELI: faturagen.py'nin CANLI-dogrulanmis FATURA/FATURAHR/CARIHR/STOKHR INSERT deseni (fatura no
FATURAFISSAYAC SAYACTIPI='SF' sayacindan; GM_ENTEGRASYON=0, DOVIZ_KULLAN=0, EFATURA_DURUM=0). Fark: kaynak
servis fisi degil, CARI + ozel alanlar; satir STOK veya HIZMET olabilir. Geri alma: faturayi sil (CARIHR/
STOKHR de gider). MUKERRER KORUMA: FATURA.OZEL_KODU='ABF'+<yyyyaa>; ayni donem ayni cariye 2. fatura kesilmez.

SQL FB+MSSQL uyumlu (FIRST/TOP/CONTAINING yok). Script cp1254 -> Turkce basliklar (I/i, s) guvenli.
"""
from __future__ import annotations

# ---------------------------------------------------------------------------
# Yardimci fonksiyonlar (faturagen ile ayni): tirnak kacis, ondalik nokta, sayi bicim, sifir-dolgu.
_HELP = (
"function EscQF(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = '''' then r := r + '''''' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function DotF(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = ',' then r := r + '.' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function NumF(x: Extended): string;\r\n"
"begin\r\n"
"  Result := DotF(FormatFloat('0.####', x));\r\n"
"end;\r\n\r\n"
"function Zp(s: string; n: Integer): string;\r\n"
"begin\r\n"
"  Result := s;\r\n"
"  while Length(Result) < n do Result := '0' + Result;\r\n"
"end;\r\n\r\n"
)

# ---------------------------------------------------------------------------
# CARI ozel alanini BASLIK'tan coz: OZELALANTANIM_<BLKODU>, SADECE Cari_Q'da (CARI) kolonu olani sec.
# Birden fazla BASLIK varyanti denenir (I/i, bosluk). ds = Cari_Q dataset'i.
_OZELBUL = (
"function OzelAlanBulCari(ds: TDataSet; t: string): string;\r\n"
"var q: TDataSet; fn: string;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  if ds = nil then Exit;\r\n"
"  try\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE COALESCE(AKTIF,1)=1 AND BASLIK=''' + EscQF(t) + ''' ORDER BY BLKODU');\r\n"
"    if q <> nil then begin q.First; while not q.Eof do begin fn := 'OZELALANTANIM_' + q.FieldByName('BLKODU').AsString; if ds.FindField(fn) <> nil then begin Result := fn; Exit; end; q.Next; end; end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
"function AbnAlan(ds: TDataSet; t1, t2: string): string;\r\n"
"begin\r\n"
"  Result := OzelAlanBulCari(ds, t1);\r\n"
"  if (Result = '') and (t2 <> '') then Result := OzelAlanBulCari(ds, t2);\r\n"
"end;\r\n\r\n"
)

# ---------------------------------------------------------------------------
# Tek cariye fatura kesen fonksiyon. q (abone cari sorgusu) o cariye konumlu; sayac bilgisi parametreyle gelir.
# Donus: 1=kesildi, 0=kod bulunamadi (atlandi). Mukerrer kontrol cagiran tarafta yapilir.
_KES = (
"function AboneFaturaKes(q: TDataSet; sayacBL, onek, sonek, seri, donem, marker: string; bsm: Integer): Integer;\r\n"
"var crBL, crKod, unvan, adsoy, sube, vno, vdai, ili, ilce, tel, stkKod, acik: string;\r\n"
"    sq: TDataSet; isHizmet: Boolean; stBL, stAdi, birim, depo: string;\r\n"
"    tutar, kdv, ara, kdvt, kdvli: Extended;\r\n"
"    ftBL, hrBL, faturaNo, shI, blstV, blhzV, acikF: string;\r\n"
"begin\r\n"
"  Result := 0;\r\n"
"  crBL   := q.FieldByName('BLKODU').AsString;\r\n"
"  crKod  := q.FieldByName('CARIKODU').AsString;\r\n"
"  unvan  := q.FieldByName('TICARI_UNVANI').AsString;\r\n"
"  adsoy  := q.FieldByName('ADI_SOYADI').AsString;\r\n"
"  sube   := q.FieldByName('SUBE').AsString;\r\n"
"  vno    := q.FieldByName('VNO').AsString;\r\n"
"  vdai   := q.FieldByName('VDAI').AsString;\r\n"
"  ili    := q.FieldByName('ILI').AsString;\r\n"
"  ilce   := q.FieldByName('ILCE').AsString;\r\n"
"  tel    := q.FieldByName('TEL').AsString;\r\n"
"  stkKod := q.FieldByName('STK').AsString;\r\n"
"  acik   := q.FieldByName('ACK').AsString;\r\n"
"  tutar  := q.FieldByName('TUT').AsFloat;\r\n"
# --- Kalem STOK mu HIZMET mi? ---
"  isHizmet := False; stBL := ''; stAdi := ''; birim := ''; depo := ''; kdv := 0;\r\n"
"  sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, STOK_ADI, COALESCE(BIRIMI,'''') BR, COALESCE(KDV_ORANI,0) KDV, COALESCE(DEPO_ADI,'''') DP FROM STOK WHERE STOKKODU=''' + EscQF(stkKod) + '''');\r\n"
"  if (sq <> nil) and (not sq.IsEmpty) then\r\n"
"  begin\r\n"
"    stBL := sq.FieldByName('BLKODU').AsString; stAdi := sq.FieldByName('STOK_ADI').AsString;\r\n"
"    birim := sq.FieldByName('BR').AsString; kdv := sq.FieldByName('KDV').AsFloat; depo := sq.FieldByName('DP').AsString;\r\n"
"  end else\r\n"
"  begin\r\n"
"    sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, ADI, COALESCE(BIRIMI,'''') BR, COALESCE(KDV_ORANI,0) KDV FROM HIZMET WHERE OZEL_KODU=''' + EscQF(stkKod) + '''');\r\n"
"    if (sq <> nil) and (not sq.IsEmpty) then\r\n"
"    begin\r\n"
"      isHizmet := True; stBL := sq.FieldByName('BLKODU').AsString; stAdi := sq.FieldByName('ADI').AsString;\r\n"
"      birim := sq.FieldByName('BR').AsString; kdv := sq.FieldByName('KDV').AsFloat;\r\n"
"    end;\r\n"
"  end;\r\n"
"  if stBL = '' then Exit;\r\n"  # kod ne stokta ne hizmette -> atla
# --- Tutarlar (tutar = KDV haric birim fiyat; miktar 1) ---
"  ara := tutar; kdvt := tutar * kdv / 100.0; kdvli := tutar + kdvt;\r\n"
"  if isHizmet then begin shI := '0'; blstV := '0'; blhzV := stBL; end\r\n"
"  else begin shI := '1'; blstV := stBL; blhzV := '0'; end;\r\n"
"  if acik <> '' then acikF := acik else acikF := 'Abonelik Faturasi: ' + donem;\r\n"
# --- Fatura no (sayac) ---
"  ftBL := IntToStr(NewKodu(Wolvox_DB, 'FATURA_GEN', 1));\r\n"
"  faturaNo := onek + Zp(IntToStr(NewKodu(Wolvox_DB, 'SAYAC_SF_' + sayacBL + '_GEN', 1)), bsm) + sonek;\r\n"
# --- FATURA (satis; cari borc ISLE; stok sadece stok kaleminde ISLE; OZEL_KODU=marker mukerrer icin) ---
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO FATURA (BLKODU,FATURA_DURUMU,BLCRKODU,CARIKODU,TICARI_UNVANI,ADI_SOYADI,FATURA_NO,TARIHI,VADESI,KAYIT_TARIHI,'\r\n"
"    + 'BLSAYACKODU,FATURA_SERI,ACIKLAMA,OZEL_KODU,'\r\n"
"    + 'VERGI_NO,VERGI_DAIRESI,ILI,ILCESI,TEL1,'\r\n"
"    + 'KDV_ORANI,CARIHRK_ISLE,STOKHRK_ISLE,GM_ENTEGRASYON,DOVIZ_KULLAN,EFATURA_DURUM,SILINDI,IPTAL,FATURA_TIPI,KAYDEDEN,SUBE_KODU,'\r\n"
"    + 'TOPLAM_ALT_KPB,TOPLAM_ARA_KPB,TOPLAM_KDV_KPB,TOPLAM_GENEL_KPB,HESAPLANAN_KDV_KPB,MIKTAR1_TOPLAM,MIKTAR2_TOPLAM) VALUES ('\r\n"
"    + ftBL + ',1,' + crBL + ','\r\n"
"    + '''' + EscQF(crKod) + ''','\r\n"
"    + '''' + EscQF(unvan) + ''','\r\n"
"    + '''' + EscQF(adsoy) + ''','\r\n"
"    + '''' + EscQF(faturaNo) + ''','\r\n"
"    + 'CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,'\r\n"
"    + sayacBL + ','\r\n"
"    + '''' + EscQF(seri) + ''','\r\n"
"    + '''' + EscQF(acikF) + ''','\r\n"
"    + '''' + EscQF(marker) + ''','\r\n"
"    + '''' + EscQF(vno) + ''','\r\n"
"    + '''' + EscQF(vdai) + ''','\r\n"
"    + '''' + EscQF(ili) + ''','\r\n"
"    + '''' + EscQF(ilce) + ''','\r\n"
"    + '''' + EscQF(tel) + ''','\r\n"
"    + NumF(kdv) + ',1,' + shI + ',0,0,0,0,0,1,''ABONELIK'','\r\n"
"    + '''' + EscQF(sube) + ''','\r\n"
"    + NumF(ara) + ',' + NumF(ara) + ',' + NumF(kdvt) + ',' + NumF(kdvli) + ',' + NumF(kdvt) + ',1,1)');\r\n"
# --- FATURAHR (tek satir; stok VEYA hizmet) ---
"  hrBL := IntToStr(NewKodu(Wolvox_DB, 'FATURAHR_GEN', 1));\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO FATURAHR (BLKODU,BLFTKODU,BLSTKODU,BLHZMKODU,STOKKODU,STOK_ADI,BIRIMI,BIRIMI_2,MIKTARI,MIKTARI_2,BIRIM_CARPANI,'\r\n"
"    + 'KPB_FIYATI,KPB_KDV_HARICFY,KPB_IND_FIYAT,KPB_ARA_TUTAR,KPB_IND_TUTAR,KDV_ORANI,KDV_TUTARI,'\r\n"
"    + 'KPB_TOPLAM_TUTAR,KPB_KDVLI_TUTAR,DEPO_ADI,SIRA_NO,KDV_DURUMU) VALUES ('\r\n"
"    + hrBL + ',' + ftBL + ',' + blstV + ',' + blhzV + ','\r\n"
"    + '''' + EscQF(stkKod) + ''','\r\n"
"    + '''' + EscQF(stAdi) + ''','\r\n"
"    + '''' + EscQF(birim) + ''','\r\n"
"    + '''' + EscQF(birim) + ''','\r\n"
"    + '1,1,1,'\r\n"
"    + NumF(tutar) + ',' + NumF(tutar) + ',' + NumF(tutar) + ',' + NumF(ara) + ',' + NumF(ara) + ',' + NumF(kdv) + ',' + NumF(kdvt) + ','\r\n"
"    + NumF(ara) + ',' + NumF(kdvli) + ','\r\n"
"    + '''' + EscQF(depo) + ''',1,0)');\r\n"
# --- CARIHR (cari borc) ---
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO CARIHR (BLKODU,BLCRKODU,EVRAK_NO,TARIHI,VADESI,ACIKLAMA,ENTEGRASYON,KPB_BTUT,ISLEM_TURU,FATURA_DURUMU,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'CARIHR_GEN', 1)) + ',' + crBL + ','\r\n"
"    + '''' + EscQF(faturaNo) + ''',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,'\r\n"
"    + '''Abonelik: ' + EscQF(donem) + ' ' + EscQF(stAdi) + ''','\r\n"
"    + '''FTO_' + ftBL + ''',' + NumF(kdvli) + ',9,1,0,''ABONELIK'',CURRENT_TIMESTAMP)');\r\n"
# --- STOKHR (stok cikisi) SADECE stok kaleminde ---
"  if not isHizmet then\r\n"
"    ExecSQL(Wolvox_DB,\r\n"
"      'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,EVRAK_NO,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"      + 'KPB_CMIK,KPB_CTUT,KPB_CMIK_M,KPB_CFYT_M,CARIKODU,DEPO_ADI,BIRIM_2,ENTEGRASYON,BLFHKODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"      + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + stBL + ',CURRENT_TIMESTAMP,'\r\n"
"      + '''' + EscQF(faturaNo) + ''','\r\n"
"      + '''Abonelik: ' + EscQF(stAdi) + ''','\r\n"
"      + '1,1,' + NumF(tutar) + ',' + NumF(ara) + ','\r\n"
"      + '1,' + NumF(ara) + ',1,' + NumF(tutar) + ','\r\n"
"      + '''' + EscQF(crKod) + ''','\r\n"
"      + '''' + EscQF(depo) + ''','\r\n"
"      + '''' + EscQF(birim) + ''','\r\n"
"      + '''FT_' + ftBL + ''',' + hrBL + ',1,0,''ABONELIK'',CURRENT_TIMESTAMP)');\r\n"
"  Result := 1;\r\n"
"end;\r\n\r\n"
)

# ---------------------------------------------------------------------------
# Ana buton handler'i: ozel alanlari coz, abone carileri cek, TListBox onizleme + onay, dongu ile kes.
_HANDLER = (
"procedure Btn_TopluAbonelik_Click(Sender: TObject);\r\n"
"var frm: TObject; cq: TDataSet; q: TDataSet; sq: TDataSet;\r\n"
"    aTut, aStk, aAck, donem, marker, sql, selExpr, ozet: string;\r\n"
"    sayacBL, onek, sonek, seri: string; bsm: Integer;\r\n"
"    dt: TDateTime; yy, mm, dd: Word;\r\n"
"    adet, atlanan, kesilen, hatali, zv, gosterilen: Integer; topTut: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then begin MesajBilgi('Form bulunamadi.', nil); Exit; end;\r\n"
"  cq := TDataSet(TComponent(frm).FindComponent('Cari_Q'));\r\n"
# --- Ozel alanlari coz ---
"  aTut := AbnAlan(cq, 'Abonelik Tutari', 'Abonelik Tutarı');\r\n"
"  aStk := AbnAlan(cq, 'Abonelik Stok Kodu', '');\r\n"
"  aAck := AbnAlan(cq, 'Abonelik Aciklamasi', 'Abonelik Açıklaması');\r\n"
"  if (aTut = '') or (aStk = '') then begin MesajBilgi('Cari kartinda ozel alanlar tanimli degil.' + Chr(13) + Chr(10) + 'Gerekli: \"Abonelik Tutari\" (Ondalikli) ve \"Abonelik Stok Kodu\" (Metin).' + Chr(13) + Chr(10) + 'Tanimlar -> Ozel Alan (MODUL=CARI) menusunden olusturun.', nil); Exit; end;\r\n"
# --- Donem (yyyyaa) + mukerrer marker ---
"  dt := GetServerDate(Wolvox_DB); DecodeDate(dt, yy, mm, dd);\r\n"
"  donem := IntToStr(yy) + Zp(IntToStr(mm), 2);\r\n"
"  marker := 'ABF' + donem;\r\n"
# --- Abone cari sorgusu (aciklama alani varsa onu, yoksa bos sabit) ---
"  if aAck <> '' then selExpr := 'COALESCE(' + aAck + ','''')' else selExpr := 'CAST('''' AS VARCHAR(100))';\r\n"
"  sql := 'SELECT BLKODU, CARIKODU, COALESCE(TICARI_UNVANI,'''') TICARI_UNVANI, COALESCE(ADI_SOYADI,'''') ADI_SOYADI, '\r\n"
"       + 'COALESCE(SUBE_KODU,'''') SUBE, COALESCE(VERGI_NO,'''') VNO, COALESCE(VERGI_DAIRESI,'''') VDAI, '\r\n"
"       + 'COALESCE(ILI,'''') ILI, COALESCE(ILCESI,'''') ILCE, COALESCE(TEL1,'''') TEL, '\r\n"
"       + 'COALESCE(' + aTut + ',0) TUT, COALESCE(' + aStk + ','''') STK, ' + selExpr + ' ACK '\r\n"
"       + 'FROM CARI WHERE COALESCE(SILINDI,0)=0 AND COALESCE(' + aStk + ','''')<>'''' AND COALESCE(' + aTut + ',0)>0 '\r\n"
"       + 'ORDER BY TICARI_UNVANI';\r\n"
"  q := QueryCreate(Wolvox_DB, sql);\r\n"
"  if (q = nil) or q.IsEmpty then begin MesajBilgi('Abonelik tanimli cari bulunamadi.' + Chr(13) + Chr(10) + '(\"Abonelik Tutari\">0 ve \"Abonelik Stok Kodu\" dolu cari yok.)', nil); Exit; end;\r\n"
# --- Satis fatura sayaci (SAYACTIPI=SF) ---
"  sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, COALESCE(BASINA_EKLE,'''') ONEK, BASAMAK_SAYISI BSM, COALESCE(SONUNA_EKLE,'''') SONEK, COALESCE(FATURA_SERI,'''') SERI FROM FATURAFISSAYAC WHERE SAYACTIPI=''SF''');\r\n"
"  if (sq = nil) or sq.IsEmpty then begin MesajBilgi('Satis fatura sayaci (SAYACTIPI=SF) bulunamadi; fatura no uretilemiyor.', nil); Exit; end;\r\n"
"  sayacBL := sq.FieldByName('BLKODU').AsString; onek := sq.FieldByName('ONEK').AsString;\r\n"
"  sonek := sq.FieldByName('SONEK').AsString; seri := sq.FieldByName('SERI').AsString;\r\n"
"  bsm := sq.FieldByName('BSM').AsInteger;\r\n"
# --- Onizleme (METIN) + onay. TListBox/modal script motorunda null pointer verdi -> kanitli MesajYESNO. ---
"  adet := 0; atlanan := 0; topTut := 0; gosterilen := 0; ozet := '';\r\n"
"  q.First;\r\n"
"  while not q.Eof do\r\n"
"  begin\r\n"
"    zv := SQLCalistir1(Wolvox_DB, 'SELECT COUNT(*) FROM FATURA WHERE BLCRKODU=' + q.FieldByName('BLKODU').AsString + ' AND FATURA_DURUMU=1 AND COALESCE(SILINDI,0)=0 AND COALESCE(IPTAL,0)=0 AND OZEL_KODU=''' + marker + '''', 0);\r\n"
"    if zv > 0 then atlanan := atlanan + 1\r\n"
"    else\r\n"
"    begin\r\n"
"      adet := adet + 1; topTut := topTut + q.FieldByName('TUT').AsFloat;\r\n"
"      if gosterilen < 25 then begin ozet := ozet + '- ' + q.FieldByName('TICARI_UNVANI').AsString + '  (' + NumF(q.FieldByName('TUT').AsFloat) + ')' + Chr(13) + Chr(10); gosterilen := gosterilen + 1; end;\r\n"
"    end;\r\n"
"    q.Next;\r\n"
"  end;\r\n"
"  if adet = 0 then begin MesajBilgi('Bu donem (' + donem + ') icin kesilecek yeni fatura yok (hepsi kesilmis ya da abone cari yok).', nil); Exit; end;\r\n"
"  if gosterilen < adet then ozet := ozet + '... ve ' + IntToStr(adet - gosterilen) + ' cari daha' + Chr(13) + Chr(10);\r\n"
"  if MesajYESNO(ozet + Chr(13) + Chr(10) + 'Donem ' + donem + ': ' + IntToStr(adet) + ' cariye KDV haric toplam ' + NumF(topTut) + ' tutarinda fatura kesilecek.' + Chr(13) + Chr(10) + IntToStr(atlanan) + ' cari bu donem zaten kesilmis (atlanacak).' + Chr(13) + Chr(10) + Chr(13) + Chr(10) + 'Devam edilsin mi?', 0, 0) <> 6 then Exit;\r\n"
# --- Kesim dongusu (mukerrer tekrar kontrol edilir) ---
"  kesilen := 0; hatali := 0; q.First;\r\n"
"  while not q.Eof do\r\n"
"  begin\r\n"
"    zv := SQLCalistir1(Wolvox_DB, 'SELECT COUNT(*) FROM FATURA WHERE BLCRKODU=' + q.FieldByName('BLKODU').AsString + ' AND FATURA_DURUMU=1 AND COALESCE(SILINDI,0)=0 AND COALESCE(IPTAL,0)=0 AND OZEL_KODU=''' + marker + '''', 0);\r\n"
"    if zv = 0 then\r\n"
"    begin\r\n"
"      if AboneFaturaKes(q, sayacBL, onek, sonek, seri, donem, marker, bsm) = 1 then kesilen := kesilen + 1 else hatali := hatali + 1;\r\n"
"    end;\r\n"
"    q.Next;\r\n"
"  end;\r\n"
"  MesajBilgi(IntToStr(kesilen) + ' adet abonelik faturasi olusturuldu (donem ' + donem + ').' + Chr(13) + Chr(10) + IntToStr(hatali) + ' cari atlandi (stok/hizmet kodu bulunamadi).' + Chr(13) + Chr(10) + 'Satis Faturalari ekranindan goruntuleyip duzenleyebilir, e-fatura kesebilirsiniz.', nil);\r\n"
"end;\r\n"
)

_GENEL = _HELP + _OZELBUL + _KES + _HANDLER

# ---------------------------------------------------------------------------
# OnActivate: toolbar'a butonu ekle (idempotent). ImageIndex 249 = belge ikonu.
def _after(toolbar: str = "ToolBar1", button: str = "btnTopluAbonelik",
           caption: str = "Toplu Abonelik Faturasi", img: int = 249) -> str:
    return (
        "var tb: TObject; b: TObject;\r\n"
        "begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        "  if tb = nil then Exit;\r\n"
        f"  b := TComponent(tb).FindComponent('{button}');\r\n"
        f"  if b = nil then b := TComponent(Sender).FindComponent('{button}');\r\n"
        "  if b = nil then\r\n"
        "  begin\r\n"
        f"    b := ToolButtonAdd(tb, 'Btn_TopluAbonelik_Click', '{caption}');\r\n"
        f"    if b <> nil then TComponent(b).Name := '{button}';\r\n"
        "  end;\r\n"
        f"  if b <> nil then TToolButton(b).ImageIndex := {img};\r\n"
    )


def generate(form_cls: str = "TF_CariKartlarF", toolbar: str = "ToolBar1") -> dict:
    """Toplu Abonelik Faturasi: cari listesine buton; abone carilere donemlik toplu fatura."""
    return {"genel_script": _GENEL, "after_script": _after(toolbar=toolbar),
            "form_cls": form_cls, "handler": "Btn_TopluAbonelik_Click", "button": "btnTopluAbonelik",
            "caption": "Toplu Abonelik Faturasi"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() ciktisindan .asspack uretir. Varsayilan LISANSSIZ (bos LISANS/PCUSER), KORUMA=0."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Toplu Abonelik Faturasi (cari ozel alanlarindan donemlik toplu satis faturasi)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )


if __name__ == "__main__":
    import os, sys, re
    WG = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, WG)
    import wolvox_paket as wp
    TPL = os.path.join(WG, "template_buton.asspack")   # KORUMA=0, lisanssiz, duz GENELSCRIPT store
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "toplu_abonelik_faturasi.asspack")
    build_package(generate(), out, template_path=TPL,
                  paket_adi="Toplu Abonelik Faturasi")
    full = wp.decode_asspack_full(out)
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", wp.decode_asspack(out)["xml"])
    allscr = wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("FORM  :", full["form_cls"], "| EventName:", full["scripts"].get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert "Btn_TopluAbonelik_Click" in allscr, "handler eksik"
    assert "AboneFaturaKes" in allscr and "OzelAlanBulCari" in allscr, "yardimci fonksiyonlar eksik"
    assert "INSERT INTO FATURA " in allscr and "INSERT INTO FATURAHR " in allscr, "fatura INSERT eksik"
    assert "INSERT INTO CARIHR " in allscr and "INSERT INTO STOKHR " in allscr, "cari/stok hareket eksik"
    assert "BLHZMKODU" in allscr, "hizmet kalemi destegi eksik"
    assert "OZEL_KODU" in allscr and "marker" in allscr, "mukerrer koruma eksik"
    assert "MesajYESNO" in allscr, "onay (MesajYESNO) eksik"
    assert "TListBox" not in allscr and "ShowModal" not in allscr and "TForm.Create" not in allscr, "TListBox/TForm/ShowModal kaldirilmali (script motorunda null pointer veriyor)"
    assert "AsGenel1" not in allscr, "AsGenel1 bu kapsamda derlenmez"
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek).")
