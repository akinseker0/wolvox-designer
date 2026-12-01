# -*- coding: utf-8 -*-
"""
faturamaliyetgen.py — SADE satis faturasi grid'i (TK_FaturaF/DBGridHR): YALNIZCA
  (1) Maliyet (OZEL ALAN, salt goruntu) = birim son alis * MIKTARI (satir toplami; stoktan 2+ eklenince katlanir),
  (2) Adet Maliyet (OZEL ALAN, salt goruntu) = BIRIM son alis (miktarla carpilmaz).
Son Alis / Kar% / kar->fiyat mantigi YOK. "Baska musteri" icin sade surum (faturakargen'in kirpilmisi).

- Desen: gridkargen (servis) ile AYNI -> OnActivate + SetEventMethod(grid,'OnDrawColumnCell','MalCiz') (dataset
  olayi degil; display-only oldugu icin editleme/izleyici/BeforePost GEREKMEZ -> template_buton sablonu yeter).
- Kolonlar SADECE OZEL ALAN: kullanici Fatura (urun/satir=FaturaHr) modulunde 'Maliyet' ve 'Adet Maliyet'
  (veya 'Birim Maliyet') baslikli SAYI ozel alani tanimlar; OzelAlanBul auto-detect -> OZELALANTANIM_<BLKODU>,
  SADECE FaturaHr'de kolonu olani secer. Ozel alan yoksa o kolon eklenmez (gercek bir alana dokunmaz).
- MALIYET = EN SON ALIS, Ctrl+A "son fiyat" ALIS sekmesiyle BIREBIR: ALIS FATURASI (FATURA_DURUMU IN 5,7,
  STOKHRK_ISLE=1) + ALIS IRSALIYESI (IRSALIYE_DURUMU IN 2,5, STOKHRK_ISLE=1) + ALIS TEKLIFI (TEKLIF_TURU IN 1,3)
  UNION; en yeni (ORDER BY TARIHI DESC, belge BLKODU DESC). FIRST/TOP YOK -> turetilmis tabloda ilk satir (FB+MSSQL).
- Renk: OnDrawColumnCell FillRect'ten once Canvas.Brush/Font.Color := Column.Color/Font.Color (Gorunumu Kaydet rengi).
- Onbellek: UnitMly stok basina bir kez sorgulanip gCache'te saklanir.
NOT: ekran cizimi -> YAZDIRMA/FASTREPORT ciktisinda gorunmez (alan verisi degil). KORUMA=0 + lisanssiz.
"""

# EN SON ALIS FIYATI (faturakargen ile AYNI sorgu):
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

_GENEL = (
"var gMalAlan: string;\r\n"
"var gAdetAlan: string;\r\n"
"var gCache: TStringList;\r\n\r\n"
# ---- Onbellekli maliyet (son alis, birim cents). Stok basina bir kez sorgula. ----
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
# ---- OzelAlanBul: BASLIK'i t1/t2 olan OZEL ALAN(lar)i gez, SADECE bu dataset'te (FaturaHr) kolonu OLAN'i sec. ----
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
# ---- EnsureCols: ozel alan kolonlarini salt goruntu (ReadOnly) yap. Konum/renk kullaniciya (Gorunumu Kaydet). ----
"procedure EnsureCols(frm: TObject);\r\n"
"var grid, fcol: TObject;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  grid := TComponent(frm).FindComponent('DBGridHR');\r\n"
"  if grid = nil then Exit;\r\n"
"  if gMalAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gMalAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end;\r\n"
"  if gAdetAlan <> '' then\r\n"
"  begin\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), gAdetAlan);\r\n"
"    if fcol <> nil then begin try SetPropValue(fcol, 'Visible', True); except end; try SetPropValue(fcol, 'ReadOnly', True); except end; end;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
# ---- MalCiz: Maliyet(toplam=birim*miktar) + Adet Maliyet(birim) GORUNTU cizimi ----
"procedure MalCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var frm: TObject; ds: TDataSet; blst: String; s: String; unitc: Integer; maliyet: Extended; mik: Extended; x: Integer; rowc: Integer;\r\n"
"begin\r\n"
"  if (Column.FieldName <> gMalAlan) and (Column.FieldName <> gAdetAlan) then Exit;\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('FaturaHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  try TDBGrid(Sender).Canvas.Brush.Color := TColumn(Column).Color; except end;\r\n"
"  try TDBGrid(Sender).Canvas.Font.Color := TColumn(Column).Font.Color; except end;\r\n"
"  TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
"  mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"  unitc := UnitMly(blst);\r\n"
"  maliyet := unitc / 100.0;\r\n"
"  if Column.FieldName = gMalAlan then\r\n"
"  begin\r\n"
"    rowc := Round(unitc * mik);\r\n"
"    s := FormatFloat('0.00', rowc / 100.0);\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    if maliyet > 0 then s := FormatFloat('0.00', maliyet) else s := '-';\r\n"
"  end;\r\n"
"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
"end;"
)


def _after(grid="DBGridHR"):
    return (
        "var g, ds: TObject;\r\n"
        "begin\r\n"
        "  if gCache = nil then gCache := TStringList.Create;\r\n"
        "  gCache.Clear;\r\n"
        "  ds := TComponent(Sender).FindComponent('FaturaHr_Ds');\r\n"
        "  if gMalAlan = '' then gMalAlan := OzelAlanBul(TDataSet(ds), 'Maliyet', '');\r\n"
        "  if gAdetAlan = '' then gAdetAlan := OzelAlanBul(TDataSet(ds), 'Adet Maliyet', 'Birim Maliyet');\r\n"
        "  EnsureCols(Sender);\r\n"
        "  g := TComponent(Sender).FindComponent('" + grid + "');\r\n"
        "  if g = nil then Exit;\r\n"
        "  SetEventMethod(g, 'OnDrawColumnCell', 'MalCiz');\r\n"
    )


def generate(form_cls="TK_FaturaF", grid="DBGridHR"):
    """Sade fatura grid: SADECE Maliyet(toplam) + Adet Maliyet(birim), ozel alan ile native salt-goruntu.
    Son Alis/Kar% YOK. Onbellekli, FB+MSSQL uyumlu."""
    return {"genel_script": _GENEL, "after_script": _after(grid), "form_cls": form_cls, "grid": grid}


def build_package(res, out_path, *, template_path, paket_adi, lisans_b64=None, pcuser_b64=None):
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Sade satis faturasi grid: SADECE Maliyet(toplam)+Adet Maliyet(birim) Ozel Alan ile native (salt goruntu), onbellekli (FB+MSSQL)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )


if __name__ == "__main__":
    import os, sys, re
    WG = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, WG)
    import wolvox_paket as wp
    TPL = os.path.join(WG, "template_buton.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "fatura_maliyet_sade.asspack")
    build_package(generate(), out, template_path=TPL,
                  paket_adi="Satis Faturasi - Maliyet + Adet Maliyet (sade)")
    full = wp.decode_asspack_full(out)
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", wp.decode_asspack(out)["xml"])
    allscr = wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte")
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("FORM  :", full["form_cls"], "| EventName:", full["scripts"].get("EventName"))
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert full["form_cls"] == "TK_FaturaF", "form TK_FaturaF olmali: %s" % full["form_cls"]
    assert "OzelAlanBul" in allscr and "OZELALANTANIM" in allscr, "Ozel Alan auto-detect eksik"
    assert "gMalAlan" in allscr and "gAdetAlan" in allscr and "Adet Maliyet" in allscr, "Maliyet/Adet Maliyet alanlari eksik"
    assert "FaturaHr_Ds" in allscr, "FaturaHr_Ds yok"
    assert ("Son Alis" not in allscr and "gKarAlan" not in allscr and "KarCiz" not in allscr
            and "KarHesapUygula" not in allscr), "sade surum olmali (Son Alis/Kar% kolonu/mantigi olmamali)"
    assert ("FATURA_DURUMU IN (5,7)" in allscr and "IRSALIYE_DURUMU IN (2,5)" in allscr
            and "TEKLIF_TURU IN (1,3)" in allscr), "Ctrl+A alis sorgusu eksik"
    assert "SELECT FIRST" not in allscr.upper() and "SELECT TOP" not in allscr.upper(), "SQL FIRST/TOP olmamali (FB+MSSQL)"
    assert "SetEventMethod" in allscr and "OnDrawColumnCell" in allscr, "olay baglama eksik"
    assert "Canvas.Brush.Color" in allscr, "kolon renk korumasi eksik"
    print("YAPISAL DOGRULAMALAR GECTI (canli test gerek).")
