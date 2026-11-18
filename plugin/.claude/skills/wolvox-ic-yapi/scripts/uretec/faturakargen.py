# -*- coding: utf-8 -*-
"""
faturakargen.py — SATIS FATURASI (TK_FaturaF) grid'ine:
  (1) Son Alis fiyati kolonu (salt goruntu, STOKHR son alis),
  (2) DUZENLENEBILIR Kar % kolonu (deger girince KPB_FIYATI = sonalis*(1+kar/100)),
  (3)+(4) kolon sira/renk/gorunum-kaydet = NATIVE .agr (yeni kolonlar AgrUygula ile native-gibi kalici).

CLEAN COKLU-HOOK (option 2): native olaylari EZMEZ. satisa_izin_verme_native.asspack sablonunu
(2 native binding: FaturaHr_Ds.BeforePost + Script.OnStart) klonlayip item'lari yeniden hedefler:
  - Item1  FaturaHr_Ds.BeforePost (AfterScript)  -> kar% -> fiyat  (zincir, native BeforePost'u ezmez)
  - Item2  Script.OnStart  ->  FaturaHr_Ds.AfterOpen (BeforeScript) -> kolon kur + OnDrawColumnCell + AgrUygula
OnColExit/OnCalcFields gibi native olaylar ELLENMEZ.

Kar alani PARAMETRELI: GetParamsValue('KAR_GIRIS_ALANI','EKBILGI_4') (ismail'in const-gomme hatasini yapmaz).
KORUMA=0 + lisanssiz. DB'ye sadece kullanicinin girdigi kar -> KPB_FIYATI yazilir (kullanici kaydeder).

!!! CANLI TEST NOKTALARI (yeni/temiz yontem; test sirkette dene):
  T1) Item2 retarget (OnStart->AfterOpen, Script->FaturaHr_Ds) Wolvox tarafindan kabul ediliyor mu?
  T2) GENELSCRIPT proc'lari (UnitMly/KarCiz/AgrUygula) deklaratif govdelerden CAGRILABILIYOR mu +
      SetEventMethod(grid,'OnDrawColumnCell','KarCiz') calisiyor mu? (sablonun store tipi)
  T3) BeforePost(After) icinde KPB_FIYATI set edilince toplam/KDV native dogru hesaplaniyor mu?
      (gerekirse BeforeScript'e tasinir ya da tutar alanlari elle set edilir.)
  T4) AgrUygula: AsGenel1.GridDizini / TStringList.LoadFromFile / FileExists script'te var mi?
"""
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

# son alis (birim, cents) — FB+MSSQL uyumlu (FIRST/TOP yok), BLSTKODU'ya gore en son GIRIS (KPB_GMIK>0)
_SQL = (
    "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
    "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
)

GENELSCRIPT = (
"var\r\n"
"  gKarAlan: string;\r\n"
"  gCache: TStringList;\r\n"
"  gFrm, gGrid, gCol, gFcol: TObject;\r\n"
"  gKarS, gBlst: string;\r\n"
"  gKar, gUnitc: Integer;\r\n"
"  gMaliyet: Extended;\r\n\r\n"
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
# --- renk cevir: $BBGGRR ya da ondalik TColor ---
"function AgrColor(v: string): Integer;\r\n"
"begin\r\n"
"  Result := 0; v := Trim(v); if v = '' then Exit;\r\n"
"  try Result := StrToInt(v); except Result := 0; end;\r\n"
"end;\r\n\r\n"
# --- .agr'deki TUM kolonlara sira(INDEX)+genislik+gorunurluk+renk(COLOR/FONT_COLOR) uygula ---
# (basari #3'te native grid.Load(.agr) ile yapiliyor; biz ayni etkiyi GriddeAlanBulCol/SetPropValue/
#  TColumn.Index ile riskli cast olmadan veriyoruz -> MD5 zamanlamasini baypas, kullanicinin TUM kolon
#  renk/sira/genislik ayari kalici. Bolum adlari .agr'den okunur: [FIELDNAME] bloklari.)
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
# 1) renk/genislik/gorunurluk (sira degismez)
"      for i := 0 to names.Count - 1 do\r\n"
"      begin\r\n"
"        fn := names[i]; if fn = '' then Continue;\r\n"
"        col := GriddeAlanBulCol(g, fn); if col = nil then Continue;\r\n"
"        v := AgrGet(sl, fn, 'WIDTH');      if v <> '' then try SetPropValue(col, 'Width', StrToInt(v)); except end;\r\n"
"        v := AgrGet(sl, fn, 'VISIBLE');    if v <> '' then try SetPropValue(col, 'Visible', (v = '1') or (UpperCase(v) = 'TRUE')); except end;\r\n"
"        v := AgrGet(sl, fn, 'COLOR');      if v <> '' then try SetPropValue(col, 'Color', AgrColor(v)); except end;\r\n"
"        v := AgrGet(sl, fn, 'FONT_COLOR'); if v <> '' then try SetPropValue(TColumn(col).Font, 'Color', AgrColor(v)); except end;\r\n"
"      end;\r\n"
# 2) kolon sirasi (INDEX) - GriddeAlanBulCol her seferinde yeniden bulur -> yeniden siralamaya dayanikli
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
# --- OnDrawColumnCell: Son Alis + (bos ise) hesaplanmis Kar% goster ---
"procedure KarCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var ds: TDataSet; blst, s: string; unitc: Integer; maliyet, fiyat: Extended; x: Integer;\r\n"
"begin\r\n"
"  if (Column.FieldName <> 'ANA_STOKKODU') and (Column.FieldName <> gKarAlan) then Exit;\r\n"
"  ds := FaturaHr_Ds;\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
"  unitc := UnitMly(blst); maliyet := unitc / 100.0;\r\n"
"  fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"  if Column.FieldName = 'ANA_STOKKODU' then s := FormatFloat('0.00', maliyet)\r\n"
"  else\r\n"
"  begin\r\n"
"    if Trim(ds.FieldByName(gKarAlan).AsString) <> '' then s := ds.FieldByName(gKarAlan).AsString\r\n"
"    else if maliyet <= 0 then begin if fiyat > 0 then s := '-' else s := '-'; end\r\n"
"    else s := FormatFloat('0.0', (fiyat - maliyet) / maliyet * 100) + '%';\r\n"
"  end;\r\n"
"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
"end;"
)

# AfterOpen govdesi (Item2, BeforeScript slotu). DIS 'end' YOK (motor ekler). Lokal var YOK -> global kullan.
UI_BODY = (
"begin\r\n"
"  if gKarAlan = '' then gKarAlan := GetParamsValue('KAR_GIRIS_ALANI', 'EKBILGI_4');\r\n"
"  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
"  if gCache = nil then gCache := TStringList.Create;\r\n"
"  gCache.Clear;\r\n"
"  gFrm := TComponent(FaturaHr_Ds).Owner;\r\n"
"  if gFrm = nil then Exit;\r\n"
"  gGrid := TComponent(gFrm).FindComponent('DBGridHR');\r\n"
"  if gGrid = nil then Exit;\r\n"
"  if GriddeAlanBulCol(TDBGrid(gGrid), 'ANA_STOKKODU') = nil then\r\n"
"  begin\r\n"
"    gCol := GridColumnAdd(gGrid, 'ANA_STOKKODU', 'Son Alis', 90);\r\n"
"    gFcol := GriddeAlanBulCol(TDBGrid(gGrid), gKarAlan);\r\n"
"    if gFcol <> nil then begin try SetPropValue(gFcol, 'Visible', False); except end; end;\r\n"
"    gCol := GridColumnAdd(gGrid, gKarAlan, 'Kar % Gir', 80);\r\n"
"    if gCol <> nil then begin try SetPropValue(gCol, 'ReadOnly', False); except end; end;\r\n"
"    try SetEventMethod(gGrid, 'OnDrawColumnCell', 'KarCiz'); except end;\r\n"
"    AgrUygula(gGrid);\r\n"
"  end;"
)

# BeforePost govdesi (Item1, AfterScript slotu). Kar% doluysa fiyata cevir.
KAR_BODY = (
"begin\r\n"
"  if gKarAlan = '' then gKarAlan := 'EKBILGI_4';\r\n"
"  if FaturaHr_Ds.FieldByName('BLSTKODU').AsString = '' then Exit;\r\n"
"  gKarS := Trim(FaturaHr_Ds.FieldByName(gKarAlan).AsString);\r\n"
"  if gKarS <> '' then\r\n"
"  begin\r\n"
"    gKar := StrToIntDef(gKarS, 0);\r\n"
"    if gKar <> 0 then\r\n"
"    begin\r\n"
"      gBlst := FaturaHr_Ds.FieldByName('BLSTKODU').AsString;\r\n"
"      gUnitc := UnitMly(gBlst);\r\n"
"      gMaliyet := gUnitc / 100.0;\r\n"
"      if gMaliyet > 0 then\r\n"
"      begin\r\n"
"        FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat := gMaliyet * (1 + gKar / 100.0);\r\n"
"        FaturaHr_Ds.FieldByName(gKarAlan).AsString := '';\r\n"
"      end;\r\n"
"    end;\r\n"
"  end;"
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
    allscr = "".join("".join(v) for v in (sc.get("scripts") or {}).values())
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("CompName (items):", sc.get("CompName"))
    print("EventName(items):", sc.get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert set(sc.get("EventName") or []) >= {"BeforePost", "AfterOpen"}, "AfterOpen/BeforePost yok: %s" % sc.get("EventName")
    assert "KarCiz" in allscr and "UnitMly" in allscr and "AgrUygula" in allscr, "GENELSCRIPT proc eksik"
    assert "GetParamsValue('KAR_GIRIS_ALANI'" in allscr, "parametre yok"
    assert "SetEventMethod" in allscr and "OnDrawColumnCell" in allscr
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek: T1-T4).")
