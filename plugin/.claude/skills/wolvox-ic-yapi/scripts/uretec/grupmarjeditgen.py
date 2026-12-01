# -*- coding: utf-8 -*-
"""
grupmarjeditgen.py — GRUP MARJ TANIMLARI editor formu (ismail-tarzi TASARIM FORMU, programatik).

Cari Kartlari listesine (TF_CariKartlarF toolbar) "Grup Marj Tanimlari" butonu ekler; tiklayinca
bir TASARIM FORMU (GRUPMARJF) acilir: cari grubu secilir, Kar Marji % ve Iskonto % girilir, Kaydet'e
basilinca MEVCUT alana GRUP.ACIKLAMA (cari grubu, MODUL='CARI') = 'KM:<marj>;IO:<iskonto>' yazar.
YENI TABLO YOK, sema DEGISMEZ. (Fatura hook grup_marj_fiyat.asspack ayni alandan okur.)

=== NASIL CALISIR (RE ile cozuldu 2026-11-23, werp.exe offline disasm) ===
Tasarim formu pakette BINARY DEGIL, METIN DFM olarak saklanir. TScrDataStorage yapisi:
  ScriptStores[0] (CompBaseName=TF_CariKartlarF, ScriptType=stForm):
    ScriptEventStores: {EventName=OnActivate, AfterScript=<toolbar'a buton ekle>}  (launcher)
    DataStores: GENELSCRIPT(SYSTEM, handler'lar + {$CompFinder}) + GRUPMARJF(DESIGN, metin DFM)
    FormEventStores: form bileseni olaylarini GENELSCRIPT metotlarina baglar
  CLASSLIST GEREKMEZ: werp yukleme yolu GetDataStore('CLASSLIST','SYSTEM') bos donerse je ile atlar;
  siniflar (TsLabel/TJvComboBox/TsBitBtnAS...) app'te RegisterClass'li, sinifi {$CompFinder} tasir.
Buton OnClick -> Ac_GrupMarj: GRUPMARJF := AsFormCreate('GRUPMARJF'); GRUPMARJF.ShowModal;
  (ismail deseni; tasarim formu runtime modal sorununu cozer.) TJvComboBox.Items.Add CALISIR (TListBox DEGIL).
KORUMA=0 + lisanssiz. DB'ye yalniz editorden kullanicinin girdigi marj yazilir (ExecSQL).

!!! CANLI TEST (test sirkette): T1) Cari Kartlari'nda "Grup Marj Tanimlari" butonu cikiyor mu?
  T2) Tiklayinca form aciliyor, cari gruplari comboya doluyor mu? T3) Grup sec + marj gir + Kaydet ->
  GRUP.ACIKLAMA'ya 'KM:..;IO:..' yaziyor + tekrar secince deger geri geliyor mu? T4) Kapat ModalResult calisiyor mu?
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TF_CariKartlarF"
TOOLBAR = "ToolBar1"
FORMAD = "GRUPMARJF"

# ---------------- Tasarim formu (METIN DFM, ASCII-guvenli) ----------------
DFM = (
"object GRUPMARJF: TAsDesignerForm\r\n"
"  Left = 200\r\n"
"  Top = 120\r\n"
"  BorderStyle = bsDialog\r\n"
"  Caption = 'Grup Marj Tanimlari'\r\n"
"  ClientHeight = 150\r\n"
"  ClientWidth = 470\r\n"
"  Color = clBtnFace\r\n"
"  Font.Charset = DEFAULT_CHARSET\r\n"
"  Font.Color = clWindowText\r\n"
"  Font.Height = -11\r\n"
"  Font.Name = 'Tahoma'\r\n"
"  Font.Style = []\r\n"
"  OldCreateOrder = False\r\n"
"  Position = poScreenCenter\r\n"
"  PixelsPerInch = 96\r\n"
"  TextHeight = 13\r\n"
"  object lblGrup: TsLabel\r\n"
"    Left = 16\r\n    Top = 20\r\n    Width = 56\r\n    Height = 13\r\n    Caption = 'Cari Grubu:'\r\n"
"  end\r\n"
"  object lblMarj: TsLabel\r\n"
"    Left = 16\r\n    Top = 52\r\n    Width = 62\r\n    Height = 13\r\n    Caption = 'Kar Marji %:'\r\n"
"  end\r\n"
"  object lblIsk: TsLabel\r\n"
"    Left = 16\r\n    Top = 84\r\n    Width = 52\r\n    Height = 13\r\n    Caption = 'Iskonto %:'\r\n"
"  end\r\n"
"  object cbGrup: TJvComboBox\r\n"
"    Left = 96\r\n    Top = 16\r\n    Width = 250\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 0\r\n"
"  end\r\n"
"  object cbMarj: TJvComboBox\r\n"
"    Left = 96\r\n    Top = 48\r\n    Width = 120\r\n    Height = 21\r\n    TabOrder = 1\r\n"
"  end\r\n"
"  object cbIsk: TJvComboBox\r\n"
"    Left = 96\r\n    Top = 80\r\n    Width = 120\r\n    Height = 21\r\n    TabOrder = 2\r\n"
"  end\r\n"
"  object btnKaydet: TsBitBtnAS\r\n"
"    Left = 360\r\n    Top = 16\r\n    Width = 95\r\n    Height = 40\r\n    Caption = 'Kaydet'\r\n    TabOrder = 3\r\n"
"  end\r\n"
"  object btnKapat: TsBitBtnAS\r\n"
"    Left = 360\r\n    Top = 64\r\n    Width = 95\r\n    Height = 33\r\n    Caption = 'Kapat'\r\n    ModalResult = 2\r\n    TabOrder = 4\r\n"
"  end\r\n"
"end\r\n"
)

# ---------------- GENELSCRIPT (handler'lar + {$CompFinder} + launcher) ----------------
GENEL = (
"var\r\n"
"  GRUPMARJF: TForm;\r\n\r\n"
"{$CompFinder," + FORMAD + ",cbGrup,TJvComboBox}\r\n"
"{$CompFinder," + FORMAD + ",cbMarj,TJvComboBox}\r\n"
"{$CompFinder," + FORMAD + ",cbIsk,TJvComboBox}\r\n"
"{$CompFinder," + FORMAD + ",btnKaydet,TsBitBtnAS}\r\n\r\n"
# sadece rakam + tek ondalik nokta birak (',' -> '.'); SQL'e guvenli sayi literali
"function GM_Num(s: string): string;\r\n"
"var i: Integer; c: Char; r: string; nokta: Boolean;\r\n"
"begin\r\n"
"  s := Trim(s); r := ''; nokta := False;\r\n"
"  for i := 1 to Length(s) do\r\n"
"  begin\r\n"
"    c := s[i];\r\n"
"    if (c = ',') or (c = '.') then begin if not nokta then begin r := r + '.'; nokta := True; end; end\r\n"
"    else if (c >= '0') and (c <= '9') then r := r + c;\r\n"
"  end;\r\n"
"  if (r = '') or (r = '.') then r := '0';\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
# ACIKLAMA'dan 'KM:'/'IO:' sonrasi ham sayi metnini al (gosterim)
"function AcStr(ac, marker: string): string;\r\n"
"var p, i: Integer; c: Char;\r\n"
"begin\r\n"
"  Result := ''; p := Pos(marker, UpperCase(ac)); if p = 0 then Exit;\r\n"
"  i := p + Length(marker);\r\n"
"  while (i <= Length(ac)) and (ac[i] = ' ') do i := i + 1;\r\n"
"  while i <= Length(ac) do\r\n"
"  begin\r\n"
"    c := ac[i];\r\n"
"    if ((c >= '0') and (c <= '9')) or (c = '.') or (c = ',') then Result := Result + c else Break;\r\n"
"    i := i + 1;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
"procedure " + FORMAD + "_OnShow(Sender: TObject);\r\n"
"var q: TDataSet;\r\n"
"begin\r\n"
"  cbGrup.Items.Clear;\r\n"
"  q := QueryCreate(Wolvox_DB, 'SELECT GRUP_ADI FROM GRUP WHERE MODUL=''CARI'' ORDER BY GRUP_ADI');\r\n"
"  if q <> nil then\r\n"
"  begin\r\n"
"    q.First;\r\n"
"    while not q.Eof do\r\n"
"    begin\r\n"
"      cbGrup.Items.Add(q.FieldByName('GRUP_ADI').AsString);\r\n"
"      q.Next;\r\n"
"    end;\r\n"
"  end;\r\n"
"  cbMarj.Text := ''; cbIsk.Text := '';\r\n"
"end;\r\n\r\n"
"procedure " + FORMAD + "_cbGrup_OnSelect(Sender: TObject);\r\n"
"var q: TDataSet; ac: string;\r\n"
"begin\r\n"
"  cbMarj.Text := ''; cbIsk.Text := '';\r\n"
"  if cbGrup.Text = '' then Exit;\r\n"
"  try\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT ACIKLAMA AC FROM GRUP WHERE UPPER(GRUP_ADI)=UPPER(' + QuotedStr(cbGrup.Text) + ') AND MODUL=''CARI''');\r\n"
"    if (q <> nil) and (not q.IsEmpty) then\r\n"
"    begin\r\n"
"      ac := q.FieldByName('AC').AsString;\r\n"
"      cbMarj.Text := AcStr(ac, 'KM:');\r\n"
"      cbIsk.Text := AcStr(ac, 'IO:');\r\n"
"    end;\r\n"
"  except end;\r\n"
"end;\r\n\r\n"
"procedure " + FORMAD + "_btnKaydet_OnClick(Sender: TObject);\r\n"
"var g, ac: string;\r\n"
"begin\r\n"
"  g := Trim(cbGrup.Text);\r\n"
"  if g = '' then begin ShowMessage('Once bir cari grubu secin.'); Exit; end;\r\n"
"  ac := '';\r\n"
"  if Trim(cbMarj.Text) <> '' then ac := 'KM:' + GM_Num(cbMarj.Text);\r\n"
"  if Trim(cbIsk.Text) <> '' then begin if ac <> '' then ac := ac + ';'; ac := ac + 'IO:' + GM_Num(cbIsk.Text); end;\r\n"
"  try\r\n"
"    ExecSQL(Wolvox_DB, 'UPDATE GRUP SET ACIKLAMA=' + QuotedStr(ac) + ' WHERE UPPER(GRUP_ADI)=UPPER(' + QuotedStr(g) + ') AND MODUL=''CARI''');\r\n"
"    ShowMessage('Kaydedildi: ' + g + '  ->  ' + ac);\r\n"
"  except\r\n"
"    ShowMessage('Kayit basarisiz.');\r\n"
"  end;\r\n"
"end;\r\n\r\n"
"procedure Ac_GrupMarj(Sender: TObject);\r\n"
"begin\r\n"
"  " + FORMAD + " := AsFormCreate('" + FORMAD + "');\r\n"
"  if " + FORMAD + " = nil then begin ShowMessage('Form olusturulamadi.'); Exit; end;\r\n"
"  " + FORMAD + ".ShowModal;\r\n"
"end;"
)

# ---------------- Launcher: host form OnActivate -> toolbar'a buton (buttongen deseni; sonda 'end' YOK) ----------------
AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnGrupMarj') <> nil) or (TComponent(tb).FindComponent('btnGrupMarj') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_GrupMarj', 'Grup Marj Tanimlari');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnGrupMarj';\r\n"
)

# ============== TPF0 TScrDataStorage encoder (template_buton/ismail byte duzeni) ==============
def ss(s):
    bb = s.encode("cp1254"); assert len(bb) < 256; return bytes([len(bb)]) + bb
def vstr(s):
    bb = s.encode("cp1254")
    if len(bb) < 256: return b"\x06" + bytes([len(bb)]) + bb
    return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vlstr(s):
    bb = s.encode("cp1254"); return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vutf8(s):
    bb = s.encode("utf-8"); return b"\x14" + struct.pack("<i", len(bb)) + bb
def vident(s):
    bb = s.encode("cp1254"); return b"\x07" + bytes([len(bb)]) + bb
def vint8(n):
    return b"\x02" + struct.pack("<b", n)
VTRUE = b"\x09"; VFALSE = b"\x08"
def prop(name, val):
    return ss(name) + val
def coll(items):
    out = b"\x0e"
    for it in items:
        out += b"\x01" + it + b"\x00"   # item basi 0x01, item sonu (bos prop adi) 0x00
    return out + b"\x00"                # koleksiyon sonu 0x00

def build_tpf0():
    evt_item = prop("EventName", vstr("OnActivate")) + prop("AfterScript", vlstr(AFTER))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(GENEL))
    ds_design = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(DFM))
    def fe(comp, ev, meth):
        return (prop("FormName", vstr(FORMAD)) + prop("CompName", vstr(comp))
                + prop("PropertyName", vstr(ev)) + prop("ScriptMethodName", vstr(meth)))
    fe1 = fe(FORMAD, "OnShow", FORMAD + "_OnShow")
    fe2 = fe("cbGrup", "OnSelect", FORMAD + "_cbGrup_OnSelect")
    fe3 = fe("btnKaydet", "OnClick", FORMAD + "_btnKaydet_OnClick")

    sstore = (prop("BLKODU", vint8(1))
              + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Grup Marj Tanimlari"))
              + prop("ScriptType", vident("stForm"))
              + prop("State", VTRUE)
              + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design]))
              + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([fe1, fe2, fe3])))

    top = (prop("DataStores", coll([]))
           + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2))
           + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"


def build(template_path, out_path, paket_adi="Grup Marj Tanimlari (editor)"):
    tpf = build_tpf0()
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    new_hex = wp.paket_data_encode(tpf)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1) + "{" + str(uuid.uuid4()).upper() + "}" + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    open(out_path, "wb").write(wp._encode_asspack(xml, "", ""))
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(WG, "satisa_izin_verme_native.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "grup_marj_editor.asspack")
    build(TPL, out)
    # --- round-trip dogrulama: ciktiyi coz, yapiyi kontrol et ---
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    txt = tpf.decode("cp1254", "replace")
    assert full["koruma"] in ("0", 0)
    assert not wp.extract_license(out)[0]
    assert tpf[:4] == b"TPF0"
    assert "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt, "host form yok"
    assert "GENELSCRIPT" in txt and "DESIGN" in txt, "store'lar yok"
    assert "TAsDesignerForm" in txt and "object GRUPMARJF" in txt, "DFM gomulu degil"
    assert "{$CompFinder," + FORMAD in txt, "CompFinder direktifi yok"
    assert "AsFormCreate('" + FORMAD + "')" in txt, "launcher AsFormCreate yok"
    assert "ToolButtonAdd" in txt and TOOLBAR in txt, "toolbar launcher yok"
    assert "UPDATE GRUP SET ACIKLAMA" in txt and "MODUL=''CARI''" in txt, "GRUP.ACIKLAMA yazma yok"
    assert "'KM:'" in txt and "'IO:'" in txt and "AcStr" in txt, "KM/IO isaretcisi/parser yok"
    assert "CARI_GRUP_MARJ" not in txt, "eski tablo referansi kaldi"
    assert "cbGrup.Items.Add" in txt, "combo doldurma yok"
    assert "CLASSLIST" not in txt, "CLASSLIST gereksiz (koymadik)"
    # FormEventStores baglari
    for meth in ("GRUPMARJF_OnShow", "GRUPMARJF_cbGrup_OnSelect", "GRUPMARJF_btnKaydet_OnClick"):
        assert meth in txt, "FormEventStore/metod eksik: " + meth
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T1-T4).")
