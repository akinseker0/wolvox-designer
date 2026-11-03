# -*- coding: utf-8 -*-
"""
gridmaliyetgen.py — Servis fişi ürün grid'ine (DBGridHR) satır başına "Maliyet" sütunu (son alış fiyatı),
istenen konuma (ör. "Fiyatı" kolonundan bir önce) YERLEŞTİRİLMİŞ.

CANLI DOĞRULANDI (2026-11, TK_ServisF/DBGridHR). "Script'le hesaplanmış grid kolonu bu build'de
pratik değil" tıkanmasını AŞAN çözüm. Anahtar bulgular:
  - Grid OLAYLARI `SetEventMethod(grid, 'OnDrawColumnCell', 'Handler')` ile crash ETMEDEN kancalanır
    (dataset olayları 0x17143BC veriyordu — grid ayrı nesne). OnCalcFields'e HİÇ gerek yok.
  - Hücre metni `TDBGrid(Sender).Canvas.TextOut(...)` ile çizilir; `Canvas.TextWidth` ile SAĞA hizalanır.

  - **YENİ KOLON EKLE ama ÇAKIŞMASIZ ALANA:** `GridColumnAdd(grid, alan, başlık, genişlik)`. Alan grid'de
    zaten native kolonu OLMAYAN bir ServisHr_Ds alanı olmalı — yoksa aynı FieldName'e iki kolon olur ve
    kolon sırası/.agr BOZULUR (EKBILGI_1, VARYANT_KODU gibi alanların native kolonu VAR → kullanma).
    Grid'de kolonu OLMAYAN 14 alan (çakışmasız, repurpose edilebilir): ANA_STOKKODU, BLMASKODU, KDV_TUTARI,
    MUH_KODU_GENEL, PAZ_PERS_BLKODU, BIRIMLER, KPBDVZ, DVZ_IND_FIYAT, DVZ_IND_TUTAR, KDV_DURUMU, MIKTAR_BRM,
    SERINO_KULLAN, BLPAKETKODU, BIRIM_CARPANI. (Alanın değeri çizimle ÜSTÜNE yazılır, önemli değil.)
  - **KONUM KODDAN:** `TColumn.Index := N` ÇALIŞIR (ama SADECE çakışmasız/temiz kolonda; çakışmalı olanda
    no-op gibi görünür). "Fiyatı"ndan bir önce için: hedef kolonun (`KPB_FIYATI`) Index'ini çalışma anında
    oku, bizimkine ata → hedef bir sağa kayar, Maliyet onun soluna gelir. Her OnActivate'te yeniden
    konumlandığı için KALICI (kullanıcının "görünümü kaydet"ine bile gerek yok). `before_field=''` → Index 0 (başa).

  - **Değer = SON ALIŞ FİYATI (STOK_FIYAT değil):** STOKHR'de o stoğun en son GİRİŞ (alış) hareketi:
    `KPB_GMIK>0` (giriş), `MAX(BLKODU)` (en son kayıt), `SILINDI=0`. Firebird+MSSQL uyumlu (FIRST/TOP YOK).
    Birim fiyat cents (CAST(ROUND(x*100) AS INTEGER)) → locale derdi yok. Satır = birim/100 * MIKTARI.
  - Satır verisi handler'da `Column.Field` yerine form'un `ServisHr_Ds`'inden okunur (GetParentForm +
    FindComponent) → kolon hangi alana bağlı olursa olsun çalışır.

NOT: handler her hücre çiziminde SQL atar (küçük fişte OK; çok satırda cache gerekebilir).
AÇIK (pipeline): anlık "Toplam Maliyet"i alt-toplamlara (Panel1/GroupBox1) yazmak — henüz çözülmedi.
Birden çok hesaplanmış kolon için: her biri farklı bir temiz alana, farklı başlık/konum/SQL ile.
"""

# Olay gövdesi (after-script): kapanış End;'i werp ekler → sona 'end' KOYMA.
def _after(grid: str, col_field: str, col_caption: str, col_width: int, before_field: str,
           sentinel: str, handler: str) -> str:
    if before_field:
        pos = (
            f"    fcol := GriddeAlanBulCol(TDBGrid(grid), '{before_field}');\r\n"
            f"    if (col <> nil) and (fcol <> nil) then TColumn(col).Index := TColumn(fcol).Index\r\n"
            f"    else if col <> nil then TColumn(col).Index := 0;\r\n"
        )
    else:
        pos = "    if col <> nil then TColumn(col).Index := 0;\r\n"
    return (
        f"var grid: TObject; col: TObject; fcol: TObject; sent: TObject;\r\n"
        f"begin\r\n"
        f"  grid := TComponent(Sender).FindComponent('{grid}');\r\n"
        f"  if grid = nil then Exit;\r\n"
        f"  if TComponent(Sender).FindComponent('{sentinel}') = nil then\r\n"
        f"  begin\r\n"
        f"    col := GridColumnAdd(grid, '{col_field}', '{col_caption}', {col_width});\r\n"
        + pos +
        f"    sent := TLabel.Create(TComponent(Sender));\r\n"
        f"    TControl(sent).Parent := TWinControl(Sender);\r\n"
        f"    TControl(sent).Left := -3000;\r\n"
        f"    TLabel(sent).Caption := '';\r\n"
        f"    TComponent(sent).Name := '{sentinel}';\r\n"
        f"  end;\r\n"
        f"  SetEventMethod(grid, 'OnDrawColumnCell', '{handler}');\r\n"
    )


def _genel(col_field: str, handler: str) -> str:
    sql = (
        "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
        "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
        "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
    )
    return (
        f"procedure {handler}(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
        f"var frm: TObject; ds: TDataSet; q: TDataSet; blst: String; s: String; unitc: Integer; mik: Extended; x: Integer;\r\n"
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
        f"  s := FormatFloat('0.00', (unitc / 100) * mik);\r\n"
        f"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
        f"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
        f"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
        f"end;"
    )


def generate(form_cls: str = "TK_ServisF", grid: str = "DBGridHR",
             col_field: str = "ANA_STOKKODU", col_caption: str = "Maliyet",
             before_field: str = "KPB_FIYATI", col_width: int = 90) -> dict:
    """Servis grid'ine son alış fiyatı × miktar gösteren "Maliyet" kolonu ekler, `before_field`
    kolonunun (varsayılan KPB_FIYATI='Fiyatı') hemen SOLUNA yerleştirir (before_field='' → başa).
    col_field: grid'de native kolonu OLMAYAN bir ServisHr_Ds alanı (çakışmasız; varsayılan ANA_STOKKODU).
    Birden çok kolon için farklı col_field + col_caption + before_field ile tekrar çağır."""
    handler = "GridMlyCiz"
    sentinel = "sentMlyKol"
    return {
        "genel_script": _genel(col_field, handler),
        "after_script": _after(grid, col_field, col_caption, col_width, before_field, sentinel, handler),
        "form_cls": form_cls, "grid": grid, "col_field": col_field, "caption": col_caption,
        "before_field": before_field,
    }


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ (lisans_b64='')."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid maliyet kolonu (son alis, konumlu)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
