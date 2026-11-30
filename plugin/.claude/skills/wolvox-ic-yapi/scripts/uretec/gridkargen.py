# -*- coding: utf-8 -*-
"""
gridkargen.py — Servis grid'inde Maliyet (display, birim×miktar=satır toplamı) + Adet Maliyet
(display, BİRİM son alış; miktarla çarpılmaz) + DÜZENLENEBİLİR Kar % + Kalan Mik. +
Son Alış Tarihi (display) (TEK paket).

- ADET MALİYET: birim (son alış) maliyet, miktarla çarpılmadan. 'Maliyet' kolonu aynı stoktan birden
  fazla eklenince katlanır (birim×miktar); 'Adet Maliyet' her zaman birim fiyatı gösterir. SADECE özel alan
  (BASLIK='Adet Maliyet' veya 'Birim Maliyet'); özel alan yoksa kolon eklenmez (Son Alış Tarihi deseni).

- MALİYET = EN SON ALIŞ FİYATI, Ctrl+A "son fiyat" ekranının ALIŞ sekmesiyle BİREBİR: ALIŞ FATURASI
  (FATURA_DURUMU IN 5,7, STOKHRK_ISLE=1) + ALIŞ İRSALİYESİ (IRSALIYE_DURUMU IN 2,5, STOKHRK_ISLE=1) +
  ALIŞ TEKLİFİ (TEKLIF_TURU IN 1,3) UNION; en yeni (ORDER BY TARIHI DESC, belge BLKODU DESC). FIRST/TOP
  yok -> ORDER BY'li türetilmiş tabloda ilk satır (FB+MSSQL). (Eski sürüm STOKHR'nin her girişini alıyordu;
  üretim/sayım/transfer dahil -> artık yalnızca gerçek alış belgesi. Stoğun alış belgesi yoksa maliyet 0/boş.)
- SON ALIŞ TARİHİ: Maliyet ile AYNI alış belgesinin (en yeni) TARIHI'si.
  Aynı sorgudan çekilip önbelleğe yazılır (ek DB turu yok). gg.aa.yyyy biçimi Pascal tarafında
  (DayOf/MonthOf/YearOf + FormatFloat; FormatDateTime PS'te kayıtlı değil, SQL'de DB-bağımlı tarih yok).
  Özel alan BASLIK='Son Alış Tarihi' -> native kolon (salt görüntü). Özel alan YOKSA kolon hiç eklenmez
  (müşteri isteği: EKBILGI synth yedek YOK, gerçek bir alana dokunulmaz). Maliyet/Kalan ile aynı native desen.

- ALAN ÇÖZÜMÜ (fatura paketiyle AYNI desen): Maliyet/Kar%/Kalan her biri OZEL ALAN (OZELALANTANIM) ile
  NATIVE kolona bağlanır -> başlık kullanıcının verdiği BAŞLIK, kolon TAŞINABİLİR + RENKLENEBİLİR (Görünümü
  Kaydet native .agr). Auto-detect: OzelAlanBul(ds, 'Maliyet'/'Kar %'/'Kalan Mik.') -> OZELALANTANIM_<BLKODU>,
  SADECE ServisHr'de kolonu olanı seçer (fatura/servis karışmaz). Kar% parametreyle de verilebilir
  (GetParamsValue('KAR_GIRIS_ALANI','')). ÖZEL ALAN BULUNAMAZSA eski synth davranışa düşer (ANA_STOKKODU=Maliyet
  index 0, BLPAKETKODU=Kalan index 1, Kar%=EKBILGI_4 sonda) -> kurulumsuz da çalışır, bozulmaz.
- RENK: OnDrawColumnCell FillRect'ten önce Canvas.Brush.Color/Font.Color := Column.Color/Font.Color -> kullanıcının
  verdiği kolon arkaplan/yazı rengi korunur (eskiden default fırça eziyordu).
- KONUM: Özel alan native kolon olduğu için kullanıcı istediği yere taşır (Kar%'yi fiyat yanına da) + Görünümü
  Kaydet ile kalıcı olur; .agr'yi Wolvox form açılışında NATIVE yükler (manuel AgrUygula YOK -> AsGenel1 bu
  OnActivate kapsamında derlenmiyor zaten). (Eski synth-kolon 'fiyat yanına alınamaz/invalid float' sınırı
  native kolonda tekrar test edilecek.)
- PERFORMANS: Maliyet (son alış) stok başına bir kez sorgulanıp gCache'te saklanır. KALAN MİK. ise 3 sn TTL'li
  (gCache'te değer+zaman damgası) -> üretim/stok hareketi sonrası fiş kapatmaya gerek kalmadan yeniden çizimde
  (etkileşimde) ANLIK tazelenir. Float okuma try/except korumalı (invalid float olmaz).
- Kar girişi OnColExit'te: % yaz -> maliyet*(1+%/100) ile KPB_FIYATI hesapla, tampon alanı temizle.
- BEYAZ KUTU FİX: Maliyet toplamı artık OnCellClick'te DEĞİL (her tıklamada imleç gezdirmek hücre düzenleyicisini
  öksüz bırakıp beyaz kutu artığı yapıyordu) -> OnColExit'te, SADECE satır düzenlenmiyorken (ds.Modified=false) +
  reentrancy guard (gBusy) + try/except ile hesaplanıyor.

NOT (ayrı paketler): bu GRID paketidir. "Teslim Edildi -> otomatik üretim" AYRI bir pakettir
(fisdrmuretimgen); farklı tetikleyici (servis formu durum combosu) olduğu için bilerek ayrı tutuluyor.
"""

# EN SON ALIŞ FİYATI = Ctrl+A "son fiyat" ekranındaki ALIŞ sekmesiyle BİREBİR (ismail/native desen):
#  ALIŞ FATURASI (FATURA_DURUMU IN 5,7, STOKHRK_ISLE=1) + ALIŞ İRSALİYESİ (IRSALIYE_DURUMU IN 2,5,
#  STOKHRK_ISLE=1) + ALIŞ TEKLİFİ (TEKLIF_TURU IN 1,3) UNION; en yeni = ORDER BY TARIHI DESC, belge BLKODU DESC.
#  FIRST/TOP YOK -> turetilmis tabloyu ORDER BY'li acip İLK satiri okuyoruz (FB+MSSQL uyumlu). MLY=cent, TR=tarih.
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

# Kalan (mevcut) stok = net STOKHR giris - cikis. DOUBLE doner. FB+MSSQL uyumlu.
_SQLKALAN = (
    "SELECT COALESCE(SUM(KPB_GMIK),0) - COALESCE(SUM(KPB_CMIK),0) MK FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0"
)

_GENEL = (
"var gKarAlan: string;\r\n"
"var gMalAlan: string;\r\n"
"var gAdetAlan: string;\r\n"
"var gKalAlan: string;\r\n"
"var gTarAlan: string;\r\n"
"var gCache: TStringList;\r\n"
"var gBusy: Boolean;\r\n\r\n"
# ---- Onbellekli maliyet (son alis). Stok basina bir kez sorgula; StrToIntDef guvenli. ----
"function UnitMly(blst: string): Integer;\r\n"
"var q: TDataSet; key, tkey: string; d: TDateTime;\r\n"
"begin\r\n"
"  Result := 0; if blst = '' then Exit;\r\n"
"  key := 'MLY_' + blst; tkey := 'TAR_' + blst;\r\n"
"  if (gCache <> nil) and (gCache.IndexOfName(key) >= 0) then begin Result := StrToIntDef(gCache.Values[key], 0); Exit; end;\r\n"
"  q := QueryCreate(Wolvox_DB, '" + _SQL + "');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then\r\n"
"  begin\r\n"
"    Result := q.FieldByName('MLY').AsInteger;\r\n"
# Son alis TARIHI'ni ayni sorgudan al, gg.aa.yyyy olarak onbellege yaz (FormatDateTime yerine DayOf/MonthOf/YearOf
#  + FormatFloat -> hepsi PS'te kayitli, FB+MSSQL uyumlu; bicimleme Pascal tarafinda, SQL'de DB-bagimli tarih yok).
"    if (gCache <> nil) and (not q.FieldByName('TR').IsNull) then\r\n"
"      try d := q.FieldByName('TR').AsDateTime;\r\n"
"        gCache.Values[tkey] := FormatFloat('00', DayOf(d)) + '.' + FormatFloat('00', MonthOf(d)) + '.' + IntToStr(YearOf(d));\r\n"
"      except end;\r\n"
"  end;\r\n"
"  if gCache <> nil then gCache.Values[key] := IntToStr(Result);\r\n"
"end;\r\n\r\n"
# ---- Son alis TARIHI (UnitMly ile AYNI sorgudan onbelleklenir; stok basina bir kez sorgu). ----
"function SonAlisTar(blst: string): string;\r\n"
"var key: string;\r\n"
"begin\r\n"
"  Result := ''; if blst = '' then Exit;\r\n"
"  UnitMly(blst);\r\n"   # onbellegi doldurur (MLY + TAR)
"  key := 'TAR_' + blst;\r\n"
"  if (gCache <> nil) and (gCache.IndexOfName(key) >= 0) then Result := gCache.Values[key];\r\n"
"end;\r\n\r\n"
# ---- Onbellekli kalan (net stok). Float okuma try/except korumali -> invalid float OLMAZ. ----
"function KalanMik(blst: string): Extended;\r\n"
"var q: TDataSet; key, tkey: string; t0: Extended; taze: Boolean;\r\n"
"begin\r\n"
"  Result := 0; if blst = '' then Exit;\r\n"
"  key := 'KLN_' + blst; tkey := 'KLNT_' + blst; taze := False;\r\n"
# ANLIK: 3 sn TTL -> onbellek 3 sn'den eskiyse yeniden sorgula (uretim/stok hareketi sonrasi yeniden cizimde taze gelir).
"  if (gCache <> nil) and (gCache.IndexOfName(key) >= 0) and (gCache.IndexOfName(tkey) >= 0) then\r\n"
"  begin\r\n"
"    try t0 := StrToFloat(gCache.Values[tkey]); except t0 := 0; end;\r\n"
"    if (t0 > 0) and ((Now - t0) * 86400 < 3) then taze := True;\r\n"
"  end;\r\n"
"  if taze then begin try Result := StrToFloat(gCache.Values[key]); except Result := 0; end; Exit; end;\r\n"
"  q := QueryCreate(Wolvox_DB, '" + _SQLKALAN + "');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('MK').AsFloat;\r\n"
"  if gCache <> nil then begin try gCache.Values[key] := FloatToStr(Result); gCache.Values[tkey] := FloatToStr(Now); except end; end;\r\n"
"end;\r\n\r\n"
# ---- OzelAlanBul: BASLIK'i t1/t2 olan OZEL ALAN(lar)i gez, SADECE bu dataset'te (ServisHr) kolonu OLAN'i sec.
#  -> fatura/servis ayni adli ozel alani karismaz; yoksa '' doner (cagiran synth/EKBILGI'ye duser).
#  OZELALANTANIM_<BLKODU> gerçek ServisHr alani -> native baslikli, tasinabilir, renklenebilir kolon. ----
"function OzelAlanBul(ds: TDataSet; t1, t2: string): string;\r\n"
"var q: TDataSet; fn, w: string;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  if ds = nil then Exit;\r\n"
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
"        if ds.FindField(fn) <> nil then begin Result := fn; Exit; end;\r\n"
"        q.Next;\r\n"
"      end;\r\n"
"    end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
# NOT: Manuel AgrUygula KALDIRILDI. Ozel alan kolonlari NATIVE oldugu icin Gorunumu Kaydet'in yazdigi .agr'yi
#  Wolvox form acilisinda KENDISI yukler (sira/renk/genislik). Ayrica 'AsGenel1' bu form (OnActivate) kapsaminda
#  derlenmiyor. (Synth yedek kolonlarin konumu bu yuzden kalici olmaz; ozel alan kullanimi onerilir.)
# ---- EnsureKarCols: kolonlar yoksa (yeniden) ekle. Konum SADECE burada (ekleme aninda) set edilir. ----
"procedure EnsureKarCols(frm: TObject);\r\n"
"var grid: TObject; col: TObject; fcol: TObject; la: TObject; gb: TObject; lbl: TObject;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  grid := TComponent(frm).FindComponent('DBGridHR');\r\n"
"  if grid = nil then Exit;\r\n"
# Her kolon NATIVE ozel alansa (gMalAlan/gKarAlan/gKalAlan = OZELALANTANIM_x) yeniden kullanilir
#  (BASLIK native, kullanici tasir+renklendirir+Gorunumu Kaydet); ozel alan yoksa eski synth davranisa duser.
# --- Maliyet (salt goruntu): ozel alan -> ReadOnly reuse; yoksa ANA_STOKKODU synth (Index 0). ---
"  if gMalAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gMalAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end\r\n"
"  else if GriddeAlanBulCol(TDBGrid(grid), 'ANA_STOKKODU') = nil then\r\n"
"  begin\r\n"
"    col := GridColumnAdd(grid, 'ANA_STOKKODU', 'Maliyet', 90);\r\n"
"    if col <> nil then begin try TColumn(col).Index := 0; except end; end;\r\n"
"    gMalAlan := 'ANA_STOKKODU';\r\n"
"  end\r\n"
"  else gMalAlan := 'ANA_STOKKODU';\r\n"
# --- Adet Maliyet (BIRIM son alis, salt goruntu): SADECE OZEL ALAN. 'Adet Maliyet' ozel alani yoksa
#  kolon EKLENMEZ (gAdetAlan='' kalir) -> gercek bir alana dokunmaz (Son Alis Tarihi ile ayni native desen). ---
"  if gAdetAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gAdetAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end;\r\n"
# --- Kar% (duzenlenebilir): ozel alan/EKBILGI native kolon reuse; yoksa synth. ---
"  fcol := GriddeAlanBulCol(TDBGrid(grid), gKarAlan);\r\n"
"  if fcol <> nil then\r\n"
"  begin\r\n"
"    try SetPropValue(fcol, 'Visible', True); except end;\r\n"
"    try SetPropValue(fcol, 'ReadOnly', False); except end;\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    col := GridColumnAdd(grid, gKarAlan, 'Kar %', 80);\r\n"
"    if col <> nil then begin try SetPropValue(col, 'ReadOnly', False); except end; end;\r\n"
"  end;\r\n"
# --- Kalan Mik. (salt goruntu): ozel alan -> ReadOnly reuse; yoksa BLPAKETKODU synth (Index 1). ---
"  if gKalAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gKalAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end\r\n"
"  else if GriddeAlanBulCol(TDBGrid(grid), 'BLPAKETKODU') = nil then\r\n"
"  begin\r\n"
"    col := GridColumnAdd(grid, 'BLPAKETKODU', 'Kalan Mik.', 75);\r\n"
"    if col <> nil then begin try TColumn(col).Index := 1; except end; end;\r\n"
"    gKalAlan := 'BLPAKETKODU';\r\n"
"  end\r\n"
"  else gKalAlan := 'BLPAKETKODU';\r\n"
# --- Son Alis Tarihi (salt goruntu): SADECE OZEL ALAN (musteri istegi: EKBILGI synth YOK).
#  'Son Alış Tarihi' ozel alani yoksa kolon EKLENMEZ (gTarAlan='' kalir) -> gercek bir alana dokunmaz. ---
"  if gTarAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gTarAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end;\r\n"
# Etiketler form uzerinde yasar, grid reload'dan etkilenmez -> bir kez olustur.
"  if TComponent(frm).FindComponent('lblMlyAcc') = nil then\r\n"
"  begin\r\n"
"    la := TLabel.Create(TComponent(frm));\r\n"
"    TControl(la).Parent := TWinControl(frm);\r\n"
"    TControl(la).Left := -3000;\r\n"
"    TLabel(la).Caption := '0';\r\n"
"    TComponent(la).Name := 'lblMlyAcc';\r\n"
"    gb := TComponent(frm).FindComponent('GroupBox1');\r\n"
"    if gb <> nil then\r\n"
"    begin\r\n"
"      lbl := TLabel.Create(TComponent(frm));\r\n"
"      TControl(lbl).Parent := TWinControl(gb);\r\n"
"      TControl(lbl).Left := 8; TControl(lbl).Top := 42;\r\n"
"      TLabel(lbl).Caption := 'Maliyet: -';\r\n"
"      TLabel(lbl).Font.Color := 8388608;\r\n"
"      TComponent(lbl).Name := 'lblGridTopMly';\r\n"
"    end;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
# ---- KarCiz: Maliyet (ANA_STOKKODU) + Kar% (gKarAlan) + Kalan (BLPAKETKODU) GORUNTU cizimi -------------
"procedure KarCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var frm: TObject; ds: TDataSet; blst: String; s: String; unitc: Integer; fiyat: Extended; maliyet: Extended; mik: Extended; x: Integer; rowc: Integer;\r\n"
"begin\r\n"
"  if (Column.FieldName <> gMalAlan) and (Column.FieldName <> gAdetAlan) and (Column.FieldName <> gKarAlan) and (Column.FieldName <> gKalAlan) and (Column.FieldName <> gTarAlan) then Exit;\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
# Kullanicinin kolon arkaplan/yazi rengini koru (Gorunumu Kaydet) -> yoksa default (try/except).
"  try TDBGrid(Sender).Canvas.Brush.Color := TColumn(Column).Color; except end;\r\n"
"  try TDBGrid(Sender).Canvas.Font.Color := TColumn(Column).Font.Color; except end;\r\n"
"  TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
"  if Column.FieldName = gKalAlan then s := FormatFloat('0.##', KalanMik(blst))\r\n"
"  else if Column.FieldName = gTarAlan then s := SonAlisTar(blst)\r\n"
"  else\r\n"
"  begin\r\n"
"    mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"    fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"    unitc := UnitMly(blst);\r\n"
"    maliyet := unitc / 100.0;\r\n"
"    if Column.FieldName = gMalAlan then\r\n"
"    begin\r\n"
"      rowc := Round(unitc * mik);\r\n"
"      s := FormatFloat('0.00', rowc / 100.0);\r\n"
"    end\r\n"
"    else if Column.FieldName = gAdetAlan then\r\n"
"    begin\r\n"
"      if maliyet > 0 then s := FormatFloat('0.00', maliyet) else s := '-';\r\n"
"    end\r\n"
"    else\r\n"
"    begin\r\n"
"      if maliyet <= 0 then begin if fiyat > 0 then s := '%100' else s := '-'; end\r\n"
"      else s := FormatFloat('0.0', (fiyat - maliyet) / maliyet * 100) + '%';\r\n"
"    end;\r\n"
"  end;\r\n"
"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
"end;\r\n\r\n"
# ---- MaliyetTopla: tum satirlari BIR KEZ dolas, maliyet*miktar topla (onbellekli, paint DISI) -----------
"procedure MaliyetTopla(frm: TObject);\r\n"
"var ds: TDataSet; lt: TObject; blst: String; rno: Integer; total: Extended; mik: Extended;\r\n"
"begin\r\n"
"  if gBusy then Exit;\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
# Satir duzenleniyorsa (Modified) DOKUNMA: ds.First Post'u zorlar -> hucre duzenleyicisi oksuz kalir (beyaz kutu).
"  if ds.Modified then Exit;\r\n"
"  lt := TComponent(frm).FindComponent('lblGridTopMly');\r\n"
"  if lt = nil then Exit;\r\n"
"  gBusy := True;\r\n"
"  rno := ds.RecNo;\r\n"
"  total := 0;\r\n"
"  ds.DisableControls;\r\n"
"  try\r\n"
"    ds.First;\r\n"
"    while not ds.Eof do\r\n"
"    begin\r\n"
"      blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"      mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"      if blst <> '' then total := total + (UnitMly(blst) / 100.0) * mik;\r\n"
"      ds.Next;\r\n"
"    end;\r\n"
"    if rno >= 1 then ds.RecNo := rno;\r\n"
"  except end;\r\n"
"  ds.EnableControls;\r\n"
"  TLabel(lt).Caption := 'Maliyet: ' + FormatFloat('0.00', total);\r\n"
"  gBusy := False;\r\n"
"end;\r\n\r\n"
# ---- KarGir: OnColExit -> kolonlari garantile + girilen kari fiyata cevir --------------------------------
"procedure KarGir(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; blst: String; kar: Extended; unitc: Integer; maliyet: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
# stok henuz gelmemis (BLSTKODU bos) satirda HICBIR SEY yapma -> stok getirme akisina karisma.
"  if ds.FieldByName('BLSTKODU').AsString = '' then Exit;\r\n"
"  EnsureKarCols(frm);\r\n"
"  kar := ds.FieldByName(gKarAlan).AsFloat;\r\n"   # ondalik kar da calisir (AsFloat; locale derdi yok)
"  if kar <> 0 then\r\n"
"  begin\r\n"
"    blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"    unitc := UnitMly(blst);\r\n"
"    maliyet := unitc / 100.0;\r\n"
"    ds.Edit;\r\n"
"    if (blst <> '') and (maliyet > 0) then\r\n"
"      ds.FieldByName('KPB_FIYATI').AsFloat := maliyet * (1 + kar / 100.0)\r\n"
"    else\r\n"
"      MesajBilgi('Maliyet bulunamadi (son alis yok) - kar ile fiyat hesaplanamadi.', nil);\r\n"
"    try ds.FieldByName(gKarAlan).Clear; except try ds.FieldByName(gKarAlan).AsString := ''; except end; end;\r\n"
"    ds.Post;\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    if ds.Modified and (TDBGrid(Sender).SelectedField <> nil)\r\n"
"       and (TDBGrid(Sender).SelectedField.FieldName = 'KPB_FIYATI') then ds.Post;\r\n"
"  end;\r\n"
# Toplami hucreden cikista (OnColExit) guvenli anda tazele -> OnCellClick tetigine gerek yok (beyaz kutu onlenir).
"  MaliyetTopla(frm);\r\n"
"end;\r\n\r\n"
# ---- MaliyetClick: OnCellClick -> toplami guvenli anda hesapla ------------------------------------------
"procedure MaliyetClick(Column: TColumn);\r\n"
"var ds: TDataSet; frm: TObject;\r\n"
"begin\r\n"
"  if Column = nil then Exit;\r\n"
"  if Column.Field = nil then Exit;\r\n"
"  ds := TField(Column.Field).DataSet;\r\n"
"  if ds = nil then Exit;\r\n"
"  frm := TComponent(ds).Owner;\r\n"
"  MaliyetTopla(frm);\r\n"
"end;"
)


def _after(grid="DBGridHR"):
    return (
        "var g, ds: TObject;\r\n"
        "begin\r\n"
        "  if gCache = nil then gCache := TStringList.Create;\r\n"
        "  gCache.Clear;\r\n"
        "  ds := TComponent(Sender).FindComponent('ServisHr_Ds');\r\n"
        # Kar% alani cozumu: (1) parametre -> (2) OZEL ALAN auto-detect (ServisHr'de 'Kar %') -> (3) EKBILGI_4 yedek
        "  if gKarAlan = '' then begin try gKarAlan := GetParamsValue('KAR_GIRIS_ALANI', ''); except end; end;\r\n"
        "  if gKarAlan = '' then gKarAlan := OzelAlanBul(TDataSet(ds), 'Kar %', 'Kâr %');\r\n"
        "  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
        # Maliyet/Kalan ozel alanlari (bulunmazsa '' kalir -> EnsureKarCols synth ANA_STOKKODU/BLPAKETKODU'ya duser)
        "  if gMalAlan = '' then gMalAlan := OzelAlanBul(TDataSet(ds), 'Maliyet', '');\r\n"
        # Adet Maliyet = BIRIM son alis (miktarla carpilmaz). Kullanici 'Adet Maliyet'/'Birim Maliyet' ozel alani tanimlar.
        "  if gAdetAlan = '' then gAdetAlan := OzelAlanBul(TDataSet(ds), 'Adet Maliyet', 'Birim Maliyet');\r\n"
        "  if gKalAlan = '' then gKalAlan := OzelAlanBul(TDataSet(ds), 'Kalan Mik.', 'Kalan');\r\n"
        # Son Alis Tarihi ozel alani (ServisHr'de BASLIK='Son Alış Tarihi'); yoksa gTarAlan='' kalir -> kolon eklenmez.
        "  if gTarAlan = '' then gTarAlan := OzelAlanBul(TDataSet(ds), 'Son Alış Tarihi', 'Son Alis Tarihi');\r\n"
        "  EnsureKarCols(Sender);\r\n"
        "  MaliyetTopla(Sender);\r\n"
        "  g := TComponent(Sender).FindComponent('" + grid + "');\r\n"
        "  if g = nil then Exit;\r\n"
        "  SetEventMethod(g, 'OnDrawColumnCell', 'KarCiz');\r\n"
        "  SetEventMethod(g, 'OnColExit', 'KarGir');\r\n"
        # OnCellClick -> MaliyetClick KALDIRILDI: her tiklamada imlec gezdirmek hucre duzenleyicisini oksuz
        # birakip "beyaz kutu" artigina yol aciyordu. Toplam artik OnColExit'te (KarGir) guvenli anda tazeleniyor.
        # .agr (kolon sira/renk/genislik) native yuklenir -> ozel alan kolonlari icin Gorunumu Kaydet kalicidir.
    )


def generate(form_cls="TK_ServisF", grid="DBGridHR"):
    """Servis grid: Maliyet + DÜZENLENEBİLİR Kar% (parametreli alan) + Kalan Mik. (TEK paket).
    Kolonlar script tarafından başa sabitlenir (Maliyet 0, Kalan 1); Kar% sonda. Önbellekli, FB+MSSQL uyumlu."""
    return {"genel_script": _GENEL, "after_script": _after(grid), "form_cls": form_cls, "grid": grid}


def build_package(res, out_path, *, template_path, paket_adi, lisans_b64=None, pcuser_b64=None):
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid: Maliyet(toplam)+Adet Maliyet(birim)+Kar%+Kalan+Son Alis Tarihi Ozel Alan ile native (tasinabilir+renklenebilir), onbellekli (FB+MSSQL)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )


if __name__ == "__main__":
    import os, sys, re
    WG = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, WG)
    import wolvox_paket as wp
    TPL = os.path.join(WG, "template_buton.asspack")   # KORUMA=0, lisanssiz, duz GENELSCRIPT store
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "servis_grid_kar.asspack")
    build_package(generate(), out, template_path=TPL,
                  paket_adi="Servis Fisi - Maliyet + Kar% + Kalan (grid)")
    full = wp.decode_asspack_full(out)
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", wp.decode_asspack(out)["xml"])
    allscr = wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("FORM  :", full["form_cls"], "| EventName:", full["scripts"].get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert "OzelAlanBul" in allscr and "OZELALANTANIM" in allscr, "Ozel Alan auto-detect eksik"
    assert "gMalAlan" in allscr and "gKalAlan" in allscr, "Maliyet/Kalan alanlari eksik"
    assert "gAdetAlan" in allscr and "Adet Maliyet" in allscr, "Adet Maliyet (birim) alani eksik"
    assert "gTarAlan" in allscr and "SonAlisTar" in allscr, "Son Alis Tarihi kolonu eksik"
    assert "DayOf" in allscr and "YearOf" in allscr, "tarih bicimleme (DayOf/YearOf) eksik"
    assert ("FATURA_DURUMU IN (5,7)" in allscr and "IRSALIYE_DURUMU IN (2,5)" in allscr
            and "TEKLIF_TURU IN (1,3)" in allscr), "Ctrl+A alis (fatura+irsaliye+teklif) sorgusu eksik"
    assert "SELECT FIRST" not in allscr.upper() and "SELECT TOP" not in allscr.upper(), "SQL FIRST/TOP olmamali (FB+MSSQL)"
    assert ("KarCiz" in allscr and "UnitMly" in allscr
            and "KalanMik" in allscr), "GENELSCRIPT proc eksik"
    assert "AsGenel1" not in allscr, "AsGenel1 bu kapsamda derlenmiyor -> kalmamali"
    assert "Canvas.Brush.Color" in allscr, "kolon renk korumasi eksik"
    assert ("SetEventMethod" in allscr and "OnDrawColumnCell" in allscr
            and "OnColExit" in allscr), "olay baglama eksik"
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek).")
