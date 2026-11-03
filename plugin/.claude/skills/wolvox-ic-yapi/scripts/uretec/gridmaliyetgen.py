# -*- coding: utf-8 -*-
"""
gridmaliyetgen.py — Servis fişi ürün grid'ine (DBGridHR) satır başına "Maliyet" sütunu (son alış fiyatı),
istenen konuma yerleştirilmiş + istenirse "Genel Toplamlar" kutusunda ANLIK "Toplam Maliyet".

CANLI DOĞRULANDI (2026-11, TK_ServisF/DBGridHR). Anahtar bulgular (detay: references/ekran-ozellestirme.md §3):
  - Grid OLAYLARI `SetEventMethod(grid,'OnDrawColumnCell',...)` ile crash ETMEDEN kancalanır (dataset olayları
    0x17143BC veriyordu). OnCalcFields'e gerek yok. Hücre `TDBGrid(Sender).Canvas.TextOut` ile çizilir, sağa
    hizalama `Canvas.TextWidth`.
  - KOLON: `GridColumnAdd` ama grid'de native kolonu OLMAYAN bir alana (ANA_STOKKODU vb; EKBILGI_1/VARYANT_KODU
    gibi native kolonu OLAN alanlara bağlama → çift kolon/.agr bozulur). Konum: `TColumn.Index` ÇALIŞIR (temiz
    kolonda); hedef kolonun (KPB_FIYATI='Fiyatı') Index'ini runtime okuyup atayınca onun soluna gelir, her
    OnActivate'te konumlanır → kalıcı. `before_field=''` → Index 0.
  - DEĞER = SON ALIŞ FİYATI: STOKHR son giriş (KPB_GMIK>0, MAX(BLKODU), SILINDI=0; cents CAST; Firebird+MSSQL).
    Satır = birim/100*MIKTARI. Satır verisi `Column.Field` yerine form'un ServisHr_Ds'inden okunur.
  - ANLIK TOPLAM: dataset olayı kancalanmadığı için gerçek-zamanlı tetik yok → çizim döngüsünde BİRİKTİR.
    Reset: `ds.FieldByName('SIRA_NO').AsInteger <= 1` (RecNo YOK — motorda yok). Accumulator: EKRAN DIŞI gizli
    label'da cents (global var YOK — derlemeyi bozuyordu). Row cents = `Round(unitc*mik)`. Toplam label'ı
    "Genel Toplamlar" kutusuna (GroupBox1, 232×68) parent edilir. Her satır çizilince güncellenir → ANLIK.
    (Zayıf nokta: kısmi yeniden-çizimde çift sayma olabilir; pratikte stok ekleme tam repaint yapıyor, CANLI OK.)

NOT: handler her hücre çiziminde SQL atar (küçük fişte OK). YAZDIRMA/FASTREPORT: değer ekrana çizilir, gerçek
alan değil → çıktıda BOŞ görünür (çıktı bozulmaz; pipeline'da).
"""


def _genel(col_field: str, handler: str, show_total: bool, total_caption: str) -> str:
    sql = (
        "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
        "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
        "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
    )
    vardecl = ("var frm: TObject; ds: TDataSet; q: TDataSet; blst: String; s: String; "
               "unitc: Integer; rowc: Integer; mik: Extended; x: Integer;")
    if show_total:
        vardecl += " acc: Integer; la: TObject; lt: TObject;"
    acc_block = ""
    if show_total:
        acc_block = (
            "  la := TComponent(frm).FindComponent('lblMlyAcc');\r\n"
            "  if la = nil then Exit;\r\n"
            "  if ds.FieldByName('SIRA_NO').AsInteger <= 1 then acc := rowc\r\n"
            "  else acc := StrToIntDef(TLabel(la).Caption, 0) + rowc;\r\n"
            "  TLabel(la).Caption := IntToStr(acc);\r\n"
            "  lt := TComponent(frm).FindComponent('lblGridTopMly');\r\n"
            f"  if lt <> nil then TLabel(lt).Caption := '{total_caption}: ' + FormatFloat('0.00', acc / 100);\r\n"
        )
    return (
        f"procedure {handler}(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
        f"{vardecl}\r\n"
        f"begin\r\n"
        f"  if Column.FieldName <> '{col_field}' then Exit;\r\n"
        f"  frm := GetParentForm(TControl(Sender), True);\r\n"
        f"  if frm = nil then Exit;\r\n"
        f"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
        f"  if ds = nil then Exit;\r\n"
        f"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
        f"  if blst = '' then Exit;\r\n"
        f"  mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
        f"  q := QueryCreate(Wolvox_DB, '{sql}');\r\n"
        f"  unitc := 0;\r\n"
        f"  if (q <> nil) and (not q.IsEmpty) then unitc := q.FieldByName('MLY').AsInteger;\r\n"
        f"  rowc := Round(unitc * mik);\r\n"
        f"  s := FormatFloat('0.00', rowc / 100);\r\n"
        f"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
        f"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
        f"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
        + acc_block +
        f"end;"
    )


def _after(grid: str, col_field: str, col_caption: str, col_width: int, before_field: str,
           handler: str, show_total: bool, total_container: str, total_caption: str,
           total_left: int, total_top: int, total_color: int) -> str:
    if before_field:
        pos = (f"    fcol := GriddeAlanBulCol(TDBGrid(grid), '{before_field}');\r\n"
               f"    if (col <> nil) and (fcol <> nil) then TColumn(col).Index := TColumn(fcol).Index\r\n"
               f"    else if col <> nil then TColumn(col).Index := 0;\r\n")
    else:
        pos = "    if col <> nil then TColumn(col).Index := 0;\r\n"
    total_block = ""
    if show_total:
        total_block = (
            "    la := TLabel.Create(TComponent(Sender));\r\n"
            "    TControl(la).Parent := TWinControl(Sender);\r\n"
            "    TControl(la).Left := -3000;\r\n"
            "    TLabel(la).Caption := '0';\r\n"
            "    TComponent(la).Name := 'lblMlyAcc';\r\n"
            f"    gb := TComponent(Sender).FindComponent('{total_container}');\r\n"
            "    if gb <> nil then\r\n"
            "    begin\r\n"
            "      lbl := TLabel.Create(TComponent(Sender));\r\n"
            "      TControl(lbl).Parent := TWinControl(gb);\r\n"
            f"      TControl(lbl).Left := {total_left}; TControl(lbl).Top := {total_top};\r\n"
            f"      TLabel(lbl).Caption := '{total_caption}: -';\r\n"
            f"      TLabel(lbl).Font.Color := {total_color};\r\n"
            "      TComponent(lbl).Name := 'lblGridTopMly';\r\n"
            "    end;\r\n"
        )
    # guard: show_total varsa lblMlyAcc, yoksa sentMlyKol sentinel'i
    guard = "lblMlyAcc" if show_total else "sentMlyKol"
    sent_block = "" if show_total else (
        "    sent := TLabel.Create(TComponent(Sender));\r\n"
        "    TControl(sent).Parent := TWinControl(Sender);\r\n"
        "    TControl(sent).Left := -3000;\r\n"
        "    TLabel(sent).Caption := '';\r\n"
        "    TComponent(sent).Name := 'sentMlyKol';\r\n"
    )
    vardecl = "var grid: TObject; col: TObject; fcol: TObject;"
    vardecl += " gb: TObject; lbl: TObject; la: TObject;" if show_total else " sent: TObject;"
    return (
        f"{vardecl}\r\n"
        f"begin\r\n"
        f"  grid := TComponent(Sender).FindComponent('{grid}');\r\n"
        f"  if grid = nil then Exit;\r\n"
        f"  if TComponent(Sender).FindComponent('{guard}') = nil then\r\n"
        f"  begin\r\n"
        f"    col := GridColumnAdd(grid, '{col_field}', '{col_caption}', {col_width});\r\n"
        + pos + total_block + sent_block +
        f"  end;\r\n"
        f"  SetEventMethod(grid, 'OnDrawColumnCell', '{handler}');\r\n"
    )


def generate(form_cls: str = "TK_ServisF", grid: str = "DBGridHR",
             col_field: str = "ANA_STOKKODU", col_caption: str = "Maliyet",
             before_field: str = "KPB_FIYATI", col_width: int = 90,
             show_total: bool = True, total_container: str = "GroupBox1", total_caption: str = "Maliyet",
             total_left: int = 8, total_top: int = 42, total_color: int = 8388608) -> dict:
    """Servis grid'ine son alış × miktar "Maliyet" kolonu (before_field'ın soluna) + istenirse
    "Genel Toplamlar" kutusunda (total_container=GroupBox1) ANLIK toplam maliyet.
    col_field: grid'de native kolonu OLMAYAN alan (çakışmasız; varsayılan ANA_STOKKODU).
    show_total=False → yalnız kolon. Birden çok kolon için farklı col_field + col_caption + before_field."""
    handler = "GridMlyCiz"
    return {
        "genel_script": _genel(col_field, handler, show_total, total_caption),
        "after_script": _after(grid, col_field, col_caption, col_width, before_field, handler,
                               show_total, total_container, total_caption, total_left, total_top, total_color),
        "form_cls": form_cls, "grid": grid, "col_field": col_field, "caption": col_caption,
        "before_field": before_field, "show_total": show_total,
    }


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ (lisans_b64='')."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid maliyet kolonu + anlik toplam (son alis)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
