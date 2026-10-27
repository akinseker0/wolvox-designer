"""Wolvox formuna BUTON ekleyen Pascal Script üreteci — DOĞRULANMIŞ PAKET FORMATI.

Wolvox'ta (2026-10-27) gerçek çalıştırılıp doğrulandı. İki parça üretir:
  * genel_script  -> paketin GENELSCRIPT store'una (top-level handler; metot global kaydolur)
  * after_script  -> CLASSLIST olay (onactivate) AfterScript gövdesine (butonu kurar)

KRİTİK KURALLAR (werp.exe decompile + canlı testle doğrulandı):
  - Olay gövdesinde form referansı = `Sender` (This/Self/Screen.ActiveForm DEĞİL).
  - Handler'da Sender = tıklanan BUTON -> formu `GetParentForm(TControl(Sender),True)` ile al.
  - DB bağlantısı = `Wolvox_DB` (Conn değil). `VarToStr` yok -> `.AsString`/`Fields[0]`.
  - AfterScript biçimi = `var...; begin <ifadeler>` (sonda `end.` YOK; Compile `End;` ekler).
  - GENELSCRIPT handler = tam program sonu `end;` (nokta değil noktalı virgül).
  - OnActivate tekrar tetiklenir -> buton guard'ı (FindComponent) şart.
  - Paketleme: wolvox_paket.build_asspack2 + GENELSCRIPT'i DÜZ global-metot store'u olan şablon
    (template_buton.asspack). stCustomReport'lu şablon handler'ı KAYDETMEZ.
"""
from __future__ import annotations
import re

FIELD_RE = re.compile(r"\[([A-Za-z_][A-Za-z0-9_]*)\]")
_TR = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def _ident(s: str) -> str:
    s = (s or "").translate(_TR)
    s = re.sub(r"[^A-Za-z0-9_]", "", s)
    return s or "Ozel"


def _q(s: str) -> str:
    """Pascal string literali için tek tırnak kaçışı."""
    return (s or "").replace("'", "''")


def _sql_with_fields(sql: str, ds_var: str) -> str:
    """SQL içindeki [ALAN] -> seçili kaydın alanı:  '...' + ds.FieldByName('ALAN').AsString + '...'"""
    s = sql.replace("'", "''")
    parts, last = [], 0
    for m in FIELD_RE.finditer(s):
        parts.append("'" + s[last:m.start()] + "'")
        parts.append(f"{ds_var}.FieldByName('{m.group(1)}').AsString")
        last = m.end()
    parts.append("'" + s[last:] + "'")
    parts = [p for p in parts if p != "''"]
    return " + ".join(parts) if parts else "''"


def generate(form_cls: str, toolbar: str, caption: str, action: str = "mesaj", *,
             message: str = "Merhaba", sql: str = "", dataset: str = "",
             result_label: str = "Sonuç", btn_name: str = None) -> dict:
    """İki script üretir. action: 'mesaj' | 'sorgu'.
    'sorgu' seçili kaydın alanını [ALAN] ile SQL'e gömer, Wolvox_DB ile çalıştırır, ilk kolonu gösterir."""
    pid = _ident(caption)
    onclick = f"Btn_{pid}_Click"
    bname = btn_name or ("btn" + pid)

    # ---- GENELSCRIPT handler (top-level) ----
    if action == "sorgu":
        ds_var = "ds"
        expr = _sql_with_fields(sql, ds_var)
        genel = (
            f"procedure {onclick}(Sender: TObject);\r\n"
            f"var frm: TObject; {ds_var}: TDataSet; q: TDataSet; sonuc: string;\r\n"
            f"begin\r\n"
            f"  frm := GetParentForm(TControl(Sender), True);\r\n"
            f"  if frm = nil then Exit;\r\n"
            f"  {ds_var} := TDataSet(TComponent(frm).FindComponent('{_q(dataset)}'));\r\n"
            f"  if ({ds_var} = nil) or {ds_var}.IsEmpty then begin MesajBilgi('Secili kayit yok', nil); Exit; end;\r\n"
            f"  q := QueryCreate(Wolvox_DB, {expr});\r\n"
            f"  if (q <> nil) and (not q.IsEmpty) then sonuc := q.Fields[0].AsString else sonuc := '';\r\n"
            f"  MesajBilgi('{_q(result_label)}: ' + sonuc, nil);\r\n"
            f"end;"
        )
    else:  # mesaj
        genel = (
            f"procedure {onclick}(Sender: TObject);\r\n"
            f"begin\r\n"
            f"  MesajBilgi('{_q(message)}', nil);\r\n"
            f"end;"
        )

    # ---- CLASSLIST onactivate AfterScript (butonu kurar; Sender = form) ----
    after = (
        f"var tb: TObject; b: TObject;\r\n"
        f"begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{_q(toolbar)}');\r\n"
        f"  if tb = nil then Exit;\r\n"
        f"  if (TComponent(Sender).FindComponent('{bname}') <> nil)\r\n"
        f"     or (TComponent(tb).FindComponent('{bname}') <> nil) then Exit;\r\n"
        f"  b := ToolButtonAdd(tb, '{onclick}', '{_q(caption)}');\r\n"
        f"  if b <> nil then TComponent(b).Name := '{bname}';\r\n"
    )

    return {"genel_script": genel, "after_script": after,
            "onclick": onclick, "btn_name": bname, "form_cls": form_cls,
            "toolbar": toolbar, "caption": caption, "action": action}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """Üretilen iki script'i, doğru GENELSCRIPT yapılı şablona gömüp içe-aktarılabilir .asspack yazar."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description=f"Buton: {res['caption']}",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
