"""Wolvox formuna BUTON ekleyen ve OnClick'ine iş yaptıran Pascal Script üreteci.

Butonu ya mevcut bir toolbar'a (ToolButtonAdd) ya da bir panele (TButton + SetEventMethod) ekler.
OnClick işi şablonlardan seçilir:
  - mesaj   : bilgi mesajı göster
  - sorgu   : SELECT ile tek değer çek, mesajla göster  (seçili kaydın alanıyla)
  - execsql : onay sorup ExecSQL çalıştır (UPDATE/INSERT; DB'yi DEĞİŞTİRİR)
  - serbest : kullanıcının yazdığı Pascal gövdesi

[FIELD] yer tutucuları, verilen dataset'in aktif (seçili) kaydının alanına çözülür.

API imzaları + bağlama mekanizması werp.exe DECOMPILE ile doğrulandı (references/decompile/script-olay):
  * ToolButtonAdd butonu kurar ve içeride SetEventMethod(button,'OnClick', metodAdi) çağırır.
  * SetEventMethod metod adını BAĞLAMA ANINDA script tablosunda arar; çözemezse SESSİZCE bağlamaz
    (hata vermez). Bu yüzden iki kurala uyulur ki "buton çalışmıyor" bug'ı olmasın:
      BUG1: OnClick handler'ı paketin TOP-LEVEL procedure'u olmalı ve buton oluşturma, handler
            kayıtlıyken (oncreate/onshow After) yapılmalı. Bu üreteç ikisini de sağlar.
      BUG2: Buton yeni bir form AÇIYORSA (AsFormCreate), o formdaki butonu doğrudan OnClick ile bağla;
            form MODAL ise işi çağırana bırak (buton ModalResult verip kapansın) — aksi halde
            PostMessage tabanlı olaylar modal döngü bitene kadar işlenmez (buton 'ancak form kapanınca' çalışır).
"""
from __future__ import annotations
import re

FIELD_RE = re.compile(r"\[([A-Za-z_][A-Za-z0-9_]*)\]")
_TR = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def _ident(s: str) -> str:
    """Türkçe karakterleri ASCII'ye çevirip geçerli Pascal tanımlayıcı üret."""
    s = (s or "").translate(_TR)
    s = re.sub(r"[^A-Za-z0-9_]", "", s)
    return s or "Ozel"


def _fields_to_pascal(text: str, dataset: str, as_sql: bool) -> str:
    """[ALAN] -> (SQL içinde) '...' + ds.FieldByName('ALAN').AsString + '...'  ya da  düz erişim."""
    ref = f"TDataSet(This.FindComponent('{dataset}')).FieldByName('{{f}}').AsString"
    if as_sql:
        s = text.replace("'", "''")
        parts, last = [], 0
        for m in FIELD_RE.finditer(s):
            parts.append("'" + s[last:m.start()] + "'")
            parts.append(ref.format(f=m.group(1)))
            last = m.end()
        parts.append("'" + s[last:] + "'")
        parts = [p for p in parts if p != "''"]
        return " + ".join(parts) if parts else "''"
    return FIELD_RE.sub(lambda m: ref.format(f=m.group(1)), text)


def fields_used(text):
    return FIELD_RE.findall(text or "")


def generate(form_cls: str, caption: str, proc_suffix: str,
             attach_type: str, attach_name: str,
             action: str, *, message="", sql="", dataset="", free_body="",
             dialect=None, confirm_text="İşlem yapılsın mı?",
             left=4, top=2, width=110, height=25):
    """attach_type: 'toolbar' | 'panel'. action: 'mesaj'|'sorgu'|'execsql'|'serbest'.
    Panel modunda left/top/width/height butonun panel içindeki konum/boyutudur."""
    pid = _ident(proc_suffix)
    onclick = f"Btn_{pid}_Click"

    # --- OnClick gövdesi ---
    if action == "mesaj":
        body = f"  MesajBilgi('{message.replace(chr(39), chr(39)*2)}', nil);"
    elif action == "sorgu":
        expr = _fields_to_pascal(sql, dataset or "DATASET_ADI", as_sql=True)
        body = (f"  // Seçili kaydın alanıyla SELECT; sonucu mesajla göster\n"
                f"  MesajBilgi('Sonuç: ' + VarToStr(SQLCalistir1(Conn, {expr}, '')), nil);")
    elif action == "execsql":
        expr = _fields_to_pascal(sql, dataset or "DATASET_ADI", as_sql=True)
        body = (f"  if MesajYESNO('{confirm_text.replace(chr(39), chr(39)*2)}', 0, 0) <> 6 then Exit; // 6=Yes\n"
                f"  ExecSQL(Conn, {expr});\n"
                f"  MesajBilgi('İşlem tamamlandı.', nil);")
    else:  # serbest
        body = free_body if free_body.strip() else "  // buraya kendi kodunu yaz\n  MesajBilgi('Merhaba', nil);"

    conn_note = ""
    if action in ("sorgu", "execsql"):
        dlabel = dialect or "otomatik seçilmedi"
        conn_note = (f"  // 'Conn' = bağlantı nesnesi (Component List'te; genelde AsAdConnection).\n"
                     f"  // Hedef veritabanı: {dlabel}. SUM/COUNT/MAX/tek-değer FB ve MSSQL'de aynıdır.\n")

    # --- buton oluşturma ---
    if attach_type == "toolbar":
        create = (f"  tb := This.FindComponent('{attach_name}');\n"
                  f"  if tb <> nil then\n"
                  f"    ToolButtonAdd(tb, '{onclick}', '{caption.replace(chr(39), chr(39)*2)}');")
        vars_ = "var tb: TObject;"
    else:  # panel
        create = (f"  pnl := This.FindComponent('{attach_name}');\n"
                  f"  if pnl <> nil then begin\n"
                  f"    b := TButton.Create(This);\n"
                  f"    b.Parent := TWinControl(pnl);\n"
                  f"    b.Caption := '{caption.replace(chr(39), chr(39)*2)}';\n"
                  f"    b.Left := {int(left)}; b.Top := {int(top)}; b.Width := {int(width)}; b.Height := {int(height)};\n"
                  f"    SetEventMethod(b, 'OnClick', '{onclick}');\n"
                  f"  end;")
        vars_ = "var pnl: TObject; b: TButton;"

    script = f"""{{ ============================================================
  Buton Ekle  —  Wolvox Designer by akinseker
  Form   : {form_cls}
  Buton  : "{caption}"   ({attach_type}: {attach_name})
  İş     : {action}
  Kurulum: Tanımlar -> Script Paket İşlemleri -> {form_cls} seç, kodu yapıştır,
           'oncreate/onshow' (After) olarak bağla (buton bir kez oluşturulur).

  DİKKAT (decompile ile doğrulandı): OnClick, {onclick} top-level procedure'üne bağlanır.
  Bağlama bu formun oncreate/onshow (After) kancasında yapılmalı — böylece buton da handler da
  hazırken SetEventMethod metodu çözebilir. Aksi halde buton görünür ama tıklayınca hiçbir şey olmaz.
============================================================ }}

// Butona basınca çalışır
procedure {onclick}(Sender: TObject);
begin
  // İsteğe bağlı yetki kontrolü (gerekmiyorsa sil):
  // if not YetkiKontrol('OZEL_ISLEM', True) then Exit;
{conn_note}{body}
end;

// Form açılınca butonu oluşturur (oncreate/onshow - After)
procedure Buton_Olustur_{pid};
{vars_}
begin
{create}
end;

begin
  Buton_Olustur_{pid};
end.
"""
    used = fields_used(sql) if action in ("sorgu", "execsql") else []
    return {"script": script, "used_fields": used, "onclick": onclick}
