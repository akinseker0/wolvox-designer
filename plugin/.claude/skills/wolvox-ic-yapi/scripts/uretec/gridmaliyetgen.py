# -*- coding: utf-8 -*-
"""
gridmaliyetgen.py — Servis fişi ürün grid'ine (DBGridHR) CANLI HESAPLANMIŞ "Maliyet" kolonu.

CANLI DOĞRULANDI (2026-11, TK_ServisF/DBGridHR). Bu, "script'le hesaplanmış grid kolonu bu build'de
pratik değil" tıkanmasını AŞAN çözümdür. Anahtar bulgular:
  - Grid OLAYLARI `SetEventMethod(grid, 'OnDrawColumnCell', 'Handler')` ile crash ETMEDEN kancalanır
    (dataset olayları 0x17143BC veriyordu — grid ayrı nesne). OnCalcFields'e HİÇ gerek yok.
  - `GridColumnAdd(grid, alan, başlık, genişlik)` canlı kolon ekler; OnActivate tekrarlı tetiklendiği
    için gizli sentinel bileşenle GUARD edilir (yoksa her açılışta bir kolon daha).
  - Hücre metni `TDBGrid(Sender).Canvas.TextOut(...)` ile çizilir; `Canvas.TextWidth` ile SAĞA hizalanır.
  - Handler SADECE `Column.Title.Caption = <başlık>` olan kolona çizer → native sütunlara/renklere
    (OnGetCellParams) DOKUNULMAZ; DefaultDrawing diğer hücreleri normal çizer.
  - Değer kaynağı: STOK_FIYAT (ALIS_SATIS=2, FIYAT_NO=1, KPB_MI=1); satır maliyeti = birim maliyet * MIKTARI.
    Locale derdi olmasın diye birim maliyet DB'de CAST(ROUND(FIYATI*100) AS INTEGER) = cents çekilir.

NOT (performans): Handler her hücre çiziminde SQL atar. Küçük fişlerde sorunsuz (canlı doğrulandı).
Çok satırlı fişlerde yavaşlık görülürse stok-başına cache eklenebilir (global string / gizli label).
"""

# Olay gövdesi (after-script): kapanış End;'i werp ekler → sona 'end' KOYMA.
def _after(form_cls: str, grid: str, col_field: str, col_caption: str, col_width: int,
           sentinel: str, handler: str) -> str:
    return (
        f"var grid: TObject; col: TObject; sent: TObject;\r\n"
        f"begin\r\n"
        f"  grid := TComponent(Sender).FindComponent('{grid}');\r\n"
        f"  if grid = nil then Exit;\r\n"
        f"  if TComponent(Sender).FindComponent('{sentinel}') = nil then\r\n"
        f"  begin\r\n"
        f"    col := GridColumnAdd(grid, '{col_field}', '{col_caption}', {col_width});\r\n"
        f"    sent := TLabel.Create(TComponent(Sender));\r\n"
        f"    TControl(sent).Parent := TWinControl(Sender);\r\n"
        f"    TLabel(sent).Caption := '';\r\n"
        f"    TComponent(sent).Name := '{sentinel}';\r\n"
        f"  end;\r\n"
        f"  SetEventMethod(grid, 'OnDrawColumnCell', '{handler}');\r\n"
    )


def _genel(col_caption: str, handler: str) -> str:
    # String-dönüşsüz; Extended yalnız LOKAL (Extended DÖNÜŞLÜ function AV verir).
    return (
        f"procedure {handler}(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
        f"var ds: TDataSet; q: TDataSet; blst: String; s: String; cents: Integer; mik: Extended; x: Integer;\r\n"
        f"begin\r\n"
        f"  if Column.Title.Caption <> '{col_caption}' then Exit;\r\n"
        f"  ds := Column.Field.DataSet;\r\n"
        f"  if ds = nil then Exit;\r\n"
        f"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
        f"  if blst = '' then Exit;\r\n"
        f"  mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
        f"  q := QueryCreate(Wolvox_DB, 'SELECT CAST(ROUND(COALESCE(FIYATI,0)*100,0) AS INTEGER) MLY FROM STOK_FIYAT WHERE BLSTKODU=' + blst + ' AND ALIS_SATIS=2 AND FIYAT_NO=1 AND KPB_MI=1');\r\n"
        f"  cents := 0;\r\n"
        f"  if (q <> nil) and (not q.IsEmpty) then cents := q.FieldByName('MLY').AsInteger;\r\n"
        f"  s := FormatFloat('0.00', (cents / 100) * mik);\r\n"
        f"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
        f"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
        f"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
        f"end;"
    )


def generate(form_cls: str = "TK_ServisF", grid: str = "DBGridHR",
             col_field: str = "EKBILGI_1", col_caption: str = "Maliyet", col_width: int = 90) -> dict:
    """Servis grid'ine canlı hesaplanmış maliyet kolonu için {genel_script, after_script, form_cls}.
    col_field: kolonun bağlandığı (çizimde üstüne yazılan) mevcut alan; handler Title'a göre hedefler."""
    handler = "GridMlyCiz"
    sentinel = "sentMlyKol"
    return {
        "genel_script": _genel(col_caption, handler),
        "after_script": _after(form_cls, grid, col_field, col_caption, col_width, sentinel, handler),
        "form_cls": form_cls, "grid": grid, "caption": col_caption,
    }


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ (lisans_b64='')."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid canli maliyet kolonu (OnDrawColumnCell)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
