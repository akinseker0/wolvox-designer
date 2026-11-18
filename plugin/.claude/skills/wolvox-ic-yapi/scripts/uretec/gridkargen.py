# -*- coding: utf-8 -*-
"""
gridkargen.py — Servis grid'inde Maliyet (display) + DÜZENLENEBİLİR Kar % + Kalan Mik. (TEK paket).

- Kar giriş alanı PARAMETRELİ: GetParamsValue('KAR_GIRIS_ALANI','EKBILGI_4') — müşteri özel alanlarıyla
  ÇAKIŞMAZ (standart SERVISHR alanı), FB+MSSQL uyumlu. EKBILGI_4 doluysa kurulumda başka boş alana çevrilir.
- KOLON KONUMU: script KENDİSİ sabitler -> Maliyet BAŞA (index 0), Kalan ikinci (index 1).
  Düzenlenebilir Kar% kolonu SONDA kalır (onu native giriş kolonlarının arasına/öne almak Wolvox stok-ekleme
  akışını bozuyor -> "invalid float"). Konum SADECE kolon (yeniden) eklenirken set edilir (stok girişi
  sırasında dokunulmaz). .agr/'görünümü kaydet' yaklaşımı denendi, buglıydı (MD5 + stok-ekleme) -> BIRAKILDI.
- PERFORMANS: Maliyet/Kalan STOKHR sorgulari stok başına bir kez yapılıp gCache'te saklanır (OnDrawColumnCell
  her boyamada SQL atmaz). gCache her OnActivate'te temizlenir -> form yeniden açılınca taze (üretim sonrası
  Kalan güncellenir). Float okuma try/except korumalı (invalid float olmaz).
- Kar girişi OnColExit'te: % yaz -> maliyet*(1+%/100) ile KPB_FIYATI hesapla, tampon alanı temizle.

NOT (ayrı paketler): bu GRID paketidir. "Teslim Edildi -> otomatik üretim" AYRI bir pakettir
(fisdrmuretimgen); farklı tetikleyici (servis formu durum combosu) olduğu için bilerek ayrı tutuluyor.
"""

_SQL = (
    "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
    "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
)

# Kalan (mevcut) stok = net STOKHR giris - cikis. DOUBLE doner. FB+MSSQL uyumlu.
_SQLKALAN = (
    "SELECT COALESCE(SUM(KPB_GMIK),0) - COALESCE(SUM(KPB_CMIK),0) MK FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0"
)

_GENEL = (
"var gKarAlan: string;\r\n"
"var gCache: TStringList;\r\n\r\n"
# ---- Onbellekli maliyet (son alis). Stok basina bir kez sorgula; StrToIntDef guvenli. ----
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
# ---- Onbellekli kalan (net stok). Float okuma try/except korumali -> invalid float OLMAZ. ----
"function KalanMik(blst: string): Extended;\r\n"
"var q: TDataSet; key, v: string;\r\n"
"begin\r\n"
"  Result := 0; if blst = '' then Exit;\r\n"
"  key := 'KLN_' + blst;\r\n"
"  if (gCache <> nil) and (gCache.IndexOfName(key) >= 0) then\r\n"
"  begin\r\n"
"    v := gCache.Values[key];\r\n"
"    try Result := StrToFloat(v); except Result := 0; end;\r\n"
"    Exit;\r\n"
"  end;\r\n"
"  q := QueryCreate(Wolvox_DB, '" + _SQLKALAN + "');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('MK').AsFloat;\r\n"
"  if gCache <> nil then begin try gCache.Values[key] := FloatToStr(Result); except end; end;\r\n"
"end;\r\n\r\n"
# ---- .agr okuyucu (INI): [section] key degeri ----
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
"function AgrColor(v: string): Integer;\r\n"
"begin\r\n"
"  Result := 0; v := Trim(v); if v = '' then Exit;\r\n"
"  try Result := StrToInt(v); except Result := 0; end;\r\n"
"end;\r\n\r\n"
# ---- AgrUygula: .agr'deki TUM kolonlara sira(INDEX)+genislik+gorunurluk+renk uygula --------------------
# Kullanici 'Gorunumu Kaydet' ile Kar% dahil kolonlari tasiyip renklendirebilsin diye. SADECE OnActivate'te
# (kolonlar yeni eklenince) cagrilir -> stok-ekleme akisina karismaz (eski 'invalid float' o yuzdendi).
"procedure AgrUygula(grid: TObject);\r\n"
"var sl, names: TStringList; path, v, fn, ln: string; col: TObject; i: Integer; g: TDBGrid;\r\n"
"begin\r\n"
"  try\r\n"
"    path := AsGenel1.GridDizini + TComponent(grid).Owner.ClassName + '_' + TComponent(grid).Name + '.agr';\r\n"
"    if not FileExists(path) then Exit;\r\n"
"    g := TDBGrid(grid);\r\n"
"    sl := TStringList.Create; names := TStringList.Create;\r\n"
"    try\r\n"
"      sl.LoadFromFile(path);\r\n"
"      for i := 0 to sl.Count - 1 do\r\n"
"      begin\r\n"
"        ln := Trim(sl[i]);\r\n"
"        if (Length(ln) >= 3) and (ln[1] = '[') and (ln[Length(ln)] = ']') then\r\n"
"          names.Add(Copy(ln, 2, Length(ln) - 2));\r\n"
"      end;\r\n"
"      for i := 0 to names.Count - 1 do\r\n"
"      begin\r\n"
"        fn := names[i]; if fn = '' then Continue;\r\n"
"        col := GriddeAlanBulCol(g, fn); if col = nil then Continue;\r\n"
"        v := AgrGet(sl, fn, 'WIDTH');      if v <> '' then try SetPropValue(col, 'Width', StrToInt(v)); except end;\r\n"
"        v := AgrGet(sl, fn, 'VISIBLE');    if v <> '' then try SetPropValue(col, 'Visible', (v = '1') or (UpperCase(v) = 'TRUE')); except end;\r\n"
"        v := AgrGet(sl, fn, 'COLOR');      if v <> '' then try SetPropValue(col, 'Color', AgrColor(v)); except end;\r\n"
"        v := AgrGet(sl, fn, 'FONT_COLOR'); if v <> '' then try SetPropValue(TColumn(col).Font, 'Color', AgrColor(v)); except end;\r\n"
"      end;\r\n"
"      for i := 0 to names.Count - 1 do\r\n"
"      begin\r\n"
"        fn := names[i]; if fn = '' then Continue;\r\n"
"        v := AgrGet(sl, fn, 'INDEX'); if v = '' then Continue;\r\n"
"        col := GriddeAlanBulCol(g, fn); if col = nil then Continue;\r\n"
"        try TColumn(col).Index := StrToInt(v); except end;\r\n"
"      end;\r\n"
"    finally names.Free; sl.Free; end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
# ---- EnsureKarCols: kolonlar yoksa (yeniden) ekle. Konum SADECE burada (ekleme aninda) set edilir. ----
"procedure EnsureKarCols(frm: TObject);\r\n"
"var grid: TObject; col: TObject; fcol: TObject; la: TObject; gb: TObject; lbl: TObject;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  grid := TComponent(frm).FindComponent('DBGridHR');\r\n"
"  if grid = nil then Exit;\r\n"
# Varlik ayraci: ANA_STOKKODU'nun NATIVE kolonu YOK -> bu kolon varsa bizim ekledigimizdir; yoksa reload olmus.
"  if GriddeAlanBulCol(TDBGrid(grid), 'ANA_STOKKODU') = nil then\r\n"
"  begin\r\n"
"    col := GridColumnAdd(grid, 'ANA_STOKKODU', 'Maliyet', 90);\r\n"
"    if col <> nil then begin try TColumn(col).Index := 0; except end; end;\r\n"   # Maliyet BASA
# Kar giris alani: ayni FieldName'li NATIVE kolon kar degerini kopyalamasin diye once GIZLE, sonra ekle (SONDA).
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gKarAlan);\r\n"
"    if fcol <> nil then SetPropValue(fcol, 'Visible', False);\r\n"
"    col := GridColumnAdd(grid, gKarAlan, 'Kar % Gir', 80);\r\n"
"    if col <> nil then SetPropValue(col, 'ReadOnly', False);\r\n"               # Kar% SONDA kalir (one alinca stok-ekleme bozulur)
"    col := GridColumnAdd(grid, 'BLPAKETKODU', 'Kalan Mik.', 75);\r\n"
"    if col <> nil then begin try TColumn(col).Index := 1; except end; end;\r\n"  # Kalan IKINCI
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
"  if (Column.FieldName <> 'ANA_STOKKODU') and (Column.FieldName <> gKarAlan) and (Column.FieldName <> 'BLPAKETKODU') then Exit;\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  if Column.FieldName = 'BLPAKETKODU' then\r\n"
"  begin\r\n"
"    TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
"    mik := KalanMik(blst);\r\n"
"    s := FormatFloat('0.##', mik);\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"    fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"    unitc := UnitMly(blst);\r\n"
"    maliyet := unitc / 100.0;\r\n"
"    if Column.FieldName = 'ANA_STOKKODU' then\r\n"
"    begin\r\n"
"      rowc := Round(unitc * mik);\r\n"
"      s := FormatFloat('0.00', rowc / 100.0);\r\n"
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
"var ds: TDataSet; lt: TObject; blst: String; rno: Integer; total: Extended; unitc: Integer; mik: Extended;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
"  lt := TComponent(frm).FindComponent('lblGridTopMly');\r\n"
"  if lt = nil then Exit;\r\n"
"  rno := ds.RecNo;\r\n"
"  ds.DisableControls;\r\n"
"  total := 0;\r\n"
"  ds.First;\r\n"
"  while not ds.Eof do\r\n"
"  begin\r\n"
"    blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"    mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"    if blst <> '' then total := total + (UnitMly(blst) / 100.0) * mik;\r\n"
"    ds.Next;\r\n"
"  end;\r\n"
"  if rno >= 1 then ds.RecNo := rno;\r\n"
"  ds.EnableControls;\r\n"
"  TLabel(lt).Caption := 'Maliyet: ' + FormatFloat('0.00', total);\r\n"
"end;\r\n\r\n"
# ---- KarGir: OnColExit -> kolonlari garantile + girilen kari fiyata cevir --------------------------------
"procedure KarGir(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; blst: String; karS: String; kar: Extended; unitc: Integer; maliyet: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
# stok henuz gelmemis (BLSTKODU bos) satirda HICBIR SEY yapma -> stok getirme akisina karisma.
"  if ds.FieldByName('BLSTKODU').AsString = '' then Exit;\r\n"
"  EnsureKarCols(frm);\r\n"
"  karS := Trim(ds.FieldByName(gKarAlan).AsString);\r\n"
"  kar := StrToIntDef(karS, 0);\r\n"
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
"    ds.FieldByName(gKarAlan).AsString := '';\r\n"
"    ds.Post;\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    if ds.Modified and (TDBGrid(Sender).SelectedField <> nil)\r\n"
"       and (TDBGrid(Sender).SelectedField.FieldName = 'KPB_FIYATI') then ds.Post;\r\n"
"  end;\r\n"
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
        "var g: TObject;\r\n"
        "begin\r\n"
        "  gKarAlan := GetParamsValue('KAR_GIRIS_ALANI', 'EKBILGI_4');\r\n"
        "  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
        "  if gCache = nil then gCache := TStringList.Create;\r\n"
        "  gCache.Clear;\r\n"
        "  EnsureKarCols(Sender);\r\n"
        "  g := TComponent(Sender).FindComponent('%s');\r\n" % grid +
        "  if g = nil then Exit;\r\n"
        "  SetEventMethod(g, 'OnDrawColumnCell', 'KarCiz');\r\n"
        "  SetEventMethod(g, 'OnColExit', 'KarGir');\r\n"
        "  SetEventMethod(g, 'OnCellClick', 'MaliyetClick');\r\n"
        "  AgrUygula(g);\r\n"   # kullanicinin kaydettigi kolon sira/renk/genislik -> Kar% dahil tasinabilir (OnActivate'te, guvenli)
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
        description="Servis grid: Maliyet+Kar%(parametreli)+Kalan, kolonlar basa sabit, onbellekli (FB+MSSQL)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
