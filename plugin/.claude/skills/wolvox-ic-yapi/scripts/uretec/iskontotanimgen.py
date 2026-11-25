# -*- coding: utf-8 -*-
"""
iskontotanimgen.py — ISKONTO TANIMI (BASIT) — native TK_IskontoTanimF'in sadelestirilmis tasarim formu.

Native Iskonto Tanimlari (STOK_ISKONTO + STOK_ISKONTO_DETAY) ekraninin "makyajli/basit" hali: cari grubu +
urun (stok) grubu + Iskonto % gir -> Kaydet. Mevcut native tablolara yazar (YENI TABLO YOK); fatura bu
tanimlari otomatik uygular (gelismis stok iskonto ayari acikken). Ileride tavan/enforce hook'u ustune eklenir.

Yazilan native kayit (NewKodu jenerator deseni faturagen ile ayni):
  STOK_ISKONTO:        BLKODU, CARI_GRUBU (bos=tum cariler), STOK_GRUBU=1/0 (urun grubuyle anahtarli mi),
                       AKTIF=1, SIRALAMA=0, ACIKLAMA.
  STOK_ISKONTO_DETAY:  BLKODU, BLMASKODU=master, GRUBU (urun grubu), ISKONTO_1 (oran).

=== Tasarim formu mekanigi (RE ile cozuldu) — grupmarjeditgen ile AYNI ===
TScrDataStorage: ScriptStores[stForm] (host=TF_CariKartlarF) icinde ScriptEventStores(OnActivate launcher) +
DataStores[GENELSCRIPT(SYSTEM) + ISKONTOF(DESIGN, metin DFM)] + FormEventStores. CLASSLIST GEREKMEZ (RE: opsiyonel).
Buton OnClick -> Ac_Iskonto: ISKONTOF := AsFormCreate('ISKONTOF'); ISKONTOF.ShowModal;
KORUMA=0 + lisanssiz.

!!! CANLI TEST (test sirkette): T1) Cari Kartlari'nda "Iskonto Tanimi" butonu / T2) form acilip comboler
  (cari grup + stok grup) doluyor mu / T3) Kaydet -> STOK_ISKONTO+DETAY'a yaziyor + Iskonto Tanimlari ekraninda
  gorunuyor mu / T4) faturada o grup/cari icin iskonto otomatik geliyor mu (gelismis stok iskonto acik).
NOT: native eslesme sart kombinasyonu canli dogrulanmali; gerekirse alan haritasi burada guncellenecek.
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TF_CariKartlarF"
TOOLBAR = "ToolBar1"
FORMAD = "ISKONTOF"

# ---------------- Tasarim formu (METIN DFM, ASCII-guvenli) ----------------
DFM = (
"object ISKONTOF: TAsDesignerForm\r\n"
"  Left = 200\r\n  Top = 120\r\n  BorderStyle = bsDialog\r\n"
"  Caption = 'Iskonto Tanimi (Basit)'\r\n"
"  ClientHeight = 160\r\n  ClientWidth = 480\r\n  Color = clBtnFace\r\n"
"  Font.Charset = DEFAULT_CHARSET\r\n  Font.Color = clWindowText\r\n  Font.Height = -11\r\n  Font.Name = 'Tahoma'\r\n  Font.Style = []\r\n"
"  OldCreateOrder = False\r\n  Position = poScreenCenter\r\n  PixelsPerInch = 96\r\n  TextHeight = 13\r\n"
"  object lblCari: TsLabel\r\n    Left = 16\r\n    Top = 20\r\n    Width = 56\r\n    Height = 13\r\n    Caption = 'Cari Grubu:'\r\n  end\r\n"
"  object lblStok: TsLabel\r\n    Left = 16\r\n    Top = 52\r\n    Width = 60\r\n    Height = 13\r\n    Caption = 'Urun Grubu:'\r\n  end\r\n"
"  object lblIsk: TsLabel\r\n    Left = 16\r\n    Top = 84\r\n    Width = 52\r\n    Height = 13\r\n    Caption = 'Iskonto %:'\r\n  end\r\n"
"  object cbCariGrup: TJvComboBox\r\n    Left = 100\r\n    Top = 16\r\n    Width = 250\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 0\r\n  end\r\n"
"  object cbStokGrup: TJvComboBox\r\n    Left = 100\r\n    Top = 48\r\n    Width = 250\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 1\r\n  end\r\n"
"  object cbIsk1: TJvComboBox\r\n    Left = 100\r\n    Top = 80\r\n    Width = 120\r\n    Height = 21\r\n    TabOrder = 2\r\n  end\r\n"
"  object btnKaydet: TsBitBtnAS\r\n    Left = 370\r\n    Top = 16\r\n    Width = 95\r\n    Height = 40\r\n    Caption = 'Kaydet'\r\n    TabOrder = 3\r\n  end\r\n"
"  object btnKapat: TsBitBtnAS\r\n    Left = 370\r\n    Top = 64\r\n    Width = 95\r\n    Height = 33\r\n    Caption = 'Kapat'\r\n    ModalResult = 2\r\n    TabOrder = 4\r\n  end\r\n"
"end\r\n"
)

# ---------------- GENELSCRIPT ----------------
GENEL = (
"var\r\n"
"  ISKONTOF: TForm;\r\n\r\n"
"{$CompFinder,ISKONTOF,cbCariGrup,TJvComboBox}\r\n"
"{$CompFinder,ISKONTOF,cbStokGrup,TJvComboBox}\r\n"
"{$CompFinder,ISKONTOF,cbIsk1,TJvComboBox}\r\n"
"{$CompFinder,ISKONTOF,btnKaydet,TsBitBtnAS}\r\n\r\n"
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
# comboyu GRUP tablosundan (modul) doldur, basa 'hepsi' satiri koy
"procedure DoldurGrup(cb: TJvComboBox; modul, hepsi: string);\r\n"
"var q: TDataSet;\r\n"
"begin\r\n"
"  cb.Items.Clear; cb.Items.Add(hepsi);\r\n"
"  q := QueryCreate(Wolvox_DB, 'SELECT GRUP_ADI FROM GRUP WHERE MODUL=' + QuotedStr(modul) + ' ORDER BY GRUP_ADI');\r\n"
"  if q <> nil then begin q.First; while not q.Eof do begin cb.Items.Add(q.FieldByName('GRUP_ADI').AsString); q.Next; end; end;\r\n"
"  cb.ItemIndex := 0;\r\n"
"end;\r\n\r\n"
"procedure ISKONTOF_OnShow(Sender: TObject);\r\n"
"begin\r\n"
"  DoldurGrup(cbCariGrup, 'CARI', '(Tum Cariler)');\r\n"
"  DoldurGrup(cbStokGrup, 'STOK', '(Tum Urunler)');\r\n"
"  cbIsk1.Text := '';\r\n"
"end;\r\n\r\n"
"procedure ISKONTOF_btnKaydet_OnClick(Sender: TObject);\r\n"
"var cg, sg, isk: string; masBL, detBL, sgf: Integer;\r\n"
"begin\r\n"
"  cg := cbCariGrup.Text; if cg = '(Tum Cariler)' then cg := '';\r\n"
"  sg := cbStokGrup.Text; if sg = '(Tum Urunler)' then sg := '';\r\n"
"  isk := GM_Num(cbIsk1.Text);\r\n"
"  if (isk = '0') or (isk = '') then begin ShowMessage('Once bir iskonto orani girin.'); Exit; end;\r\n"
"  if (cg = '') and (sg = '') then begin ShowMessage('En az bir grup (cari veya urun) secin.'); Exit; end;\r\n"
"  try\r\n"
"    masBL := NewKodu(Wolvox_DB, 'STOK_ISKONTO_GEN', 1);\r\n"
"    if sg <> '' then sgf := 1 else sgf := 0;\r\n"
"    ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISKONTO (BLKODU, CARI_GRUBU, STOK_GRUBU, AKTIF, SIRALAMA, ACIKLAMA) VALUES (' + IntToStr(masBL) + ', ' + QuotedStr(cg) + ', ' + IntToStr(sgf) + ', 1, 0, ' + QuotedStr('Basit iskonto tanimi') + ')');\r\n"
"    detBL := NewKodu(Wolvox_DB, 'STOK_ISKONTO_DETAY_GEN', 1);\r\n"
"    ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISKONTO_DETAY (BLKODU, BLMASKODU, GRUBU, ISKONTO_1) VALUES (' + IntToStr(detBL) + ', ' + IntToStr(masBL) + ', ' + QuotedStr(sg) + ', ' + isk + ')');\r\n"
"    ShowMessage('Kaydedildi. Cari: ' + cg + ' / Urun grubu: ' + sg + ' / Iskonto %' + isk);\r\n"
"  except\r\n"
"    ShowMessage('Kayit basarisiz (STOK_ISKONTO).');\r\n"
"  end;\r\n"
"end;\r\n\r\n"
"procedure Ac_Iskonto(Sender: TObject);\r\n"
"begin\r\n"
"  ISKONTOF := AsFormCreate('ISKONTOF');\r\n"
"  if ISKONTOF = nil then begin ShowMessage('Form olusturulamadi.'); Exit; end;\r\n"
"  ISKONTOF.ShowModal;\r\n"
"end;"
)

# ---------------- Launcher: host OnActivate -> toolbar buton (sonda 'end' YOK) ----------------
AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnIskontoTanim') <> nil) or (TComponent(tb).FindComponent('btnIskontoTanim') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_Iskonto', 'Iskonto Tanimi');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnIskontoTanim';\r\n"
)

# ============== TPF0 TScrDataStorage encoder (grupmarjeditgen ile ayni) ==============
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
        out += b"\x01" + it + b"\x00"
    return out + b"\x00"

def build_tpf0():
    evt_item = prop("EventName", vstr("OnActivate")) + prop("AfterScript", vlstr(AFTER))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(GENEL))
    ds_design = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(DFM))
    def fe(comp, ev, meth):
        return (prop("FormName", vstr(FORMAD)) + prop("CompName", vstr(comp))
                + prop("PropertyName", vstr(ev)) + prop("ScriptMethodName", vstr(meth)))
    fe1 = fe(FORMAD, "OnShow", FORMAD + "_OnShow")
    fe2 = fe("btnKaydet", "OnClick", FORMAD + "_btnKaydet_OnClick")

    sstore = (prop("BLKODU", vint8(1))
              + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Iskonto Tanimi (Basit)"))
              + prop("ScriptType", vident("stForm"))
              + prop("State", VTRUE)
              + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design]))
              + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([fe1, fe2])))

    top = (prop("DataStores", coll([]))
           + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2))
           + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"


def build(template_path, out_path, paket_adi="Iskonto Tanimi (Basit)"):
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
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iskonto_tanimi.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]; txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0]
    assert tpf[:4] == b"TPF0" and "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt and "object ISKONTOF" in txt and "TAsDesignerForm" in txt
    assert "{$CompFinder,ISKONTOF" in txt and "AsFormCreate('ISKONTOF')" in txt
    assert "STOK_ISKONTO" in txt and "STOK_ISKONTO_DETAY" in txt and "NewKodu" in txt
    assert "GRUP WHERE MODUL=" in txt and "cb.Items.Add" in txt
    assert "CLASSLIST" not in txt
    for meth in ("ISKONTOF_OnShow", "ISKONTOF_btnKaydet_OnClick"):
        assert meth in txt, "metod eksik: " + meth
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T1-T4).")
