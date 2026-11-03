# -*- coding: utf-8 -*-
"""
gridmaliyetgen.py — Servis fişi ürün grid'ine (DBGridHR) MALİYET + KAR % kolonları + anlık Toplam Maliyet.

CANLI DOĞRULANDI (2026-11, TK_ServisF/DBGridHR). Detay: references/ekran-ozellestirme.md §3.
  - Grid olayı `SetEventMethod(grid,'OnDrawColumnCell',...)` kancalanır (dataset olayları crash); hücre
    `Canvas.TextOut`, sağa hizalama `Canvas.TextWidth`. TEK handler iki kolonu da çizer (FieldName'e göre).
  - Kolonlar: grid'de native kolonu OLMAYAN alanlara (ANA_STOKKODU=Maliyet, BLMASKODU=Kar%; çakışmasız 14
    alandan). `TColumn.Index` ile hedef kolonun (KPB_FIYATI='Fiyatı') soluna konur (her OnActivate'te → kalıcı).
  - Maliyet = SON ALIŞ FİYATI: STOKHR son giriş (KPB_GMIK>0, MAX(BLKODU), SILINDI=0; cents CAST; FB+MSSQL).
    Satır maliyeti = birim/100 * MIKTARI. Satır verisi form'un ServisHr_Ds'inden okunur.
  - Kar % = (fiyat - maliyet) / maliyet * 100. Maliyet 0 & fiyat>0 → "%100" (maliyetsiz = tüm kâr); fiyat 0 → '-'.
    Fiyat değişince grid repaint → Kar otomatik güncellenir.
  - Anlık Toplam Maliyet: çizim döngüsünde biriktir (reset SIRA_NO<=1; accumulator gizli label'da cents;
    global var/RecNo YOK). Toplam label'ı "Genel Toplamlar" kutusuna (GroupBox1) parent.
NOT: handler her çizimde SQL. YAZDIRMA/FASTREPORT: ekran çizimi, alan verisi değil → çıktıda boş (pipeline).
"""

_SQL = (
    "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
    "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
)


def _genel(mly_field, kar_field, handler, show_kar, show_total, total_caption):
    vardecl = ("var frm: TObject; ds: TDataSet; q: TDataSet; blst: String; s: String; "
               "unitc: Integer; rowc: Integer; fiyat: Extended; maliyet: Extended; mik: Extended; x: Integer;")
    if show_total:
        vardecl += " acc: Integer; la: TObject; lt: TObject;"
    karcond = (" and (Column.FieldName <> '%s')" % kar_field) if show_kar else ""
    acc_block = ""
    if show_total:
        acc_block = (
            "    la := TComponent(frm).FindComponent('lblMlyAcc');\r\n"
            "    if la <> nil then\r\n"
            "    begin\r\n"
            "      if ds.FieldByName('SIRA_NO').AsInteger <= 1 then acc := rowc\r\n"
            "      else acc := StrToIntDef(TLabel(la).Caption, 0) + rowc;\r\n"
            "      TLabel(la).Caption := IntToStr(acc);\r\n"
            "      lt := TComponent(frm).FindComponent('lblGridTopMly');\r\n"
            "      if lt <> nil then TLabel(lt).Caption := '%s: ' + FormatFloat('0.00', acc / 100);\r\n" % total_caption +
            "    end;\r\n"
        )
    kar_block = ""
    if show_kar:
        kar_block = (
            "  else\r\n"
            "  begin\r\n"
            "    if blst = '' then s := ''\r\n"
            "    else if maliyet <= 0 then\r\n"
            "    begin\r\n"
            "      if fiyat > 0 then s := '%100' else s := '-';\r\n"
            "    end\r\n"
            "    else s := FormatFloat('0.0', (fiyat - maliyet) / maliyet * 100) + '%';\r\n"
            "  end;\r\n"
        )
    return (
        "procedure %s(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n" % handler +
        "%s\r\n" % vardecl +
        "begin\r\n"
        "  if (Column.FieldName <> '%s')%s then Exit;\r\n" % (mly_field, karcond) +
        "  frm := GetParentForm(TControl(Sender), True);\r\n"
        "  if frm = nil then Exit;\r\n"
        "  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
        "  if ds = nil then Exit;\r\n"
        "  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
        "  mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
        "  fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
        "  unitc := 0;\r\n"
        "  if blst <> '' then\r\n"
        "  begin\r\n"
        "    q := QueryCreate(Wolvox_DB, '%s');\r\n" % _SQL +
        "    if (q <> nil) and (not q.IsEmpty) then unitc := q.FieldByName('MLY').AsInteger;\r\n"
        "  end;\r\n"
        "  maliyet := unitc / 100;\r\n"
        "  if Column.FieldName = '%s' then\r\n" % mly_field +
        "  begin\r\n"
        "    rowc := Round(unitc * mik);\r\n"
        + acc_block +
        "    if blst <> '' then s := FormatFloat('0.00', rowc / 100) else s := '';\r\n"
        "  end\r\n"
        + kar_block +
        "  ;\r\n"
        "  if s <> '' then\r\n"
        "  begin\r\n"
        "    x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
        "    if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
        "    TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
        "  end;\r\n"
        "end;"
    )


def _addcol(field, caption, width, before_field):
    s = "    col := GridColumnAdd(grid, '%s', '%s', %d);\r\n" % (field, caption, width)
    if before_field:
        s += ("    fcol := GriddeAlanBulCol(TDBGrid(grid), '%s');\r\n" % before_field +
              "    if (col <> nil) and (fcol <> nil) then TColumn(col).Index := TColumn(fcol).Index\r\n"
              "    else if col <> nil then TColumn(col).Index := 0;\r\n")
    else:
        s += "    if col <> nil then TColumn(col).Index := 0;\r\n"
    return s


def _after(grid, mly_field, mly_caption, kar_field, kar_caption, col_width, before_field,
           handler, show_kar, show_total, total_container, total_caption, total_left, total_top, total_color):
    total_block = ""
    if show_total:
        total_block = (
            "    la := TLabel.Create(TComponent(Sender));\r\n"
            "    TControl(la).Parent := TWinControl(Sender);\r\n"
            "    TControl(la).Left := -3000;\r\n"
            "    TLabel(la).Caption := '0';\r\n"
            "    TComponent(la).Name := 'lblMlyAcc';\r\n"
            "    gb := TComponent(Sender).FindComponent('%s');\r\n" % total_container +
            "    if gb <> nil then\r\n"
            "    begin\r\n"
            "      lbl := TLabel.Create(TComponent(Sender));\r\n"
            "      TControl(lbl).Parent := TWinControl(gb);\r\n"
            "      TControl(lbl).Left := %d; TControl(lbl).Top := %d;\r\n" % (total_left, total_top) +
            "      TLabel(lbl).Caption := '%s: -';\r\n" % total_caption +
            "      TLabel(lbl).Font.Color := %d;\r\n" % total_color +
            "      TComponent(lbl).Name := 'lblGridTopMly';\r\n"
            "    end;\r\n"
        )
    kar_add = _addcol(kar_field, kar_caption, 95, before_field) if show_kar else ""
    return (
        "var grid: TObject; col: TObject; fcol: TObject; gb: TObject; lbl: TObject; la: TObject;\r\n"
        "begin\r\n"
        "  grid := TComponent(Sender).FindComponent('%s');\r\n" % grid +
        "  if grid = nil then Exit;\r\n"
        "  if TComponent(Sender).FindComponent('lblMlyAcc') = nil then\r\n"
        "  begin\r\n"
        + _addcol(mly_field, mly_caption, col_width, before_field)
        + kar_add
        + total_block +
        "  end;\r\n"
        "  SetEventMethod(grid, 'OnDrawColumnCell', '%s');\r\n" % handler
    )


def generate(form_cls="TK_ServisF", grid="DBGridHR",
             mly_field="ANA_STOKKODU", mly_caption="Maliyet",
             kar_field="BLMASKODU", kar_caption="Kar %",
             before_field="KPB_FIYATI", col_width=90,
             show_kar=True, show_total=True, total_container="GroupBox1", total_caption="Maliyet",
             total_left=8, total_top=42, total_color=8388608):
    """Servis grid'ine Maliyet (son alış × miktar) + Kar % ((fiyat-maliyet)/maliyet*100) kolonları,
    before_field'ın (KPB_FIYATI='Fiyatı') soluna + "Genel Toplamlar" kutusunda anlık Toplam Maliyet.
    mly_field/kar_field: grid'de native kolonu OLMAYAN alanlar (çakışmasız). show_kar/show_total kapatılabilir."""
    handler = "GridMlyCiz"
    return {
        "genel_script": _genel(mly_field, kar_field, handler, show_kar, show_total, total_caption),
        "after_script": _after(grid, mly_field, mly_caption, kar_field, kar_caption, col_width, before_field,
                               handler, show_kar, show_total, total_container, total_caption,
                               total_left, total_top, total_color),
        "form_cls": form_cls, "grid": grid, "show_kar": show_kar, "show_total": show_total,
    }


def build_package(res, out_path, *, template_path, paket_adi, lisans_b64=None, pcuser_b64=None):
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid maliyet + kar orani + anlik toplam",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
