"""Wolvox grid'ine EK HESAPLANMIŞ KOLON ekleyen Pascal Script üreteci.

Grid'in SQL'ini ve veritabanını DEĞİŞTİRMEZ: dataset'e çalışma anı 'calc field'
ekler, OnCalcFields'te doldurur, GridColumnAdd ile grid'e koyar.

İki formül tipi:
  - 'ifade'  : mevcut alanlar üzerinde aritmetik/metin, köşeli parantezle:  [KPB_ARA_TUTAR] - [KPB_IND_TUTAR]
  - 'sql'    : tek değer döndüren SELECT, [ALAN] yer tutucularıyla (satır başına sorgu)

Not: Üretilen script Wolvox'un Script Designer'ına yapıştırılıp forma bağlanır
(Tanımlar → Script Paket İşlemleri). Script motorunun içsel davranışı Wolvox'ta
doğrulanmalıdır (API imzaları werp.exe'den birebir alınmıştır).
"""
from __future__ import annotations
import re

PASCAL_TYPE = {"Sayı": "ftFloat", "Metin": "ftString", "Tarih": "ftDateTime", "Tam Sayı": "ftInteger"}
AS_ACCESS = {"Sayı": "AsFloat", "Metin": "AsString", "Tarih": "AsDateTime", "Tam Sayı": "AsInteger"}
FIELD_RE = re.compile(r"\[([A-Za-z_][A-Za-z0-9_]*)\]")


def fields_used(formula: str):
    return FIELD_RE.findall(formula or "")


def _validate(fields_used_list, known_fields):
    known = {f.upper() for f in known_fields}
    return [f for f in fields_used_list if f.upper() not in known]


def expr_to_pascal(formula: str, coltype: str) -> str:
    """[ALAN] -> DataSet.FieldByName('ALAN').AsXxx ; operatörler aynen kalır."""
    acc = AS_ACCESS[coltype]
    if coltype == "Metin":
        # metin birleştirme: alanları AsString yap, + aynen
        return FIELD_RE.sub(lambda m: f"DataSet.FieldByName('{m.group(1)}').AsString", formula)
    return FIELD_RE.sub(lambda m: f"DataSet.FieldByName('{m.group(1)}').AsFloat", formula)


def top_n(dialect: str, n: int, columns: str, from_where_order: str) -> str:
    """Tek/ilk N kaydı lehçeye göre: Firebird 'FIRST n', MSSQL 'TOP n'."""
    if (dialect or "").lower().startswith("mssql"):
        return f"SELECT TOP {n} {columns} {from_where_order}"
    return f"SELECT FIRST {n} {columns} {from_where_order}"


# İki lehçede de AYNI çalışan, tek değer döndüren güvenli kalıplar (öneri amaçlı)
SAFE_SNIPPETS = [
    ("Toplam (SUM)", "SELECT SUM(ALANADI) FROM TABLO WHERE ANAHTAR=[BLKODU]"),
    ("Adet (COUNT)", "SELECT COUNT(*) FROM TABLO WHERE ANAHTAR=[BLKODU]"),
    ("En büyük (MAX)", "SELECT MAX(ALANADI) FROM TABLO WHERE ANAHTAR=[BLKODU]"),
    ("Tek değer", "SELECT ALANADI FROM TABLO WHERE ANAHTAR=[BLKODU]"),
]


def sql_to_pascal(sqltext: str) -> str:
    """SELECT ... [ALAN] ... -> ''' ... ''' + DataSet.FieldByName('ALAN').AsString + '''...'''"""
    # tek tırnakları ikile (Pascal string)
    parts = []
    last = 0
    s = sqltext.replace("'", "''")
    # not: alan yer tutucuları ikilenmiş tırnaklardan etkilenmez ([] içinde tırnak yok)
    for m in FIELD_RE.finditer(s):
        parts.append("'" + s[last:m.start()] + "'")
        parts.append(f"DataSet.FieldByName('{m.group(1)}').AsString")
        last = m.end()
    parts.append("'" + s[last:] + "'")
    # boş parçaları ele
    parts = [p for p in parts if p != "''"]
    return " + ".join(parts) if parts else "''"


def generate(form_cls: str, grid_name: str, dataset_name: str,
             col_field: str, col_caption: str, col_width: int, col_type: str,
             mode: str, formula: str, default_value: str = "0",
             known_fields=None, dialect: str | None = None):
    """Tam script metni döndürür. mode: 'ifade' | 'sql'. dialect: 'Firebird'|'MSSQL'|None."""
    known_fields = known_fields or []
    col_field = col_field.strip().upper()
    ptype = PASCAL_TYPE.get(col_type, "ftFloat")
    acc = AS_ACCESS.get(col_type, "AsFloat")
    used = fields_used(formula)
    unknown = _validate(used, known_fields) if known_fields else []

    if mode == "ifade":
        assign = f"    DataSet.FieldByName('{col_field}').{acc} := {expr_to_pascal(formula, col_type)};"
    else:  # sql
        sqlexpr = sql_to_pascal(formula)
        if col_type == "Sayı":
            assign = (f"    DataSet.FieldByName('{col_field}').AsFloat := "
                      f"SQLCalistir1(Conn, {sqlexpr}, {default_value or '0'});")
        else:
            assign = (f"    DataSet.FieldByName('{col_field}').{acc} := "
                      f"VarToStr(SQLCalistir1(Conn, {sqlexpr}, '{default_value}'));")

    size = 0 if col_type != "Metin" else max(10, col_width)
    conn_note = ""
    if mode == "sql":
        dlabel = dialect or "otomatik seçilmedi"
        conn_note = ("  // 'Conn' = bağlantı nesnesi. Script Designer'da 'Component List' altında\n"
                     "  // bağlantının adını görürsün; Conn yerine onu yaz (genelde AsAdConnection türünde).\n"
                     f"  // Hedef veritabanı: {dlabel}. SUM/COUNT/MAX/tek-değer sorguları FB ve MSSQL'de aynıdır.\n"
                     "  // Satır sınırlaması gerekiyorsa: Firebird 'SELECT FIRST n ...', MSSQL 'SELECT TOP n ...'.\n")

    script = f"""{{ ============================================================
  Ek Hesaplanmış Kolon  —  Wolvox Designer by akinseker
  Form : {form_cls}
  Grid : {grid_name}   (DataSet: {dataset_name})
  Kolon: {col_field}  "{col_caption}"  ({col_type}, {col_width}px)
  Formül: {formula}
  --> Grid SQL'i ve veritabanı DEĞİŞMEZ. Calc field çalışma anında hesaplanır.
  Kurulum: Tanımlar -> Script Paket İşlemleri -> bu formu ({form_cls}) seç,
           kodu yapıştır, 'oncreate/onshow' (After) ve dataset OnCalcFields (After) olarak bağla.
  NOT (decompile ile doğrulandı): Bu calc kolon Excel'e aktar / yazdır / HTML / XML çıktılarına
  TAŞINIR (grid Column.Field okunur). Ancak AYRI FastReport (.arp) raporları kendi SQL/alan setini
  kullandığından oraya GEÇMEZ; basılı özel raporda gerekiyorsa raporun tasarımına/SQL'ine eklenmeli.
  API (CreateField/OnCalcFields/GridColumnAdd/SQLCalistir1) werp.exe decompile ile doğrulanmıştır.
============================================================ }}

// (1) Dataset AÇILMADAN ÖNCE çağrılmalı: form oncreate/onshow (Before/After)
procedure Kolon_Olustur_{col_field};
var ds: TDataSet; grid: TObject;
begin
  ds := TDataSet(This.FindComponent('{dataset_name}'));
  if ds = nil then Exit;
  if ds.FindField('{col_field}') = nil then
    CreateField(ds, '{ptype}', '{col_field}', {size}, True);  // True = calc field (DB'ye yazmaz)
  grid := This.FindComponent('{grid_name}');
  if grid <> nil then
    GridColumnAdd(grid, '{col_field}', '{col_caption}', {col_width});
end;

// (2) Dataset.OnCalcFields (After) olarak bağla: her satırda değeri hesaplar
procedure Kolon_Hesapla_{col_field}(DataSet: TDataSet);
begin
{conn_note}{assign}
end;

begin
  Kolon_Olustur_{col_field};
end.
"""
    return {"script": script, "unknown_fields": unknown, "used_fields": used}
