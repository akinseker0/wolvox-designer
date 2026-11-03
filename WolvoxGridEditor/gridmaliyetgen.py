# -*- coding: utf-8 -*-
"""
gridmaliyetgen.py — Servis fişi ürün grid'inde (DBGridHR) satır başına "Maliyet" sütunu (son alış fiyatı).

CANLI DOĞRULANDI (2026-11, TK_ServisF/DBGridHR). "Script'le hesaplanmış grid kolonu bu build'de
pratik değil" tıkanmasını AŞAN çözüm. Anahtar bulgular:
  - Grid OLAYLARI `SetEventMethod(grid, 'OnDrawColumnCell', 'Handler')` ile crash ETMEDEN kancalanır
    (dataset olayları 0x17143BC veriyordu — grid ayrı nesne). OnCalcFields'e HİÇ gerek yok.
  - Hücre metni `TDBGrid(Sender).Canvas.TextOut(...)` ile çizilir; `Canvas.TextWidth` ile SAĞA hizalanır.

  - ⚠ YENİ KOLON EKLEME (`GridColumnAdd`) KULLANMA: (a) her OnActivate'te kolon grid düzeni (.agr)
    YÜKLENDİKTEN SONRA eklendiği için hep en SONA gelir ve "görünümü kaydet" onu yakalamaz
    (OnCreate kancalanmadığı için daha erken çalışamayız); (b) eklenen kolon mevcut bir alana
    (ör. EKBILGI_1) bağlanırsa aynı FieldName'e İKİ kolon olur ve grid kolon sırası/.agr BOZULUR.
  - ÇÖZÜM — NATIVE KOLONU REPURPOSE ET: grid'de zaten olan, kullanılmayan bir native kolonu
    (`GriddeAlanBulCol`) bul, başlığını "Maliyet" yap, üstüne değeri çiz. Native olduğu için
    kullanıcı kolonu başa alıp "tablo görünümünü kaydet" deyince yeri .agr'ye KALICI kaydolur.
    Handler o kolona (FieldName ile) çizer; başlık her açılışta yeniden yazılır (idempotent).

  - Değer: **son alış fiyatı** (STOK_FIYAT değil!) → STOKHR'de o stoğun en son GİRİŞ (alış) hareketi:
    `KPB_GMIK>0` (giriş), `MAX(BLKODU)` (en son kayıt), `SILINDI=0`. Firebird+MSSQL uyumlu
    (FIRST/TOP YOK). Birim fiyat cents olarak (CAST(ROUND(x*100) AS INTEGER)) → locale derdi yok.
    Satır değeri = birim/100 * MIKTARI.

NOT (performans): handler her hücre çiziminde SQL atar; küçük fişte sorunsuz. Çok satırlı fişte
yavaşlık görülürse stok-başına cache eklenebilir.
AÇIK (pipeline): anlık "Toplam Maliyet"i alt-toplamlara (Panel1/GroupBox1) yazmak — henüz çözülmedi
(dataset olayı kancalanmadığı için gerçek-zamanlı tetik yok; biriktirme denemeleri çalışmadı).
"""

# Olay gövdesi (after-script): kapanış End;'i werp ekler → sona 'end' KOYMA.
def _after(grid: str, col_field: str, col_caption: str, handler: str) -> str:
    return (
        f"var grid: TObject; col: TObject;\r\n"
        f"begin\r\n"
        f"  grid := TComponent(Sender).FindComponent('{grid}');\r\n"
        f"  if grid = nil then Exit;\r\n"
        f"  col := GriddeAlanBulCol(TDBGrid(grid), '{col_field}');\r\n"
        f"  if col <> nil then TColumn(col).Title.Caption := '{col_caption}';\r\n"
        f"  SetEventMethod(grid, 'OnDrawColumnCell', '{handler}');\r\n"
    )


def _genel(col_field: str, handler: str) -> str:
    # String-dönüşsüz; Extended yalnız LOKAL. Son alış = STOKHR son giriş (KPB_GMIK>0, MAX(BLKODU)).
    sql = (
        "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
        "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
        "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
    )
    return (
        f"procedure {handler}(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
        f"var ds: TDataSet; q: TDataSet; blst: String; s: String; unitc: Integer; mik: Extended; x: Integer;\r\n"
        f"begin\r\n"
        f"  if Column.FieldName <> '{col_field}' then Exit;\r\n"
        f"  ds := Column.Field.DataSet;\r\n"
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
             col_field: str = "EKBILGI_1", col_caption: str = "Maliyet") -> dict:
    """Servis grid'inde native bir kolonu (col_field, varsayılan EKBILGI_1='Ek Bilgi 1') 'Maliyet'e
    çevirip satır başına son alış fiyatı × miktar çizer. col_field kullanıcının KULLANMADIĞI bir
    native kolon olmalı (Ek Bilgi 1..4 uygun). Değer birim istenirse _genel'de *mik kaldırılır."""
    handler = "GridMlyCiz"
    return {
        "genel_script": _genel(col_field, handler),
        "after_script": _after(grid, col_field, col_caption, handler),
        "form_cls": form_cls, "grid": grid, "col_field": col_field, "caption": col_caption,
    }


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ (lisans_b64='')."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid maliyet (native kolon repurpose, son alis)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
