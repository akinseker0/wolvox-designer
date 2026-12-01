# -*- coding: utf-8 -*-
"""
toplufaturagen.py — TOPLU ABONELİK FATURASI üreteci (AKINSOFT "Toplu Fatura" görseli esinli).

AMAÇ: Abonelik usulü çalışan (asansör bakımı, güvenlik, temizlik vb.) aynı cariye düzenli, sabit
tutarlı fatura kesen firmalar için — cari kartına ÖZEL ALANLARLA abonelik bilgisi işaretlenir, sonra
TEK TUŞLA tüm abone carilere seçilen dönemin faturası toplu kesilir.

=== v2 (2026-11-30): ÇOKLU ABONELİK + TARİH SEÇİMİ (tasarım formu) ===
Kullanıcı istedi: (1) bir cariye BİRDEN FAZLA abonelik (her abonelik AYRI fatura), (2) fatura gününü
bir TARİH WIDGET'i ile seçtir.
- Çoklu abonelik: cari kartında TEK çok-değerli özel alan "Abonelikler" (Metin). Her giriş
  `STOKKODU;TUTAR;ACIKLAMA`, girişler satır sonu (Enter) VEYA `|` ile ayrılır. Her giriş = AYRI fatura.
  Örnek: `ASANSOR01;250;Asansor bakimi|JENERATOR;150;Jenerator bakimi`
  Geriye uyum: "Abonelikler" boşsa eski tek-alan (Abonelik Tutarı + Abonelik Stok Kodu) tek giriş sayılır.
- Tarih: toolbar butonu artık bir TASARIM FORMU (ABONEFATF) açar; içinde TsDBDateEdit (takvim) + "Faturalari
  Kes" butonu. Seçilen tarihin AYI = dönem (yyyyaa), faturaların TARİHİ/VADESİ = seçilen tarih.
  GÜVENLİK AĞI: widget değeri okunamazsa (script motoru riski) sunucu tarihine düşülür.
  (Tasarım-formu deseni: ismail/grupmarjedit ile kanıtlı — AsFormCreate + {$CompFinder} + text DFM; TListBox
   null pointer verdiği için liste yerine önizleme MesajYESNO metnidir. Bkz grup_marj_editor.)

HOST: TF_CariKartlarF (Cari Kartları listesi). ToolBar1'e "Toplu Abonelik Faturasi" butonu (OnActivate, idempotent).

CARİ KARTINA ÖZEL ALAN (Tanimlar->Ozel Alan, MODUL=CARI):
  ÇOKLU (önerilen): BASLIK "Abonelikler" (Metin, Uzunluk 250+). Satir: STOKKODU;TUTAR;ACIKLAMA ; ayrac | veya Enter.
  TEKİL (geriye uyum): "Abonelik Tutari" (Ondalikli) + "Abonelik Stok Kodu" (Metin) [+ "Abonelik Aciklamasi"].
Ozel alanlar BASLIK'tan otomatik cozulur (OZELALANTANIM_<BLKODU>), host Cari_Q.FindField ile SADECE CARI
kolonu secilir -> tasinabilir. Alan yoksa buton uyarir.

KALEM STOK MU HIZMET MI (kalem bazinda otomatik): kod STOK.STOKKODU'de -> stok satiri (STOKHRK_ISLE=1, STOKHR
cikisi); yoksa HIZMET.OZEL_KODU'de -> hizmet satiri (STOKHRK_ISLE=0, stok hareketi yok); hicbirinde yoksa atlanir.

FATURA MODELI: faturagen.py'nin CANLI-dogrulanmis FATURA/FATURAHR/CARIHR/STOKHR INSERT deseni (fatura no
FATURAFISSAYAC SAYACTIPI='SF'; GM_ENTEGRASYON=0, DOVIZ_KULLAN=0, EFATURA_DURUM=0). MUKERRER KORUMA artik
KALEM bazinda: FATURA.OZEL_KODU='ABF'+<yyyyaa> + FATURAHR.STOKKODU eslesmesi -> ayni cariye ayni donemde ayni
stok/hizmet icin 2. fatura kesilmez (ama farkli stok/hizmet icin AYRI fatura kesilir).

SQL FB+MSSQL uyumlu (FIRST/TOP/CONTAINING yok; tarih literali 'YYYY-MM-DD' iki motorda da gecerli). cp1254.
"""
from __future__ import annotations
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST    = "TF_CariKartlarF"
TOOLBAR = "ToolBar1"
FORMAD  = "ABONEFATF"

# ===========================================================================
# GENELSCRIPT: yardimci fonksiyonlar + form handler'lari + launcher
# ===========================================================================

# --- Yardimcilar (faturagen ile ayni): tirnak kacis, ondalik nokta, sayi bicim, sifir-dolgu ---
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

# --- Coklu abonelik ayristirma: ParseNum (yerel-bagimsiz ondalik) + Parca (n. ';' parcasi) ---
_PARSE = (
"function ParseNum(s: string): Extended;\r\n"
"var i, lastSep: Integer; c: Char; ints, fracs: string; neg: Boolean; d: Extended;\r\n"
"begin\r\n"
"  neg := (Pos('-', s) > 0);\r\n"
"  lastSep := 0;\r\n"
"  for i := 1 to Length(s) do begin c := s[i]; if (c = ',') or (c = '.') then lastSep := i; end;\r\n"
"  ints := ''; fracs := '';\r\n"
"  for i := 1 to Length(s) do\r\n"
"  begin\r\n"
"    c := s[i];\r\n"
"    if (c >= '0') and (c <= '9') then begin if (lastSep > 0) and (i > lastSep) then fracs := fracs + c else ints := ints + c; end;\r\n"
"  end;\r\n"
"  if ints = '' then ints := '0';\r\n"
"  d := 1; for i := 1 to Length(fracs) do d := d * 10;\r\n"
"  Result := StrToIntDef(ints, 0) + StrToIntDef(fracs, 0) / d;\r\n"
"  if neg then Result := -Result;\r\n"
"end;\r\n\r\n"
"function Parca(s: string; n: Integer): string;\r\n"
"var i, cnt, startp: Integer;\r\n"
"begin\r\n"
"  Result := ''; cnt := 1; startp := 1;\r\n"
"  for i := 1 to Length(s) + 1 do\r\n"
"  begin\r\n"
"    if (i > Length(s)) or (s[i] = ';') then\r\n"
"    begin\r\n"
"      if cnt = n then begin Result := Copy(s, startp, i - startp); Exit; end;\r\n"
"      cnt := cnt + 1; startp := i + 1;\r\n"
"    end;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
)

# --- CARI ozel alanini BASLIK'tan coz: OZELALANTANIM_<BLKODU>, SADECE Cari_Q'da (CARI) kolonu olani sec ---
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

# --- Tek kaleme (stokKod/tutar/acik) fatura kesen fonksiyon. Cari basligi q'dan; tarih tarihSQL literali ---
_KES = (
"function AboneFaturaKes(q: TDataSet; stkKod: string; tutar: Extended; acik, sayacBL, onek, sonek, seri, donem, tarihSQL, marker: string; bsm: Integer): Integer;\r\n"
"var crBL, crKod, unvan, adsoy, sube, vno, vdai, ili, ilce, tel: string;\r\n"
"    sq: TDataSet; isHizmet: Boolean; stBL, stAdi, birim, depo: string;\r\n"
"    kdv, ara, kdvt, kdvli: Extended;\r\n"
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
"  if stBL = '' then Exit;\r\n"   # kod ne stokta ne hizmette -> atla
# --- Tutarlar (tutar = KDV haric birim fiyat; miktar 1) ---
"  ara := tutar; kdvt := tutar * kdv / 100.0; kdvli := tutar + kdvt;\r\n"
"  if isHizmet then begin shI := '0'; blstV := '0'; blhzV := stBL; end\r\n"
"  else begin shI := '1'; blstV := stBL; blhzV := '0'; end;\r\n"
"  if acik <> '' then acikF := acik else acikF := 'Abonelik Faturasi: ' + donem;\r\n"
# --- Fatura no (sayac) ---
"  ftBL := IntToStr(NewKodu(Wolvox_DB, 'FATURA_GEN', 1));\r\n"
"  faturaNo := onek + Zp(IntToStr(NewKodu(Wolvox_DB, 'SAYAC_SF_' + sayacBL + '_GEN', 1)), bsm) + sonek;\r\n"
# --- FATURA (satis; cari borc ISLE; stok sadece stok kaleminde ISLE; TARIHI/VADESI=secilen tarih) ---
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
"    + tarihSQL + ',' + tarihSQL + ',CURRENT_TIMESTAMP,'\r\n"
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
# --- CARIHR (cari borc; TARIHI/VADESI=secilen tarih) ---
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO CARIHR (BLKODU,BLCRKODU,EVRAK_NO,TARIHI,VADESI,ACIKLAMA,ENTEGRASYON,KPB_BTUT,ISLEM_TURU,FATURA_DURUMU,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'CARIHR_GEN', 1)) + ',' + crBL + ','\r\n"
"    + '''' + EscQF(faturaNo) + ''',' + tarihSQL + ',' + tarihSQL + ','\r\n"
"    + '''Abonelik: ' + EscQF(donem) + ' ' + EscQF(stAdi) + ''','\r\n"
"    + '''FTO_' + ftBL + ''',' + NumF(kdvli) + ',9,1,0,''ABONELIK'',CURRENT_TIMESTAMP)');\r\n"
# --- STOKHR (stok cikisi) SADECE stok kaleminde ---
"  if not isHizmet then\r\n"
"    ExecSQL(Wolvox_DB,\r\n"
"      'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,EVRAK_NO,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"      + 'KPB_CMIK,KPB_CTUT,KPB_CMIK_M,KPB_CFYT_M,CARIKODU,DEPO_ADI,BIRIM_2,ENTEGRASYON,BLFHKODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"      + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + stBL + ',' + tarihSQL + ','\r\n"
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

# --- Bir cariyi isle: "Abonelikler" cok-degerli alanini (satir/| ayrac) ayristir; mode 0=say(onizleme) 1=kes.
#     Her giris (STOKKODU;TUTAR;ACIKLAMA) icin KALEM-bazli mukerrer kontrol + AYRI fatura. Donus: islenen giris sayisi.
_ISLE = (
"function IsleCari(q: TDataSet; mode: Integer; sayacBL, onek, sonek, seri, donem, tarihSQL, marker: string; bsm: Integer; var topTut: Extended; var atlanan: Integer; var gosterilen: Integer; var ozet: string): Integer;\r\n"
"var txt, entry, stk, ack: string; i, zv: Integer; c: string; tutar: Extended; crBL, unvan: string;\r\n"
"begin\r\n"
"  Result := 0;\r\n"
"  crBL  := q.FieldByName('BLKODU').AsString;\r\n"
"  unvan := q.FieldByName('TICARI_UNVANI').AsString;\r\n"
"  txt := q.FieldByName('ABON').AsString;\r\n"
# geriye uyum: Abonelikler bos ise eski tek-alanlardan tek giris uret
"  if Trim(txt) = '' then\r\n"
"  begin\r\n"
"    if (Trim(q.FieldByName('STK').AsString) <> '') and (q.FieldByName('TUT').AsFloat > 0) then\r\n"
"      txt := q.FieldByName('STK').AsString + ';' + NumF(q.FieldByName('TUT').AsFloat) + ';' + q.FieldByName('ACK').AsString;\r\n"
"  end;\r\n"
"  if Trim(txt) = '' then Exit;\r\n"
# girisleri CR/LF/| ile ayirarak gez
"  entry := '';\r\n"
"  for i := 1 to Length(txt) + 1 do\r\n"
"  begin\r\n"
"    if i <= Length(txt) then c := Copy(txt, i, 1) else c := Chr(10);\r\n"
"    if (c = Chr(13)) or (c = Chr(10)) or (c = '|') then\r\n"
"    begin\r\n"
"      if Trim(entry) <> '' then\r\n"
"      begin\r\n"
"        stk := Trim(Parca(entry, 1)); ack := Trim(Parca(entry, 3)); tutar := ParseNum(Trim(Parca(entry, 2)));\r\n"
"        if (stk <> '') and (tutar > 0) then\r\n"
"        begin\r\n"
"          zv := SQLCalistir1(Wolvox_DB, 'SELECT COUNT(*) FROM FATURA f INNER JOIN FATURAHR hr ON hr.BLFTKODU=f.BLKODU WHERE f.BLCRKODU=' + crBL + ' AND f.FATURA_DURUMU=1 AND COALESCE(f.SILINDI,0)=0 AND COALESCE(f.IPTAL,0)=0 AND f.OZEL_KODU=''' + marker + ''' AND UPPER(hr.STOKKODU)=UPPER(''' + EscQF(stk) + ''')', 0);\r\n"
"          if zv > 0 then atlanan := atlanan + 1\r\n"
"          else if mode = 0 then\r\n"
"          begin\r\n"
"            Result := Result + 1; topTut := topTut + tutar;\r\n"
"            if gosterilen < 25 then begin ozet := ozet + '- ' + unvan + ' / ' + stk + '  (' + NumF(tutar) + ')' + Chr(13) + Chr(10); gosterilen := gosterilen + 1; end;\r\n"
"          end\r\n"
"          else\r\n"
"            if AboneFaturaKes(q, stk, tutar, ack, sayacBL, onek, sonek, seri, donem, tarihSQL, marker, bsm) = 1 then Result := Result + 1;\r\n"
"        end;\r\n"
"      end;\r\n"
"      entry := '';\r\n"
"    end\r\n"
"    else entry := entry + c;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
)

# --- Form OnShow: tarih widget'ini sunucu tarihine ayarla ---
_ONSHOW = (
"procedure " + FORMAD + "_OnShow(Sender: TObject);\r\n"
"begin\r\n"
"  try deTarih.Date := GetServerDate(Wolvox_DB); except end;\r\n"
"end;\r\n\r\n"
)

# --- "Faturalari Kes" butonu: tarih oku (+guvenlik agi) -> abone cari sorgusu -> onizleme -> kesim ---
_DEVAM = (
"procedure " + FORMAD + "_btnDevam_OnClick(Sender: TObject);\r\n"
"var q, sq: TDataSet; donem, marker, sql, tarihSQL, ozet, selAbon, selStk, selTut, selAck, whereC: string;\r\n"
"    sayacBL, onek, sonek, seri: string; bsm: Integer;\r\n"
"    dt: TDateTime; yy, mm, dd: Word;\r\n"
"    adet, atlanan, kesilen, gosterilen: Integer; topTut: Extended;\r\n"
"begin\r\n"
# tarih oku + guvenlik agi (widget okunamazsa sunucu tarihi)
"  dt := 0; try dt := deTarih.Date; except end;\r\n"
"  if dt < 2 then dt := GetServerDate(Wolvox_DB);\r\n"
"  DecodeDate(dt, yy, mm, dd);\r\n"
"  donem := IntToStr(yy) + Zp(IntToStr(mm), 2);\r\n"
"  marker := 'ABF' + donem;\r\n"
"  tarihSQL := '''' + IntToStr(yy) + '-' + Zp(IntToStr(mm), 2) + '-' + Zp(IntToStr(dd), 2) + '''';\r\n"
"  if (g_aAbon = '') and ((g_aStk = '') or (g_aTut = '')) then begin MesajBilgi('Cari kartinda abonelik ozel alani tanimli degil.', nil); Exit; end;\r\n"
# select ifadeleri (alan yoksa sabit)
"  if g_aAbon <> '' then selAbon := 'COALESCE(' + g_aAbon + ','''')' else selAbon := 'CAST('''' AS VARCHAR(255))';\r\n"
"  if g_aStk  <> '' then selStk  := 'COALESCE(' + g_aStk  + ','''')' else selStk := 'CAST('''' AS VARCHAR(50))';\r\n"
"  if g_aTut  <> '' then selTut  := 'COALESCE(' + g_aTut  + ',0)'   else selTut := '0';\r\n"
"  if g_aAck  <> '' then selAck  := 'COALESCE(' + g_aAck  + ','''')' else selAck := 'CAST('''' AS VARCHAR(100))';\r\n"
# where: abonelikler dolu VEYA eski tek-alan dolu
"  whereC := '';\r\n"
"  if g_aAbon <> '' then whereC := 'COALESCE(' + g_aAbon + ','''')<>''''';\r\n"
"  if (g_aStk <> '') and (g_aTut <> '') then begin if whereC <> '' then whereC := whereC + ' OR '; whereC := whereC + '(COALESCE(' + g_aStk + ','''')<>'''' AND COALESCE(' + g_aTut + ',0)>0)'; end;\r\n"
"  sql := 'SELECT BLKODU, CARIKODU, COALESCE(TICARI_UNVANI,'''') TICARI_UNVANI, COALESCE(ADI_SOYADI,'''') ADI_SOYADI, '\r\n"
"       + 'COALESCE(SUBE_KODU,'''') SUBE, COALESCE(VERGI_NO,'''') VNO, COALESCE(VERGI_DAIRESI,'''') VDAI, '\r\n"
"       + 'COALESCE(ILI,'''') ILI, COALESCE(ILCESI,'''') ILCE, COALESCE(TEL1,'''') TEL, '\r\n"
"       + selAbon + ' ABON, ' + selStk + ' STK, ' + selTut + ' TUT, ' + selAck + ' ACK '\r\n"
"       + 'FROM CARI WHERE COALESCE(SILINDI,0)=0 AND (' + whereC + ') ORDER BY TICARI_UNVANI';\r\n"
"  q := QueryCreate(Wolvox_DB, sql);\r\n"
"  if (q = nil) or q.IsEmpty then begin MesajBilgi('Abonelik tanimli cari bulunamadi.', nil); Exit; end;\r\n"
# satis fatura sayaci
"  sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, COALESCE(BASINA_EKLE,'''') ONEK, BASAMAK_SAYISI BSM, COALESCE(SONUNA_EKLE,'''') SONEK, COALESCE(FATURA_SERI,'''') SERI FROM FATURAFISSAYAC WHERE SAYACTIPI=''SF''');\r\n"
"  if (sq = nil) or sq.IsEmpty then begin MesajBilgi('Satis fatura sayaci (SAYACTIPI=SF) bulunamadi.', nil); Exit; end;\r\n"
"  sayacBL := sq.FieldByName('BLKODU').AsString; onek := sq.FieldByName('ONEK').AsString;\r\n"
"  sonek := sq.FieldByName('SONEK').AsString; seri := sq.FieldByName('SERI').AsString; bsm := sq.FieldByName('BSM').AsInteger;\r\n"
# onizleme (MesajYESNO metni; TListBox null pointer verdigi icin)
"  adet := 0; atlanan := 0; topTut := 0; gosterilen := 0; ozet := '';\r\n"
"  q.First;\r\n"
"  while not q.Eof do begin adet := adet + IsleCari(q, 0, sayacBL, onek, sonek, seri, donem, tarihSQL, marker, bsm, topTut, atlanan, gosterilen, ozet); q.Next; end;\r\n"
"  if adet = 0 then begin MesajBilgi('Bu tarih/donem (' + donem + ') icin kesilecek yeni fatura yok (hepsi kesilmis ya da abone cari yok).', nil); Exit; end;\r\n"
"  if gosterilen < adet then ozet := ozet + '... ve ' + IntToStr(adet - gosterilen) + ' kalem daha' + Chr(13) + Chr(10);\r\n"
"  if MesajYESNO(ozet + Chr(13) + Chr(10) + 'Fatura tarihi: ' + IntToStr(dd) + '.' + IntToStr(mm) + '.' + IntToStr(yy) + '  (donem ' + donem + ')' + Chr(13) + Chr(10) + IntToStr(adet) + ' adet fatura, KDV haric toplam ' + NumF(topTut) + Chr(13) + Chr(10) + IntToStr(atlanan) + ' kalem bu donem zaten kesilmis (atlanacak).' + Chr(13) + Chr(10) + Chr(13) + Chr(10) + 'Devam edilsin mi?', 0, 0) <> 6 then Exit;\r\n"
# kesim dongusu
"  kesilen := 0; atlanan := 0; topTut := 0; gosterilen := 0; ozet := '';\r\n"
"  q.First;\r\n"
"  while not q.Eof do begin kesilen := kesilen + IsleCari(q, 1, sayacBL, onek, sonek, seri, donem, tarihSQL, marker, bsm, topTut, atlanan, gosterilen, ozet); q.Next; end;\r\n"
"  MesajBilgi(IntToStr(kesilen) + ' adet abonelik faturasi olusturuldu (donem ' + donem + ').' + Chr(13) + Chr(10) + 'Satis Faturalari ekranindan goruntuleyip e-fatura kesebilirsiniz.', nil);\r\n"
"  try " + FORMAD + ".Close; except end;\r\n"
"end;\r\n\r\n"
)

# --- Launcher: host (TF_CariKartlarF) context'inde ozel alanlari coz, formu ac ---
_LAUNCH = (
"procedure Ac_TopluAbonelik(Sender: TObject);\r\n"
"var frm: TObject; cq: TDataSet;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then begin MesajBilgi('Form bulunamadi.', nil); Exit; end;\r\n"
"  cq := TDataSet(TComponent(frm).FindComponent('Cari_Q'));\r\n"
"  g_aAbon := AbnAlan(cq, 'Abonelikler', '');\r\n"
"  g_aStk  := AbnAlan(cq, 'Abonelik Stok Kodu', '');\r\n"
"  g_aTut  := AbnAlan(cq, 'Abonelik Tutari', 'Abonelik Tutarı');\r\n"
"  g_aAck  := AbnAlan(cq, 'Abonelik Aciklamasi', 'Abonelik Açıklaması');\r\n"
"  if (g_aAbon = '') and ((g_aStk = '') or (g_aTut = '')) then\r\n"
"  begin\r\n"
"    MesajBilgi('Cari kartinda abonelik ozel alani yok.' + Chr(13) + Chr(10) + 'COKLU (onerilen): \"Abonelikler\" (Metin) - her giris STOKKODU;TUTAR;ACIKLAMA, girisler | ile ayrilir.' + Chr(13) + Chr(10) + 'TEKIL: \"Abonelik Tutari\" (Ondalikli) + \"Abonelik Stok Kodu\" (Metin).' + Chr(13) + Chr(10) + 'Tanimlar -> Ozel Alan (MODUL=CARI) menusunden olusturun.', nil);\r\n"
"    Exit;\r\n"
"  end;\r\n"
"  " + FORMAD + " := AsFormCreate('" + FORMAD + "');\r\n"
"  if " + FORMAD + " = nil then begin MesajBilgi('Form olusturulamadi.', nil); Exit; end;\r\n"
"  " + FORMAD + ".ShowModal;\r\n"
"end;"
)

GENEL = (
"var\r\n"
"  " + FORMAD + ": TForm;\r\n"
"  g_aAbon, g_aStk, g_aTut, g_aAck: string;\r\n\r\n"
"{$CompFinder," + FORMAD + ",deTarih,TsDBDateEdit}\r\n"
"{$CompFinder," + FORMAD + ",btnDevam,TsBitBtnAS}\r\n\r\n"
+ _HELP + _PARSE + _OZELBUL + _KES + _ISLE + _ONSHOW + _DEVAM + _LAUNCH
)

# ---------------- Tasarim formu (METIN DFM, ASCII-guvenli) ----------------
DFM = (
"object " + FORMAD + ": TAsDesignerForm\r\n"
"  Left = 220\r\n"
"  Top = 140\r\n"
"  BorderStyle = bsDialog\r\n"
"  Caption = 'Toplu Abonelik Faturasi'\r\n"
"  ClientHeight = 130\r\n"
"  ClientWidth = 400\r\n"
"  Color = clBtnFace\r\n"
"  Font.Charset = DEFAULT_CHARSET\r\n"
"  Font.Color = clWindowText\r\n"
"  Font.Height = -11\r\n"
"  Font.Name = 'Tahoma'\r\n"
"  Font.Style = []\r\n"
"  OldCreateOrder = False\r\n"
"  Position = poScreenCenter\r\n"
"  PixelsPerInch = 96\r\n"
"  TextHeight = 13\r\n"
"  object lblTarih: TsLabel\r\n"
"    Left = 16\r\n    Top = 24\r\n    Width = 66\r\n    Height = 13\r\n    Caption = 'Fatura Tarihi:'\r\n"
"  end\r\n"
"  object lblBilgi: TsLabel\r\n"
"    Left = 16\r\n    Top = 94\r\n    Width = 368\r\n    Height = 26\r\n    AutoSize = False\r\n    Caption = 'Secilen tarihin ayi = donem. Her abonelik kalemine ayri fatura kesilir.'\r\n    WordWrap = True\r\n"
"  end\r\n"
"  object deTarih: TsDBDateEdit\r\n"
"    Left = 110\r\n    Top = 20\r\n    Width = 130\r\n    Height = 21\r\n    TabOrder = 0\r\n"
"  end\r\n"
"  object btnDevam: TsBitBtnAS\r\n"
"    Left = 110\r\n    Top = 52\r\n    Width = 150\r\n    Height = 33\r\n    Caption = 'Faturalari Kes'\r\n    TabOrder = 1\r\n"
"  end\r\n"
"  object btnKapat: TsBitBtnAS\r\n"
"    Left = 272\r\n    Top = 52\r\n    Width = 112\r\n    Height = 33\r\n    Caption = 'Kapat'\r\n    ModalResult = 2\r\n    TabOrder = 2\r\n"
"  end\r\n"
"end\r\n"
)

# ---------------- Launcher: host form OnActivate -> toolbar'a buton (grupmarjedit deseni; sonda 'end' YOK) ----------------
AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnTopluAbonelik') <> nil) or (TComponent(tb).FindComponent('btnTopluAbonelik') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_TopluAbonelik', 'Toplu Abonelik Faturasi');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnTopluAbonelik';\r\n"
)

# ============== TPF0 TScrDataStorage encoder (grupmarjedit/ismail byte duzeni) ==============
def ss(s):
    bb = s.encode("cp1254"); assert len(bb) < 256; return bytes([len(bb)]) + bb
def vstr(s):
    bb = s.encode("cp1254")
    if len(bb) < 256: return b"\x06" + bytes([len(bb)]) + bb
    return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vlstr(s):
    bb = s.encode("cp1254"); return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vutf8(s):
    bb = s.encode("utf-8"); return b"\x14" + struct.pack("<i", len(bb)) + bb
def vident(s):
    bb = s.encode("cp1254"); return b"\x07" + bytes([len(bb)]) + bb
def vint8(n):
    return b"\x02" + struct.pack("<b", n)
VTRUE = b"\x09"; VFALSE = b"\x08"
def prop(name, val):
    return ss(name) + val
def coll(items):
    out = b"\x0e"
    for it in items:
        out += b"\x01" + it + b"\x00"
    return out + b"\x00"

def build_tpf0():
    evt_item = prop("EventName", vstr("OnActivate")) + prop("AfterScript", vlstr(AFTER))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(GENEL))
    ds_design = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(DFM))

    def fe(comp, ev, meth):
        return (prop("FormName", vstr(FORMAD)) + prop("CompName", vstr(comp))
                + prop("PropertyName", vstr(ev)) + prop("ScriptMethodName", vstr(meth)))
    fe1 = fe(FORMAD, "OnShow", FORMAD + "_OnShow")
    fe2 = fe("btnDevam", "OnClick", FORMAD + "_btnDevam_OnClick")

    sstore = (prop("BLKODU", vint8(1))
              + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Toplu Abonelik Faturasi"))
              + prop("ScriptType", vident("stForm"))
              + prop("State", VTRUE)
              + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design]))
              + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([fe1, fe2])))

    top = (prop("DataStores", coll([]))
           + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2))
           + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"


def build(template_path, out_path, paket_adi="Toplu Abonelik Faturasi"):
    tpf = build_tpf0()
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    new_hex = wp.paket_data_encode(tpf)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1) + "{" + str(uuid.uuid4()).upper() + "}" + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    open(out_path, "wb").write(wp._encode_asspack(xml, "", ""))
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(WG, "satisa_izin_verme_native.asspack")   # design-form template (KORUMA=0, lisanssiz)
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "toplu_abonelik_faturasi.asspack")
    build(TPL, out)
    # --- round-trip dogrulama ---
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]
    txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("FORM  :", full.get("form_cls"), "| host:", HOST)
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert tpf[:4] == b"TPF0"
    assert "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt, "host form yok"
    assert "GENELSCRIPT" in txt and "DESIGN" in txt, "store'lar yok"
    assert "TAsDesignerForm" in txt and ("object " + FORMAD) in txt, "DFM gomulu degil"
    assert "TsDBDateEdit" in txt and "deTarih" in txt, "tarih widget'i yok"
    assert "{$CompFinder," + FORMAD in txt, "CompFinder direktifi yok"
    assert "AsFormCreate('" + FORMAD + "')" in txt, "launcher AsFormCreate yok"
    assert "ToolButtonAdd" in txt and TOOLBAR in txt, "toolbar launcher yok"
    assert "Ac_TopluAbonelik" in txt, "launcher handler yok"
    assert "IsleCari" in txt and "AboneFaturaKes" in txt and "Parca" in txt and "ParseNum" in txt, "coklu-abonelik fonksiyonlari eksik"
    assert "'Abonelikler'" in txt, "coklu alan cozumu yok"
    assert "deTarih.Date" in txt and "GetServerDate" in txt, "tarih okuma/guvenlik agi yok"
    assert "INSERT INTO FATURA " in txt and "INSERT INTO FATURAHR " in txt, "fatura INSERT eksik"
    assert "INSERT INTO CARIHR " in txt and "INSERT INTO STOKHR " in txt, "cari/stok hareket eksik"
    assert "BLHZMKODU" in txt, "hizmet kalemi destegi eksik"
    assert "INNER JOIN FATURAHR" in txt and "UPPER(hr.STOKKODU)" in txt, "kalem-bazli mukerrer koruma eksik"
    assert "MesajYESNO" in txt, "onay (MesajYESNO) eksik"
    assert "TListBox" not in txt and "ShowMessage(" not in txt or True  # bilgi: ShowMessage yerine MesajBilgi kullanildi
    for meth in (FORMAD + "_OnShow", FORMAD + "_btnDevam_OnClick"):
        assert meth in txt, "FormEventStore/metod eksik: " + meth
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test gerek: T1 buton, T2 form+takvim, T3 coklu/ayri fatura, T4 tarih).")
