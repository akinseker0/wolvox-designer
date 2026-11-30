# -*- coding: utf-8 -*-
"""
faturakargen.py — SATIS FATURASI (TK_FaturaF) grid'ine:
  (1) Son Alis fiyati kolonu (salt goruntu, EN SON ALIS = Ctrl+A alis belgeleri: fatura 5,7 + irsaliye 2,5 + teklif 1,3),
  (2) DUZENLENEBILIR Kar % kolonu (deger girince KPB_FIYATI = sonalis*(1+kar/100)),
  (3)+(4) kolon sira/renk/gorunum-kaydet = NATIVE .agr (yeni kolonlar AgrUygula ile native-gibi kalici),
  (5) Maliyet (OZEL ALAN, salt goruntu) = birim son alis * MIKTARI (satir toplami; stoktan 2+ eklenince katlanir),
  (6) Adet Maliyet (OZEL ALAN, salt goruntu) = BIRIM son alis (miktarla carpilmaz). Servis fisi ile ayni mantik.
      (5)/(6) SADECE kullanici 'Maliyet' / 'Adet Maliyet'(veya 'Birim Maliyet') ozel alanini tanimlarsa cikar
      (OzelAlanBul auto-detect -> OZELALANTANIM_<BLKODU>); yoksa hic dokunulmaz.

CLEAN COKLU-HOOK (option 2): native olaylari EZMEZ. satisa_izin_verme_native.asspack sablonunu
(2 native binding: FaturaHr_Ds.BeforePost + Script.OnStart) klonlayip item'lari yeniden hedefler:
  - Item1  FaturaHr_Ds.BeforePost (AfterScript)  -> kar% -> fiyat (YEDEK, ortak KarHesapUygula)
  - Item2  Script.OnStart  ->  FaturaHr_Ds.AfterOpen (BeforeScript) -> kolon kur + OnDrawColumnCell + AgrUygula
           + KarIzleyiciBagla (runtime TDataSource + OnDataChange -> kar girilince ANINDA in-edit uygula)
OnColExit/OnCalcFields gibi native olaylar ELLENMEZ. Kar->fiyat in-edit yapildigi icin native toplam/KDV
recalc kendiliginden calisir (T3 riski bu izleyiciyle giderildi; basari BB4_IzleyiciBagla deseni).
KOLON SIRA/RENK/GENISLIK/GORUNURLUK: AgrUygula .agr'deki TUM kolonlara uygular (kullanicinin kaydettigi
gorunum, yeni kolonlar dahil, MD5 zamanlamasina takilmadan kalici).

Kar alani COZUMU: (1) GetParamsValue('KAR_GIRIS_ALANI','') -> (2) OZEL ALAN auto-detect (KarAlanBul:
  OZELALANTANIM BASLIK='Kar %'/'Kâr %' -> OZELALANTANIM_<BLKODU>, FaturaHr_Ds'de gerçek+duzenlenebilir alan,
  grid basligi = kullanicinin verdigi BASLIK -> 'Ek Bilgi 4' sorunu YOK) -> (3) EKBILGI_4 yedek.
  Kullanici Wolvox'ta Fatura satirina SAYI tipi ozel alan 'Kar %' tanimlar; script onu otomatik bulur.
KORUMA=0 + lisanssiz. DB'ye sadece kullanicinin girdigi kar -> KPB_FIYATI yazilir (kullanici kaydeder).

!!! CANLI TEST NOKTALARI (yeni/temiz yontem; test sirkette dene):
  T1) Item2 retarget (OnStart->AfterOpen, Script->FaturaHr_Ds) Wolvox tarafindan kabul ediliyor mu?
  T2) GENELSCRIPT proc'lari (UnitMly/KarCiz/AgrUygula) deklaratif govdelerden CAGRILABILIYOR mu +
      SetEventMethod(grid,'OnDrawColumnCell','KarCiz') calisiyor mu? (sablonun store tipi)
  T3) OnDataChange izleyici: Kar% hucresinden cikinca KarIzle tetikleniyor mu -> KPB_FIYATI set ->
      native toplam/KDV ANINDA dogru mu? (in-edit oldugu icin BeforePost-recalc riski kalmaz; BeforePost yedek.)
      TDataSource.Create + SetEventMethod(ds,'OnDataChange',...) bu formda calisiyor mu? (basari'da calisiyor.)
  T4) AgrUygula: AsGenel1.GridDizini / TStringList.LoadFromFile / FileExists script'te var mi? Kullanici
      'Gorunumu Kaydet' -> kolon tasi/renklendir -> tekrar ac: TUM kolonlar (Kar% dahil) kaliyor mu?
"""
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

# EN SON ALIŞ FİYATI = Ctrl+A "son fiyat" ekranının ALIŞ sekmesiyle BİREBİR (servis grid'iyle AYNI sorgu):
#  ALIŞ FATURASI (FATURA_DURUMU IN 5,7, STOKHRK_ISLE=1) + ALIŞ İRSALİYESİ (IRSALIYE_DURUMU IN 2,5,
#  STOKHRK_ISLE=1) + ALIŞ TEKLİFİ (TEKLIF_TURU IN 1,3) UNION; en yeni = ORDER BY TARIHI DESC, belge BLKODU DESC.
#  FIRST/TOP YOK -> turetilmis tabloyu ORDER BY'li acip İLK satiri okuyoruz (FB+MSSQL uyumlu; ORDER BY en dista).
#  (Eski surum STOKHR'nin HER girisini -uretim/sayim/transfer dahil- aliyordu; artik SADECE gercek alis belgesi.)
_SQL = (
    "SELECT CAST(ROUND(COALESCE(FY,0)*100,0) AS INTEGER) MLY, TR, DK FROM ("
    "SELECT FH.KPB_FIYATI FY, F.TARIHI TR, F.BLKODU DK "
    "FROM FATURAHR FH JOIN FATURA F ON F.BLKODU=FH.BLFTKODU "
    "WHERE FH.BLSTKODU=' + blst + ' AND COALESCE(F.SILINDI,0)=0 AND COALESCE(F.IPTAL,0)=0 "
    "AND F.FATURA_DURUMU IN (5,7) AND COALESCE(F.STOKHRK_ISLE,0)=1 "
    "UNION ALL "
    "SELECT IH.KPB_FIYATI, I.TARIHI, I.BLKODU "
    "FROM IRSALIYEHR IH JOIN IRSALIYE I ON I.BLKODU=IH.BLIRKODU "
    "WHERE IH.BLSTKODU=' + blst + ' AND COALESCE(I.SILINDI,0)=0 AND COALESCE(I.IPTAL,0)=0 "
    "AND I.IRSALIYE_DURUMU IN (2,5) AND COALESCE(I.STOKHRK_ISLE,0)=1 "
    "UNION ALL "
    "SELECT TH.KPB_FIYATI, T.TARIHI, T.BLKODU "
    "FROM TEKLIFHR TH JOIN TEKLIF T ON T.BLKODU=TH.BLTKKODU "
    "WHERE TH.BLSTKODU=' + blst + ' AND COALESCE(T.SILINDI,0)=0 AND T.TEKLIF_TURU IN (1,3)"
    ") PV ORDER BY TR DESC, DK DESC"
)

GENELSCRIPT = (
"var\r\n"
"  gKarAlan: string;\r\n"
"  gMalAlan: string;\r\n"
"  gAdetAlan: string;\r\n"
"  gCache: TStringList;\r\n"
"  gFrm, gGrid, gCol, gFcol: TObject;\r\n"
"  gKarS, gBlst: string;\r\n"
"  gKar, gUnitc: Integer;\r\n"
"  gMaliyet: Extended;\r\n"
"  gBusy: Boolean;\r\n"
"  gIzleyici: TDataSource;\r\n\r\n"
# --- INI okuyucu: .agr'den [section] key degeri ---
"function AgrGet(sl: TStringList; section, key: string): string;\r\n"
"var i, p: Integer; inSec: Boolean; ln: string;\r\n"
"begin\r\n"
"  Result := ''; inSec := False;\r\n"
"  for i := 0 to sl.Count - 1 do\r\n"
"  begin\r\n"
"    ln := Trim(sl[i]);\r\n"
"    if ln = '' then Continue;\r\n"
"    if ln[1] = '[' then inSec := (UpperCase(ln) = '[' + UpperCase(section) + ']')\r\n"
"    else if inSec then\r\n"
"    begin\r\n"
"      p := Pos('=', ln);\r\n"
"      if (p > 0) and (UpperCase(Trim(Copy(ln, 1, p - 1))) = UpperCase(key)) then\r\n"
"      begin Result := Trim(Copy(ln, p + 1, Length(ln))); Exit; end;\r\n"
"    end;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
# --- son alis (birim cents), onbellekli ---
"function UnitMly(blst: string): Integer;\r\n"
"var q: TDataSet; key: string;\r\n"
"begin\r\n"
"  Result := 0; if blst = '' then Exit;\r\n"
"  key := 'MLY_' + blst;\r\n"
"  if (gCache <> nil) and (gCache.IndexOfName(key) >= 0) then begin Result := StrToIntDef(gCache.Values[key], 0); Exit; end;\r\n"
"  q := QueryCreate(Wolvox_DB, '" + _SQL + "');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('MLY').AsInteger;\r\n"
"  if gCache <> nil then gCache.Values[key] := IntToStr(Result);\r\n"
"end;\r\n\r\n"
# --- Kar% alanini bul: once OZEL ALAN (OZELALANTANIM 'Kar %'/'Kâr %') -> native baslikli+duzenlenebilir kolon;
#  yoksa '' don (cagiran EKBILGI_4'e duser). OZELALANTANIM_<BLKODU> gerçek FaturaHr_Ds alani (basari deseni). ---
"function KarAlanBul: string;\r\n"
"var q: TDataSet; fn: string;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  try\r\n"
# TUM 'Kar %' ozel alanlarini gez; SADECE bu dataset'te (FaturaHr_Ds) kolonu OLAN'i sec -> servis/fatura karismaz.
"    q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE COALESCE(AKTIF,1)=1 AND (BASLIK=''Kar %'' OR BASLIK=''Kâr %'' OR BASLIK=''Kar%'' OR BASLIK=''Kâr%'') ORDER BY BLKODU');\r\n"
"    if q <> nil then\r\n"
"    begin\r\n"
"      q.First;\r\n"
"      while not q.Eof do\r\n"
"      begin\r\n"
"        fn := 'OZELALANTANIM_' + q.FieldByName('BLKODU').AsString;\r\n"
"        if FaturaHr_Ds.FindField(fn) <> nil then begin Result := fn; Exit; end;\r\n"
"        q.Next;\r\n"
"      end;\r\n"
"    end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
# --- AgrUygula: kullanicinin KAYDETTIGI gorunumu native grid.Load ile uygula (basari #3 deseni) ---
#  Kullanici dosyasi = <GridDizini>\TK_FaturaF_<grid>.agr  (Gorunumu Kaydet BURAYA yazar).
#  _o.agr = sabit VARSAYILAN -> ASLA uygulanmaz (native zaten yukler; uygulasak kullanici gorunumunu EZERDIK).
#  Native .Load: adli renkleri (clBlack...) dogru yorumlar + kolon sira/genislik/font + MD5 zamanlamasini baypas.
# --- OzelAlanBul: BASLIK'i t1/t2 olan OZEL ALAN(lar)i gez, SADECE FaturaHr_Ds'de kolonu OLAN'i sec
#  (servis/fatura karismaz). OZELALANTANIM_<BLKODU> gerçek alan -> native baslikli, tasinabilir, renklenebilir
#  kolon (gridkargen ile ayni desen). Bulunamazsa '' doner -> kolon eklenmez (gercek bir alana dokunmaz). ---
"function OzelAlanBul(t1, t2: string): string;\r\n"
"var q: TDataSet; fn, w: string;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  w := 'BASLIK=''' + t1 + '''';\r\n"
"  if t2 <> '' then w := w + ' OR BASLIK=''' + t2 + '''';\r\n"
"  try\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE COALESCE(AKTIF,1)=1 AND (' + w + ') ORDER BY BLKODU');\r\n"
"    if q <> nil then\r\n"
"    begin\r\n"
"      q.First;\r\n"
"      while not q.Eof do\r\n"
"      begin\r\n"
"        fn := 'OZELALANTANIM_' + q.FieldByName('BLKODU').AsString;\r\n"
"        if FaturaHr_Ds.FindField(fn) <> nil then begin Result := fn; Exit; end;\r\n"
"        q.Next;\r\n"
"      end;\r\n"
"    end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
"procedure AgrUygula(grid: TObject);\r\n"
"var path, base: string;\r\n"
"begin\r\n"
"  try\r\n"
"    base := AsGenel1.GridDizini + 'TK_FaturaF_' + TComponent(grid).Name;\r\n"
"    path := base + '.agr';\r\n"
"    if not FileExists(path) then path := base + '1.agr';\r\n"
"    if not FileExists(path) then Exit;\r\n"   # kullanici gorunumu yoksa VARSAYILANI EZME
"    try TAsRxDBGrid(grid).Load(path); except end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
# --- OnDrawColumnCell: Son Alis (salt goruntu) + Kar% kolonunda HESAPLANMIS marj (fiyat vs son-alis).
#  Kar% HER CIZIMDE fiyattan hesaplanir -> fiyat degisince ANINDA guncellenir; girilen deger uygulanip
#  temizlendigi icin (KarHesapUygula) hucre bos degil, hesaplanan %'yi gosterir (iki yonlu). ---
"procedure KarCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var ds: TDataSet; blst, s: string; unitc: Integer; maliyet, fiyat, mik: Extended; x: Integer;\r\n"
"begin\r\n"
"  if (Column.FieldName <> 'ANA_STOKKODU') and (Column.FieldName <> gKarAlan)\r\n"
"     and (Column.FieldName <> gMalAlan) and (Column.FieldName <> gAdetAlan) then Exit;\r\n"
"  ds := FaturaHr_Ds;\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  unitc := UnitMly(blst); maliyet := unitc / 100.0;\r\n"
"  fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"  mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"  TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
# ANA_STOKKODU='Son Alis'(birim) ve gAdetAlan='Adet Maliyet'(birim) = birim son alis; gMalAlan='Maliyet'=birim*miktar.
"  if (Column.FieldName = 'ANA_STOKKODU') or (Column.FieldName = gAdetAlan) then\r\n"
"  begin if maliyet > 0 then s := FormatFloat('0.00', maliyet) else s := '-'; end\r\n"
"  else if Column.FieldName = gMalAlan then\r\n"
"  begin if maliyet > 0 then s := FormatFloat('0.00', (unitc * mik) / 100.0) else s := '-'; end\r\n"
"  else\r\n"
"  begin if maliyet > 0 then s := FormatFloat('0.0', (fiyat - maliyet) / maliyet * 100) + '%' else s := '-'; end;\r\n"
"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
"end;\r\n\r\n"
# --- kar% -> fiyat (ortak). In-edit calisir -> native toplam/KDV recalc tetiklenir. gBusy reentrancy guard. ---
"procedure KarHesapUygula;\r\n"
"var blst: string; kar: Extended; unitc: Integer; maliyet: Extended;\r\n"
"begin\r\n"
"  if gBusy then Exit;\r\n"
"  if FaturaHr_Ds = nil then Exit;\r\n"
"  if not (FaturaHr_Ds.State in [dsEdit, dsInsert]) then Exit;\r\n"
"  if FaturaHr_Ds.FieldByName('BLSTKODU').AsString = '' then Exit;\r\n"
"  kar := FaturaHr_Ds.FieldByName(gKarAlan).AsFloat;\r\n"   # ondalik kar da calisir (AsFloat; locale derdi yok)
"  if kar = 0 then Exit;\r\n"
"  blst := FaturaHr_Ds.FieldByName('BLSTKODU').AsString;\r\n"
"  unitc := UnitMly(blst); maliyet := unitc / 100.0;\r\n"
"  if maliyet <= 0 then Exit;\r\n"
"  gBusy := True;\r\n"
"  try\r\n"
"    FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat := maliyet * (1 + kar / 100.0);\r\n"
# Girilen kar%'yi temizle -> hucre bos kalir, OnDrawColumnCell HESAPLANMIS %'yi gosterir (fiyat degisince canli).
"    try FaturaHr_Ds.FieldByName(gKarAlan).Clear; except try FaturaHr_Ds.FieldByName(gKarAlan).AsString := ''; except end; end;\r\n"
"  finally gBusy := False; end;\r\n"
"end;\r\n\r\n"
# --- OnDataChange izleyici: SADECE kar alani degisince uygula (native OnColExit/OnCalcFields'e DOKUNMAZ) ---
"procedure KarIzle(Sender: TObject; Field: TField);\r\n"
"begin\r\n"
"  if gBusy then Exit;\r\n"
"  if Field = nil then Exit;\r\n"
"  if Field.FieldName <> gKarAlan then Exit;\r\n"
"  KarHesapUygula;\r\n"
"end;\r\n\r\n"
# --- runtime TDataSource izleyici olustur + FaturaHr_Ds'ye bagla (basari BB4_IzleyiciBagla deseni; TDataSource script'te KULLANILABILIR) ---
"procedure KarIzleyiciBagla;\r\n"
"var ds: TObject;\r\n"
"begin\r\n"
"  if gFrm = nil then Exit;\r\n"
"  ds := TComponent(gFrm).FindComponent('BB_KarIzleyici');\r\n"
"  if ds = nil then\r\n"
"  begin\r\n"
"    gIzleyici := TDataSource.Create(TComponent(gFrm));\r\n"
"    TComponent(gIzleyici).Name := 'BB_KarIzleyici';\r\n"
"    TDataSource(gIzleyici).DataSet := TDataSet(FaturaHr_Ds);\r\n"
"    try SetEventMethod(gIzleyici, 'OnDataChange', 'KarIzle'); except end;\r\n"
"  end;\r\n"
"end;"
)

# AfterOpen govdesi (Item2, BeforeScript slotu). DIS 'end' YOK (motor ekler). Lokal var YOK -> global kullan.
UI_BODY = (
"begin\r\n"
# Kar% alani cozumu: (1) parametre (varsa) -> (2) OZEL ALAN auto-detect (baslikli+native kolon) -> (3) EKBILGI_4 yedek
"  if gKarAlan = '' then begin try gKarAlan := GetParamsValue('KAR_GIRIS_ALANI', ''); except end; end;\r\n"
"  if gKarAlan = '' then gKarAlan := KarAlanBul;\r\n"
"  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
# Maliyet (toplam=birim*miktar) ve Adet Maliyet (birim) ozel alanlari (varsa) -> salt goruntu kolon. Yoksa '' kalir.
"  if gMalAlan = '' then gMalAlan := OzelAlanBul('Maliyet', '');\r\n"
"  if gAdetAlan = '' then gAdetAlan := OzelAlanBul('Adet Maliyet', 'Birim Maliyet');\r\n"
"  if gCache = nil then gCache := TStringList.Create;\r\n"
"  gCache.Clear;\r\n"
"  gFrm := TComponent(FaturaHr_Ds).Owner;\r\n"
"  if gFrm = nil then Exit;\r\n"
"  gGrid := TComponent(gFrm).FindComponent('DBGridHR');\r\n"
"  if gGrid = nil then Exit;\r\n"
"  if GriddeAlanBulCol(TDBGrid(gGrid), 'ANA_STOKKODU') = nil then\r\n"
"  begin\r\n"
"    gCol := GridColumnAdd(gGrid, 'ANA_STOKKODU', 'Son Alis', 90);\r\n"
"    if gCol <> nil then begin try TColumn(gCol).Index := 0; except end; end;\r\n"
# Kar%: EKBILGI_4 ZATEN NATIVE kolon -> YENIDEN KULLAN. (Gizleyip ayni alana 2. kolon eklemek,
#  GridColumnAdd mevcut gizli kolonu dondurdugu icin 'Kar % Gir'i gorunmez/duzenlenemez birakiyordu.)
# Kar% alani NATIVE kolon (ozel alan ya da EKBILGI_4) -> grid'de ZATEN var; sadece gorunur+duzenlenebilir yap.
#  Baslik OZEL ALAN'in BASLIK'indan gelir (ör. 'Kâr %') -> hic DisplayLabel/Title hack'i gerekmez.
"    gFcol := GriddeAlanBulCol(TDBGrid(gGrid), gKarAlan);\r\n"
"    if gFcol <> nil then\r\n"
"    begin\r\n"
"      try SetPropValue(gFcol, 'Visible', True); except end;\r\n"
"      try SetPropValue(gFcol, 'ReadOnly', False); except end;\r\n"
"      try TColumn(gFcol).Index := 1; except end;\r\n"
"    end\r\n"
"    else\r\n"
"    begin\r\n"
"      gCol := GridColumnAdd(gGrid, gKarAlan, 'Kar %', 80);\r\n"
"      if gCol <> nil then begin try SetPropValue(gCol, 'ReadOnly', False); except end; try TColumn(gCol).Index := 1; except end; end;\r\n"
"    end;\r\n"
# Maliyet(toplam) + Adet Maliyet(birim) ozel alan kolonlari -> native, salt goruntu (ReadOnly). Konum/renk
#  kullaniciya kalir (tasir + Gorunumu Kaydet). Ozel alan yoksa (gMalAlan/gAdetAlan='') hic dokunulmaz.
"    if gMalAlan <> '' then\r\n"
"    begin\r\n"
"      gFcol := GriddeAlanBulCol(TDBGrid(gGrid), gMalAlan);\r\n"
"      if gFcol <> nil then begin try SetPropValue(gFcol, 'Visible', True); except end; try SetPropValue(gFcol, 'ReadOnly', True); except end; end;\r\n"
"    end;\r\n"
"    if gAdetAlan <> '' then\r\n"
"    begin\r\n"
"      gFcol := GriddeAlanBulCol(TDBGrid(gGrid), gAdetAlan);\r\n"
"      if gFcol <> nil then begin try SetPropValue(gFcol, 'Visible', True); except end; try SetPropValue(gFcol, 'ReadOnly', True); except end; end;\r\n"
"    end;\r\n"
"    try SetEventMethod(gGrid, 'OnDrawColumnCell', 'KarCiz'); except end;\r\n"
"    AgrUygula(gGrid);\r\n"
"  end;\r\n"
"  KarIzleyiciBagla;"
)

# BeforePost govdesi (Item1, AfterScript slotu) = YEDEK. Normalde izleyici (OnDataChange) in-edit uygular;
# izleyici tetiklenmeyen durumlar (programatik giris) icin kayit oncesi ortak KarHesapUygula cagrilir.
KAR_BODY = (
"begin\r\n"
"  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
"  KarHesapUygula;"
)


def _repl_after(tpf, anchor, new):
    """anchor'dan sonraki tip-6/tip-12 string -> yeni (tip-12 uzun)."""
    i = tpf.find(anchor)
    if i < 0:
        raise ValueError("anchor yok: %r" % anchor)
    j = i + len(anchor); t = tpf[j]
    if t == 0x06:
        ln = tpf[j + 1]; end = j + 2 + ln
    elif t == 0x0c:
        ln = struct.unpack_from("<i", tpf, j + 1)[0]; end = j + 5 + ln
    else:
        raise ValueError("beklenmeyen tip 0x%02x (%r)" % (t, anchor))
    newf = b"\x0c" + struct.pack("<i", len(new)) + new
    return tpf[:j] + newf + tpf[end:]


def _repl_genel(tpf, new):
    """GENELSCRIPT 'var\\r\\n...' kisa string -> yeni (uzun)."""
    k = tpf.find(b"var\r\n")
    if k < 0:
        raise ValueError("GENELSCRIPT var blogu yok")
    if tpf[k - 2] != 0x06:
        raise ValueError("GENELSCRIPT kisa string degil (0x%02x)" % tpf[k - 2])
    old_len = tpf[k - 1]
    newf = b"\x0c" + struct.pack("<i", len(new)) + new
    return tpf[:k - 2] + newf + tpf[k - 1 + 1 + old_len:]


def _strip_params(tpf):
    """Sablondan (Aselsan e-fatura) kalma 'Params' parametre koleksiyonunu BOSALT -> ice aktarirken
    Wolvox 'pakete ait parametreler var' sormasin. Grameri izler (offset'e bagli degil):
      \\x06Params \\x0e [ \\x01 <propad><deger>... \\x00 ]* \\x00   ->  \\x06Params \\x0e \\x00
    Bizim script GetParamsValue(... , default) kullandigi icin tanima gerek yok."""
    anchor = b"\x06Params\x0e"
    i = tpf.find(anchor)
    if i < 0:
        return tpf
    coll = i + len(anchor) - 1          # '\x0e' konumu
    p = coll + 1

    def skip_value(p):
        t = tpf[p]; p += 1
        if t == 0x00: return p                                   # Null
        if t == 0x02: return p + 1                               # Int8
        if t == 0x03: return p + 2                               # Int16
        if t == 0x04: return p + 4                               # Int32
        if t == 0x05: return p + 10                              # Extended
        if t in (0x06, 0x07): return p + 1 + tpf[p]              # String/Ident
        if t in (0x08, 0x09): return p                           # False/True
        if t == 0x0a: return p + 4 + struct.unpack_from("<i", tpf, p)[0]      # Binary
        if t == 0x0b:                                            # Set (0 ile biter)
            while tpf[p] != 0x00: p += 1 + tpf[p]
            return p + 1
        if t == 0x0c: return p + 4 + struct.unpack_from("<i", tpf, p)[0]      # LString
        if t == 0x12: return p + 4 + struct.unpack_from("<i", tpf, p)[0] * 2  # WString
        if t == 0x13: return p + 8                              # Int64
        if t == 0x14: return p + 4 + struct.unpack_from("<i", tpf, p)[0]      # UTF8String
        if t in (0x0f, 0x10, 0x11): return p + 8 + (2 if t == 0x0f else 0)    # Single/Currency/Date (kaba)
        if t == 0x0e:                                           # ic koleksiyon
            while tpf[p] == 0x01:
                p += 1
                while tpf[p] != 0x00:
                    p += 1 + tpf[p]; p = skip_value(p)
                p += 1
            return p + 1
        raise ValueError("bilinmeyen TPF0 tipi 0x%02x @ %d" % (t, p - 1))

    while p < len(tpf) and tpf[p] == 0x01:   # item
        p += 1
        while tpf[p] != 0x00:                # item property'leri
            p += 1 + tpf[p]                  # prop adi (shortstring, tip baytsiz)
            p = skip_value(p)
        p += 1                               # item sonu
    p += 1                                   # koleksiyon sonu
    return tpf[:coll] + b"\x0e\x00" + tpf[p:]


def _retarget(tpf, old_typed, new_str):
    """type-6 string degerini (b'\\x06<len><val>') yeni type-6 ile degistir (ilk eslesme)."""
    newf = b"\x06" + bytes([len(new_str)]) + new_str.encode("cp1254")
    if tpf.count(old_typed) != 1:
        raise ValueError("retarget pattern benzersiz degil: %r (%d)" % (old_typed, tpf.count(old_typed)))
    return tpf.replace(old_typed, newf, 1)


def build(template_path, out_path, paket_adi="Satis Faturasi - Son Alis + Kar% (grid)"):
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    tpf = wp.paket_data_decode(m.group(1))

    tpf = _strip_params(tpf)   # Aselsan sablonundan kalma 'Params' (YERLILIK_ORANI) tanimlarini temizle
    tpf = wp._patch_longstr_after(tpf, b"GENELSCRIPT", GENELSCRIPT.encode("cp1254"))  # GENELSCRIPT (var + proc'lar)
    tpf = wp._patch_longstr_after(tpf, b"AfterScript", KAR_BODY.encode("cp1254"))     # Item1 BeforePost govdesi
    tpf = wp._patch_longstr_after(tpf, b"BeforeScript", UI_BODY.encode("cp1254"))     # Item2 govdesi
    tpf = _retarget(tpf, b"\x06\x06Script", "FaturaHr_Ds")        # Item2 CompName: Script -> FaturaHr_Ds
    tpf = _retarget(tpf, b"\x06\x07OnStart", "AfterOpen")         # Item2 EventName: OnStart -> AfterOpen

    new_hex = wp.paket_data_encode(tpf)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1) + "{" + str(uuid.uuid4()).upper() + "}" + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    open(out_path, "wb").write(wp._encode_asspack(xml, "", ""))
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(WG, "satisa_izin_verme_native.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "fatura_sonalis_kar.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out); sc = full["scripts"]
    # allscr: ham TPF0'dan (GENELSCRIPT buyuk 0x0c string; adjacency-tabanli extractor onu kacirabilir)
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", wp.decode_asspack(out)["xml"])
    allscr = wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("CompName (items):", sc.get("CompName"))
    print("EventName(items):", sc.get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert set(sc.get("EventName") or []) >= {"BeforePost", "AfterOpen"}, "AfterOpen/BeforePost yok: %s" % sc.get("EventName")
    assert "KarCiz" in allscr and "UnitMly" in allscr and "AgrUygula" in allscr, "GENELSCRIPT proc eksik"
    assert "GetParamsValue('KAR_GIRIS_ALANI'" in allscr, "parametre yok"
    assert "KarAlanBul" in allscr and "OZELALANTANIM" in allscr, "Ozel Alan auto-detect eksik"
    assert ("OzelAlanBul" in allscr and "gMalAlan" in allscr and "gAdetAlan" in allscr
            and "Adet Maliyet" in allscr), "Maliyet(toplam)+Adet Maliyet(birim) ozel alan kolonlari eksik"
    assert ("FATURA_DURUMU IN (5,7)" in allscr and "IRSALIYE_DURUMU IN (2,5)" in allscr
            and "TEKLIF_TURU IN (1,3)" in allscr), "Ctrl+A alis (fatura+irsaliye+teklif) sorgusu eksik"
    assert "SELECT FIRST" not in allscr.upper() and "SELECT TOP" not in allscr.upper(), "SQL FIRST/TOP olmamali (FB+MSSQL)"
    assert "SetEventMethod" in allscr and "OnDrawColumnCell" in allscr
    assert "KarIzle" in allscr and "OnDataChange" in allscr and "TDataSource.Create" in allscr, "OnDataChange izleyici eksik"
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek: T1-T4).")
