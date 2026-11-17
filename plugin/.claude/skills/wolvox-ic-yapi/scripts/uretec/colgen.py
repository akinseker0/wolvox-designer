"""Wolvox grid'ine HESAPLANMIŞ KOLON ekleyen Pascal Script üreteci — DOĞRULANMIŞ PAKET FORMATI.

Kolon, her satır için başka tablodan (Wolvox_DB ile SQL) değer çeker. İki parça:
  * genel_script  -> GENELSCRIPT: dataset'in OnCalcFields handler'ı (per-satır değeri hesaplar)
  * after_script  -> CLASSLIST onactivate: alanı oluştur + OnCalcFields'i bağla + kolonu grid'e ekle

MEKANİZMA (skill ekran-ozellestirme §3c + buton otomasyonuyla aynı çekirdek):
  - Hesaplanmış alan dataset AÇIKKEN eklenemez -> onactivate'te ds.Close; CreateField(...,True); ds.Open.
  - Değer OnCalcFields'te set edilir -> SetEventMethod(ds,'OnCalcFields', handler) (GENELSCRIPT'te top-level).
  - GridColumnAdd ile kolon görünür olur.
  - Guard: alan zaten varsa (FindField) tekrar ekleme (OnActivate tekrarlanır).

DİKKAT: SetEventMethod dataset'in MEVCUT OnCalcFields'ini değiştirir; o dataset'in kendi hesaplı
alanları varsa bozulabilir -> test et, gerekirse orijinali zincirle. [DENENMEDI: paketle doğrulanacak]
"""
from __future__ import annotations
import re

FIELD_RE = re.compile(r"\[([A-Za-z_][A-Za-z0-9_]*)\]")
_TR = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def _ident(s: str) -> str:
    s = (s or "").translate(_TR)
    s = re.sub(r"[^A-Za-z0-9_]", "", s)
    return s or "Kolon"


def _sql_with_fields(sql: str, ds_var: str = "DataSet") -> str:
    """[ALAN] -> o satırın alanı: '...' + DataSet.FieldByName('ALAN').AsString + '...'"""
    s = sql.replace("'", "''")
    parts, last = [], 0
    for m in FIELD_RE.finditer(s):
        parts.append("'" + s[last:m.start()] + "'")
        parts.append(f"{ds_var}.FieldByName('{m.group(1)}').AsString")
        last = m.end()
    parts.append("'" + s[last:] + "'")
    parts = [p for p in parts if p != "''"]
    return " + ".join(parts) if parts else "''"


def generate(form_cls: str, grid: str, dataset: str, caption: str, sql: str, *,
             field_name: str = None, field_type: str = "Float", width: int = 90) -> dict:
    """Grid'e hesaplanmış kolon. sql: [ALAN] ile o satırın alanını gömer; ilk kolonu alana yazar.
    field_type: 'Float' | 'String' | 'Integer' | 'Currency'."""
    pid = _ident(caption)
    fld = field_name or ("X_" + pid.upper())
    calc = f"Calc_{pid}"
    expr = _sql_with_fields(sql, "DataSet")

    asf = {"String": "AsString", "Integer": "AsInteger", "Currency": "AsFloat"}.get(field_type, "AsFloat")

    # --- GENELSCRIPT: OnCalcFields handler (per-satir) ---
    genel = (
        f"procedure {calc}(DataSet: TDataSet);\r\n"
        f"var v: Variant;\r\n"
        f"begin\r\n"
        f"  if DataSet.FindField('{fld}') = nil then Exit;\r\n"
        f"  v := SQLCalistir1(Wolvox_DB, {expr}, 0);\r\n"
        f"  DataSet.FieldByName('{fld}').{asf} := v;\r\n"
        f"end;"
    )

    # --- CLASSLIST onactivate: alan olustur + calc bagla + kolon ekle ---
    after = (
        f"var ds: TDataSet; grid: TObject;\r\n"
        f"begin\r\n"
        f"  ds := TDataSet(TComponent(Sender).FindComponent('{dataset}'));\r\n"
        f"  if ds = nil then Exit;\r\n"
        f"  if ds.FindField('{fld}') = nil then\r\n"
        f"  begin\r\n"
        f"    ds.Close;\r\n"
        f"    CreateField(ds, '{field_type}', '{fld}', 0, True);\r\n"
        f"    SetEventMethod(ds, 'OnCalcFields', '{calc}');\r\n"
        f"    ds.Open;\r\n"
        f"    grid := TComponent(Sender).FindComponent('{grid}');\r\n"
        f"    if grid <> nil then GridColumnAdd(grid, '{fld}', '{caption}', {int(width)});\r\n"
        f"  end;\r\n"
    )

    return {"genel_script": genel, "after_script": after, "field": fld,
            "calc": calc, "form_cls": form_cls, "grid": grid, "dataset": dataset, "caption": caption}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description=f"Kolon: {res['caption']}",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
