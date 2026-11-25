# -*- coding: utf-8 -*-
"""
iskontokisitgen.py — ISKONTO KISIT TANIMI — native TK_IskontoKistTanimF'in sadelestirilmis, Wolvox gorunumlu
tasarim formu (ustte mavi TASFormHeader banner). Satiscinin fazla iskonto vermesini SINIRLAR.

Native 'Iskonto Kisitlama' (STOK_ISK_KIST): PERSONEL(satisci) + cari(grup/il) + stok(grup/marka..) bazinda
ISKONTO_YONTEMI (0=Toplam Tutar, 1=Hareket Bazinda) + ISKONTO_ORANI (max oran). Wolvox bunu NATIVE enforce eder.
Biz sadece BASIT GIRIS formu veriyoruz; kayit native STOK_ISK_KIST[+_DETAY] tablolarina gider (YENI TABLO YOK).

Form (ISKKISITF, metin DFM): ustte TASFormHeader (mavi banner, Title) + Satisci / Cari Grubu / Urun Grubu /
Yontem / Max Iskonto % + Kaydet/Kapat. Launcher host = TF_StokKartlarF toolbar (Cari Kartlari'na KOYMADIK).
  - Satisci: SIRKET.PERSONEL (Sirket_DB), '(Tum Satiscilar)' = tum personel (BLPERSKODU NULL).
  - Cari/Urun grup: GRUP (MODUL=CARI/STOK), '(Tumu)' = sinirsiz o boyut.
  - Yontem: Hareket Bazinda (varsayilan) / Toplam Tutar.
Kaydet: NewKodu(STOK_ISK_KIST_GEN/..._DETAY_GEN) -> INSERT master (+ stok grubu secildiyse DETAY).
Mekanik grupmarjeditgen ile AYNI (programatik TScrDataStorage; CLASSLIST gereksiz-RE). KORUMA=0 + lisanssiz.

!!! CANLI TEST (test sirkette): T1) Stok Kartlari'nda "Iskonto Kisit" butonu / T2) form native gorunumlu
  (mavi banner) acilip comboler (satisci/cari/urun) doluyor mu / T3) Kaydet -> STOK_ISK_KIST'e yaziyor + native
  Iskonto Kisitlama Listesi'nde gorunuyor mu / T4) o satisci faturada sinirdan fazla iskonto verince native
  engelliyor mu. NOT: native eslesme/enforce kombinasyonu canli dogrulanmali; gerekirse alan haritasi guncellenir.
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TF_StokKartlarF"
TOOLBAR = "ToolBar1"
FORMAD = "ISKKISITF"

DFM = (
"object ISKKISITF: TAsDesignerForm\r\n"
"  Left = 200\r\n  Top = 120\r\n  BorderStyle = bsDialog\r\n"
"  Caption = 'Iskonto Kisit Tanimi'\r\n"
"  ClientHeight = 250\r\n  ClientWidth = 470\r\n  Color = clBtnFace\r\n"
"  Font.Charset = DEFAULT_CHARSET\r\n  Font.Color = clWindowText\r\n  Font.Height = -11\r\n  Font.Name = 'Tahoma'\r\n  Font.Style = []\r\n"
"  OldCreateOrder = False\r\n  Position = poScreenCenter\r\n  PixelsPerInch = 96\r\n  TextHeight = 13\r\n"
"  object ASFormHeader1: TASFormHeader\r\n"
"    Left = 0\r\n    Top = 0\r\n    Width = 470\r\n    Height = 46\r\n    Align = alTop\r\n    Title = 'Iskonto Kisit Tanimi'\r\n"
"  end\r\n"
"  object lblPers: TsLabel\r\n    Left = 16\r\n    Top = 64\r\n    Width = 44\r\n    Height = 13\r\n    Caption = 'Satisci:'\r\n  end\r\n"
"  object lblCari: TsLabel\r\n    Left = 16\r\n    Top = 96\r\n    Width = 56\r\n    Height = 13\r\n    Caption = 'Cari Grubu:'\r\n  end\r\n"
"  object lblStok: TsLabel\r\n    Left = 16\r\n    Top = 128\r\n    Width = 60\r\n    Height = 13\r\n    Caption = 'Urun Grubu:'\r\n  end\r\n"
"  object lblYon: TsLabel\r\n    Left = 16\r\n    Top = 160\r\n    Width = 44\r\n    Height = 13\r\n    Caption = 'Yontem:'\r\n  end\r\n"
"  object lblOran: TsLabel\r\n    Left = 16\r\n    Top = 192\r\n    Width = 76\r\n    Height = 13\r\n    Caption = 'Max Iskonto %:'\r\n  end\r\n"
"  object cbPers: TJvComboBox\r\n    Left = 110\r\n    Top = 60\r\n    Width = 240\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 0\r\n  end\r\n"
"  object cbCariGrup: TJvComboBox\r\n    Left = 110\r\n    Top = 92\r\n    Width = 240\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 1\r\n  end\r\n"
"  object cbStokGrup: TJvComboBox\r\n    Left = 110\r\n    Top = 124\r\n    Width = 240\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 2\r\n  end\r\n"
"  object cbYontem: TJvComboBox\r\n    Left = 110\r\n    Top = 156\r\n    Width = 160\r\n    Height = 21\r\n    Style = csDropDownList\r\n    TabOrder = 3\r\n  end\r\n"
"  object cbOran: TJvComboBox\r\n    Left = 110\r\n    Top = 188\r\n    Width = 120\r\n    Height = 21\r\n    TabOrder = 4\r\n  end\r\n"
"  object btnKaydet: TsBitBtnAS\r\n    Left = 365\r\n    Top = 60\r\n    Width = 95\r\n    Height = 40\r\n    Caption = 'Kaydet'\r\n    TabOrder = 5\r\n  end\r\n"
"  object btnKapat: TsBitBtnAS\r\n    Left = 365\r\n    Top = 108\r\n    Width = 95\r\n    Height = 33\r\n    Caption = 'Kapat'\r\n    ModalResult = 2\r\n    TabOrder = 6\r\n  end\r\n"
"end\r\n"
)

GENEL = (
"var\r\n"
"  ISKKISITF: TForm;\r\n"
"  gPersBL: TStringList;\r\n\r\n"
"{$CompFinder,ISKKISITF,cbPers,TJvComboBox}\r\n"
"{$CompFinder,ISKKISITF,cbCariGrup,TJvComboBox}\r\n"
"{$CompFinder,ISKKISITF,cbStokGrup,TJvComboBox}\r\n"
"{$CompFinder,ISKKISITF,cbYontem,TJvComboBox}\r\n"
"{$CompFinder,ISKKISITF,cbOran,TJvComboBox}\r\n"
"{$CompFinder,ISKKISITF,btnKaydet,TsBitBtnAS}\r\n\r\n"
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
"procedure DoldurGrup(cb: TJvComboBox; modul, hepsi: string);\r\n"
"var q: TDataSet;\r\n"
"begin\r\n"
"  cb.Items.Clear; cb.Items.Add(hepsi);\r\n"
"  q := QueryCreate(Wolvox_DB, 'SELECT GRUP_ADI FROM GRUP WHERE MODUL=' + QuotedStr(modul) + ' ORDER BY GRUP_ADI');\r\n"
"  if q <> nil then begin q.First; while not q.Eof do begin cb.Items.Add(q.FieldByName('GRUP_ADI').AsString); q.Next; end; end;\r\n"
"  cb.ItemIndex := 0;\r\n"
"end;\r\n\r\n"
"procedure ISKKISITF_OnShow(Sender: TObject);\r\n"
"var q: TDataSet; ad: string;\r\n"
"begin\r\n"
"  if gPersBL = nil then gPersBL := TStringList.Create;\r\n"
"  gPersBL.Clear;\r\n"
"  cbPers.Items.Clear; cbPers.Items.Add('(Tum Satiscilar)');\r\n"
"  try\r\n"
"    q := QueryCreate(Sirket_DB, 'SELECT BLKODU, ADI, SOYADI FROM PERSONEL ORDER BY ADI, SOYADI');\r\n"
"    if q <> nil then begin q.First; while not q.Eof do begin\r\n"
"      ad := Trim(q.FieldByName('ADI').AsString + ' ' + q.FieldByName('SOYADI').AsString);\r\n"
"      if ad <> '' then begin cbPers.Items.Add(ad); gPersBL.Values[ad] := q.FieldByName('BLKODU').AsString; end;\r\n"
"      q.Next; end; end;\r\n"
"  except end;\r\n"
"  cbPers.ItemIndex := 0;\r\n"
"  DoldurGrup(cbCariGrup, 'CARI', '(Tum Cariler)');\r\n"
"  DoldurGrup(cbStokGrup, 'STOK', '(Tum Urunler)');\r\n"
"  cbYontem.Items.Clear; cbYontem.Items.Add('Toplam Tutar'); cbYontem.Items.Add('Hareket Bazinda'); cbYontem.ItemIndex := 1;\r\n"
"  cbOran.Text := '';\r\n"
"end;\r\n\r\n"
"procedure ISKKISITF_btnKaydet_OnClick(Sender: TObject);\r\n"
"var cg, sg, oran, persAd, persBLs: string; masBL, detBL, sgf, yont: Integer;\r\n"
"begin\r\n"
"  persAd := cbPers.Text;\r\n"
"  if persAd = '(Tum Satiscilar)' then begin persAd := ''; persBLs := 'NULL'; end\r\n"
"  else begin persBLs := gPersBL.Values[persAd]; if persBLs = '' then persBLs := 'NULL'; end;\r\n"
"  cg := cbCariGrup.Text; if cg = '(Tum Cariler)' then cg := '';\r\n"
"  sg := cbStokGrup.Text; if sg = '(Tum Urunler)' then sg := '';\r\n"
"  oran := GM_Num(cbOran.Text);\r\n"
"  if (oran = '0') or (oran = '') then begin ShowMessage('Once max iskonto oranini girin.'); Exit; end;\r\n"
"  if cbYontem.ItemIndex < 0 then yont := 1 else yont := cbYontem.ItemIndex;\r\n"
"  try\r\n"
"    masBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_GEN', 1);\r\n"
"    if sg <> '' then sgf := 1 else sgf := 0;\r\n"
"    ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISK_KIST (BLKODU, BLPERSKODU, PERSONEL, CARI_GRUBU, STOK_BAZINDA, STOK_GRUBU, AKTIF, ISKONTO_YONTEMI, ISKONTO_ORANI, ACIKLAMA) VALUES (' + IntToStr(masBL) + ', ' + persBLs + ', ' + QuotedStr(persAd) + ', ' + QuotedStr(cg) + ', 0, ' + IntToStr(sgf) + ', 1, ' + IntToStr(yont) + ', ' + oran + ', ' + QuotedStr('Kisit') + ')');\r\n"
"    if sg <> '' then\r\n"
"    begin\r\n"
"      detBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_DETAY_GEN', 1);\r\n"
"      ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISK_KIST_DETAY (BLKODU, BLMASKODU, GRUBU, ISKONTO_ORANI) VALUES (' + IntToStr(detBL) + ', ' + IntToStr(masBL) + ', ' + QuotedStr(sg) + ', ' + oran + ')');\r\n"
"    end;\r\n"
"    ShowMessage('Kaydedildi. Satisci: ' + persAd + ' / Cari: ' + cg + ' / Urun: ' + sg + ' / Max %' + oran);\r\n"
"  except\r\n"
"    ShowMessage('Kayit basarisiz (STOK_ISK_KIST).');\r\n"
"  end;\r\n"
"end;\r\n\r\n"
"procedure Ac_IskKisit(Sender: TObject);\r\n"
"begin\r\n"
"  ISKKISITF := AsFormCreate('ISKKISITF');\r\n"
"  if ISKKISITF = nil then begin ShowMessage('Form olusturulamadi.'); Exit; end;\r\n"
"  ISKKISITF.ShowModal;\r\n"
"end;"
)

AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnIskKisit') <> nil) or (TComponent(tb).FindComponent('btnIskKisit') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_IskKisit', 'Iskonto Kisit');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnIskKisit';\r\n"
)

# ============== TPF0 encoder (grupmarjeditgen ile ayni) ==============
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
def prop(name, val): return ss(name) + val
def coll(items):
    out = b"\x0e"
    for it in items: out += b"\x01" + it + b"\x00"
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
    sstore = (prop("BLKODU", vint8(1)) + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Iskonto Kisit Tanimi")) + prop("ScriptType", vident("stForm"))
              + prop("State", VTRUE) + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design])) + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([fe1, fe2])))
    top = (prop("DataStores", coll([])) + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2)) + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"

def build(template_path, out_path, paket_adi="Iskonto Kisit Tanimi (Basit)"):
    tpf = build_tpf0()
    d = wp.decode_asspack(template_path); xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    xml = xml[:m.start(1)] + wp.paket_data_encode(tpf) + xml[m.end(1):]
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1) + "{" + str(uuid.uuid4()).upper() + "}" + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    open(out_path, "wb").write(wp._encode_asspack(xml, "", ""))
    return out_path

if __name__ == "__main__":
    TPL = os.path.join(WG, "satisa_izin_verme_native.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iskonto_kisit.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out); tpf = full["tpf0"]; txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0]
    assert tpf[:4] == b"TPF0" and "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt and "object ISKKISITF" in txt and "TAsDesignerForm" in txt
    assert "TASFormHeader" in txt and "Title = 'Iskonto Kisit Tanimi'" in txt, "mavi banner yok"
    assert "{$CompFinder,ISKKISITF" in txt and "AsFormCreate('ISKKISITF')" in txt
    assert "STOK_ISK_KIST" in txt and "STOK_ISK_KIST_DETAY" in txt and "NewKodu" in txt
    assert "Sirket_DB" in txt and "PERSONEL" in txt, "personel kaynagi yok"
    assert "ISKONTO_YONTEMI" in txt and "ISKONTO_ORANI" in txt
    assert "STOK_BAZINDA" in txt, "STOK_BAZINDA eksik (native hizalama)"
    assert "CLASSLIST" not in txt
    for meth in ("ISKKISITF_OnShow", "ISKKISITF_btnKaydet_OnClick"):
        assert meth in txt, "metod eksik: " + meth
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T1-T4).")
