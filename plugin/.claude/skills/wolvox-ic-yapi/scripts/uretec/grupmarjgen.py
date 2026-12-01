# -*- coding: utf-8 -*-
"""
grupmarjgen.py — GRUP BAZLI KAR MARJI + ISKONTO -> FATURA (otomatik). YENI TABLO YOK.

SATIS FATURASI (TK_FaturaF) satirina stok eklenince, faturanin CARISININ GRUBUNA gore satis fiyatini ve
cari iskontosunu OTOMATIK doldurur. Tanimlar MEVCUT bir alanda tutulur (yeni tablo YOK, sema DEGISMEZ):
  GRUP.ACIKLAMA (cari grubu satiri, MODUL='CARI') = 'KM:<marj>;IO:<iskonto>'   ornek: 'KM:25;IO:10'
    KM: = Kar Marji % (maliyetten fiyat uretir)   IO: = Iskonto % (ISK_ORAN_CARI'ye yazilir)
  Degerleri "Grup Marj Tanimlari" editoru (grup_marj_editor.asspack) GRUP.ACIKLAMA'ya yazar.

Satirda:
  * fiyat = sonAlis * (1 + KM/100)  -> YUKARI <YUVARLAMA> yuvarla (varsayilan 100: 1769 -> 1800) -> KPB_FIYATI
    sonAlis (taban) = Ctrl+A "en son alis": alis fatura (5,7) + irsaliye (2,5) + teklif (1,3) UNION, en yeni.
  * ISK_ORAN_CARI := IO   (ekrandaki "Cari Iskontosu"; oran girilince native tutar hesaplar)
  * KM:/IO: yoksa o alan ATLANIR (ikisi de yoksa satira hic dokunulmaz -> native fiyat/iskonto korunur).

YONTEM = faturakargen ile AYNI kanitlanmis coklu-hook (satisa_izin_verme_native.asspack sablonu):
  Item2 FaturaHr_Ds.AfterOpen (global init + OnDataChange izleyici BB_GrupMarjIzle),
  Item1 FaturaHr_Ds.BeforePost (FiyatUygula yedek).
Izleyici satir basina bir kez uygular (gUygFor); ilk otomatik degerden sonra ELLE degisikligi EZMEZ.
In-edit yazdigimiz icin native toplam/KDV/iskonto recalc kendiliginden calisir.
KORUMA=0 + lisanssiz. DB'ye yalniz kullanicinin kaydettigi fatura satiri yazilir.

ONKOSUL: Grup Marj Tanimlari editorunden cari gruplarina KM/IO girilmis olmali (GRUP.ACIKLAMA).

!!! CANLI TEST (test sirkette):
  T3) Grubu 'KM:25;IO:10' olan cariye fatura, stok ekle -> fiyat sonAlis*1.25 yukari-100 + Cari Iskontosu %10
      otomatik mi? Toplam/KDV/iskonto tutar dogru mu?
  T4) ACIKLAMA'da KM/IO yoksa native fiyat/iskonto bozulmuyor mu?
"""
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

# EN SON ALIŞ (taban) = faturakargen/gridkargen ile AYNI Ctrl+A alis union'i. blst stok BLKODU.
_SQL = (
    "SELECT CAST(ROUND(COALESCE(FY,0)*100,0) AS INTEGER) MLY FROM ("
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
"  gCache: TStringList;\r\n"       # son alis cents: MLY_<blst>
"  gAcC: TStringList;\r\n"         # cari grubu ACIKLAMA: A_<cariBl> ('~' = yok)
"  gBusy: Boolean;\r\n"
"  gFrm: TObject;\r\n"
"  gIzleyici: TDataSource;\r\n"
"  gUygFor: string;\r\n"
"  gYuvarla: Integer;\r\n\r\n"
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
# --- fatura basligindaki carinin BLKODU'su ---
"function CurCari: string;\r\n"
"begin\r\n"
"  Result := '';\r\n"
"  try Result := Fatura_Ds.FieldByName('BLCRKODU').AsString; except end;\r\n"
"end;\r\n\r\n"
# --- carinin grubunun ACIKLAMA'si (GRUP.ACIKLAMA, MODUL='CARI'), onbellekli ---
"function CariAcikla(cariBl: string): string;\r\n"
"var q: TDataSet; key, v: string;\r\n"
"begin\r\n"
"  Result := ''; if cariBl = '' then Exit;\r\n"
"  key := 'A_' + cariBl;\r\n"
"  if (gAcC <> nil) and (gAcC.IndexOfName(key) >= 0) then begin v := gAcC.Values[key]; if v = '~' then Result := '' else Result := v; Exit; end;\r\n"
"  try\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT G.ACIKLAMA AC FROM CARI C JOIN GRUP G ON UPPER(G.GRUP_ADI)=UPPER(C.GRUBU) WHERE C.BLKODU=' + cariBl + ' AND G.MODUL=''CARI''');\r\n"
"    if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('AC').AsString;\r\n"
"  except Result := ''; end;\r\n"
"  if gAcC <> nil then begin if Result = '' then gAcC.Values[key] := '~' else gAcC.Values[key] := Result; end;\r\n"
"end;\r\n\r\n"
# --- ACIKLAMA icinde 'KM:'/'IO:' isaretcisinden sonraki sayiyi oku; -1 = yok ---
"function AcNum(ac, marker: string): Extended;\r\n"
"var p, i, dv: Integer; c: Char; whole, frac: string; seendot: Boolean;\r\n"
"begin\r\n"
"  Result := -1;\r\n"
"  p := Pos(marker, UpperCase(ac));\r\n"
"  if p = 0 then Exit;\r\n"
"  i := p + Length(marker); whole := ''; frac := ''; seendot := False;\r\n"
"  while (i <= Length(ac)) and (ac[i] = ' ') do i := i + 1;\r\n"
"  while i <= Length(ac) do\r\n"
"  begin\r\n"
"    c := ac[i];\r\n"
"    if (c >= '0') and (c <= '9') then begin if seendot then frac := frac + c else whole := whole + c; end\r\n"
"    else if ((c = '.') or (c = ',')) and (not seendot) then seendot := True\r\n"
"    else Break;\r\n"
"    i := i + 1;\r\n"
"  end;\r\n"
"  if (whole = '') and (frac = '') then Exit;\r\n"
"  Result := StrToIntDef(whole, 0);\r\n"
"  if frac <> '' then begin dv := 1; for i := 1 to Length(frac) do dv := dv * 10; Result := Result + StrToIntDef(frac, 0) / dv; end;\r\n"
"end;\r\n\r\n"
# --- aktif satira grup fiyat (KM) + cari iskonto (IO) yaz (in-edit). gBusy reentrancy guard. ---
"procedure FiyatUygula;\r\n"
"var blst, cariBl, ac: string; marj, isk, maliyet, fiyat: Extended; unitc, k: Integer;\r\n"
"begin\r\n"
"  if gBusy then Exit;\r\n"
"  if FaturaHr_Ds = nil then Exit;\r\n"
"  if not (FaturaHr_Ds.State in [dsEdit, dsInsert]) then Exit;\r\n"
"  blst := FaturaHr_Ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  cariBl := CurCari; if cariBl = '' then Exit;\r\n"
"  ac := CariAcikla(cariBl);\r\n"
"  marj := AcNum(ac, 'KM:'); isk := AcNum(ac, 'IO:');\r\n"
"  if (marj < 0) and (isk < 0) then Exit;\r\n"           # grup tanimli degil -> native birak
"  gBusy := True;\r\n"
"  try\r\n"
"    if marj >= 0 then\r\n"
"    begin\r\n"
"      unitc := UnitMly(blst); maliyet := unitc / 100.0;\r\n"
"      if maliyet > 0 then\r\n"
"      begin\r\n"
"        fiyat := maliyet * (1 + marj / 100.0);\r\n"
"        if gYuvarla > 0 then begin k := Trunc(fiyat / gYuvarla); if (k * gYuvarla) < fiyat then k := k + 1; fiyat := k * gYuvarla; end;\r\n"
"        FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat := fiyat;\r\n"
"      end;\r\n"
"    end;\r\n"
"    if isk >= 0 then begin try FaturaHr_Ds.FieldByName('ISK_ORAN_CARI').AsFloat := isk; except end; end;\r\n"
"    gUygFor := blst;\r\n"
"  finally gBusy := False; end;\r\n"
"end;\r\n\r\n"
# --- OnDataChange izleyici: stok degisince bayragi sifirla, satir basina bir kez uygula (elle degisikligi ezme) ---
"procedure FiyatIzle(Sender: TObject; Field: TField);\r\n"
"var blst: string;\r\n"
"begin\r\n"
"  if gBusy then Exit;\r\n"
"  if FaturaHr_Ds = nil then Exit;\r\n"
"  if not (FaturaHr_Ds.State in [dsEdit, dsInsert]) then Exit;\r\n"
"  if (Field <> nil) and (Field.FieldName = 'BLSTKODU') then gUygFor := '';\r\n"
"  blst := FaturaHr_Ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then begin gUygFor := ''; Exit; end;\r\n"
"  if gUygFor = blst then Exit;\r\n"
"  FiyatUygula;\r\n"
"end;\r\n\r\n"
# --- runtime TDataSource izleyici olustur + FaturaHr_Ds'ye bagla (faturakargen deseni) ---
"procedure IzleyiciBagla;\r\n"
"var ds: TObject;\r\n"
"begin\r\n"
"  if gFrm = nil then Exit;\r\n"
"  ds := TComponent(gFrm).FindComponent('BB_GrupMarjIzle');\r\n"
"  if ds = nil then\r\n"
"  begin\r\n"
"    gIzleyici := TDataSource.Create(TComponent(gFrm));\r\n"
"    TComponent(gIzleyici).Name := 'BB_GrupMarjIzle';\r\n"
"    TDataSource(gIzleyici).DataSet := TDataSet(FaturaHr_Ds);\r\n"
"    try SetEventMethod(gIzleyici, 'OnDataChange', 'FiyatIzle'); except end;\r\n"
"  end;\r\n"
"end;"
)

# Item2 AfterOpen govdesi. Dis 'end' YOK (motor ekler). Lokal var YOK.
UI_BODY = (
"begin\r\n"
"  try gYuvarla := StrToIntDef(GetParamsValue('YUVARLAMA', '100'), 100); except gYuvarla := 100; end;\r\n"
"  if gYuvarla < 0 then gYuvarla := 0;\r\n"
"  if gCache = nil then gCache := TStringList.Create;\r\n"
"  gCache.Clear;\r\n"
"  if gAcC = nil then gAcC := TStringList.Create;\r\n"
"  gAcC.Clear;\r\n"
"  gUygFor := '';\r\n"
"  gFrm := TComponent(FaturaHr_Ds).Owner;\r\n"
"  if gFrm = nil then Exit;\r\n"
"  IzleyiciBagla;"
)

# Item1 BeforePost govdesi = YEDEK.
KAR_BODY = (
"begin\r\n"
"  FiyatUygula;"
)


def _strip_params(tpf):
    anchor = b"\x06Params\x0e"
    i = tpf.find(anchor)
    if i < 0:
        return tpf
    coll = i + len(anchor) - 1
    p = coll + 1

    def skip_value(p):
        t = tpf[p]; p += 1
        if t == 0x00: return p
        if t == 0x02: return p + 1
        if t == 0x03: return p + 2
        if t == 0x04: return p + 4
        if t == 0x05: return p + 10
        if t in (0x06, 0x07): return p + 1 + tpf[p]
        if t in (0x08, 0x09): return p
        if t == 0x0a: return p + 4 + struct.unpack_from("<i", tpf, p)[0]
        if t == 0x0b:
            while tpf[p] != 0x00: p += 1 + tpf[p]
            return p + 1
        if t == 0x0c: return p + 4 + struct.unpack_from("<i", tpf, p)[0]
        if t == 0x12: return p + 4 + struct.unpack_from("<i", tpf, p)[0] * 2
        if t == 0x13: return p + 8
        if t == 0x14: return p + 4 + struct.unpack_from("<i", tpf, p)[0]
        if t in (0x0f, 0x10, 0x11): return p + 8 + (2 if t == 0x0f else 0)
        if t == 0x0e:
            while tpf[p] == 0x01:
                p += 1
                while tpf[p] != 0x00:
                    p += 1 + tpf[p]; p = skip_value(p)
                p += 1
            return p + 1
        raise ValueError("bilinmeyen TPF0 tipi 0x%02x @ %d" % (t, p - 1))

    while p < len(tpf) and tpf[p] == 0x01:
        p += 1
        while tpf[p] != 0x00:
            p += 1 + tpf[p]
            p = skip_value(p)
        p += 1
    p += 1
    return tpf[:coll] + b"\x0e\x00" + tpf[p:]


def _retarget(tpf, old_typed, new_str):
    newf = b"\x06" + bytes([len(new_str)]) + new_str.encode("cp1254")
    if tpf.count(old_typed) != 1:
        raise ValueError("retarget pattern benzersiz degil: %r (%d)" % (old_typed, tpf.count(old_typed)))
    return tpf.replace(old_typed, newf, 1)


def build(template_path, out_path, paket_adi="Grup Bazli Kar Marji + Iskonto -> Fatura (otomatik)"):
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    tpf = wp.paket_data_decode(m.group(1))

    tpf = _strip_params(tpf)
    tpf = wp._patch_longstr_after(tpf, b"GENELSCRIPT", GENELSCRIPT.encode("cp1254"))
    tpf = wp._patch_longstr_after(tpf, b"AfterScript", KAR_BODY.encode("cp1254"))   # Item1 BeforePost
    tpf = wp._patch_longstr_after(tpf, b"BeforeScript", UI_BODY.encode("cp1254"))   # Item2 AfterOpen
    tpf = _retarget(tpf, b"\x06\x06Script", "FaturaHr_Ds")      # Item2 CompName: Script -> FaturaHr_Ds
    tpf = _retarget(tpf, b"\x06\x07OnStart", "AfterOpen")       # Item2 EventName: OnStart -> AfterOpen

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
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "grup_marj_fiyat.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out); sc = full["scripts"]
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", wp.decode_asspack(out)["xml"])
    allscr = wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("EventName(items):", sc.get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert set(sc.get("EventName") or []) >= {"BeforePost", "AfterOpen"}, "AfterOpen/BeforePost yok: %s" % sc.get("EventName")
    assert "CariAcikla" in allscr and "FiyatUygula" in allscr and "UnitMly" in allscr and "AcNum" in allscr, "GENELSCRIPT proc eksik"
    assert "GRUP G ON UPPER(G.GRUP_ADI)" in allscr and "G.MODUL=''CARI''" in allscr and "G.ACIKLAMA" in allscr, "GRUP.ACIKLAMA sorgusu yok"
    assert "'KM:'" in allscr and "'IO:'" in allscr, "KM/IO isaretcisi yok"
    assert "ISK_ORAN_CARI" in allscr, "cari iskonto set yok"
    assert "CARI_GRUP_MARJ" not in allscr, "eski tablo referansi kaldi"
    assert ("FATURA_DURUMU IN (5,7)" in allscr and "IRSALIYE_DURUMU IN (2,5)" in allscr
            and "TEKLIF_TURU IN (1,3)" in allscr), "Ctrl+A alis sorgusu eksik"
    assert "SELECT FIRST" not in allscr.upper() and "SELECT TOP" not in allscr.upper(), "SQL FIRST/TOP olmamali (FB+MSSQL)"
    assert "k * gYuvarla" in allscr and "GetParamsValue('YUVARLAMA'" in allscr, "yukari yuvarlama eksik"
    assert "SetEventMethod" in allscr and "OnDataChange" in allscr and "TDataSource.Create" in allscr, "OnDataChange izleyici eksik"
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek: T3-T4).")
