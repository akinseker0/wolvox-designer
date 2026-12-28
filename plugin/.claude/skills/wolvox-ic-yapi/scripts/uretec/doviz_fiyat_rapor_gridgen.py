# -*- coding: utf-8 -*-
"""
doviz_fiyat_rapor_gridgen.py — DOVIZ FIYAT RAPORU, Stok Kartlari arac cubugu dugmesi olarak (.asspack).

doviz_fiyat_ozelrapor ile AYNI rapor, farkli yerden acilir. Iki paket birlikte kurulu olabilir.

=== TEK KAYNAK ===
- SQL kuruculari, hesap, secim, onay metni, yazma ve filtre ekrani doviz_fiyat_ozelraporgen.GENEL'den gelir.
  Kural degisikligi YALNIZ orada yapilir; burada ikinci kopya yok. Bu dosya o metne UYARLAMA'daki birkac
  degisikligi uygular (rapor penceresine ozgu adlar -> tasarim formunun bilesenleri). Parca bulunmazsa uretim durur.
- Sutunlar da ayni metindeki Add_ASRXDBGrid cagrisindan okunur.
- Kurallari degistirince IKI paketi de yeniden uret ve ikisinde de SURUMU artir.

=== DAYANAK (werp.exe statik inceleme, 2026-12-17) ===
- Add_ASRXDBGrid ve AsRaporQueryLoad yalniz ozel rapor penceresinde kayitlidir (TF_SqlRaporFormPSF.OnScriptCompImport);
  burada derlenmez. Grid bu yuzden tasarim formunda (DFM) durur.
- {$CompFinder,FORM,ad,TSinif} yerinde "ad:TSinif;" olur -> var blogunun ICINDE olmali. Degiskenler AsFormCreate
  icinde atanir, hemen kullanilabilir (ismail / basari-bobinaj FaturaUrunSonAlis ayni sirayla calisiyor).
- AsFormCreate her cagrida YENI form yaratir, kapanani silmez -> EkranBirak sorgu, liste ve formu birakir.
- Formun OnShow olayi BAGLANMAZ: TAsDesignerForm kendi FormShow'u ile Wolvox ayarlarini (grid dahil) yukler.
- Her paketin kendi script nesnesi vardir (TPSPaket.Create -> TAsPascalScript.Create): iki paketin yordam ve
  degisken adlari birbirini gormez.

Yazma: yalniz dugme + MesajYESNO onayi ile, urun basina tek UPDATE STOK_FIYAT. INSERT/DELETE yok. KORUMA=0, lisanssiz.
DURUM: yapisal + Firebird kopyasinda SQL testinden gecti; Wolvox'ta henuz DENENMEDI.
"""
import os, sys, re, struct
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TF_StokKartlarF"
TOOLBAR = "ToolBar1"
FORMAD = "DVZFIYATF"
# Ice aktarma ayni PAKET_KODU'nu arar, SURUMU'nu karsilastirir (TF_ScriptF.PaketYukle). Kod DEGISMEMELI;
# her teslimde SURUMU artir (metin: 1-9).
PAKET_KODU = "{CA82636D-2515-4FA1-93A5-F268ECC40560}"
SURUMU = "11"

# Tasarim formundan script'e verilen bilesenler
BILESENLER = (("pnlFiltre", "TsPanel"), ("btnFiltrele", "TsBitBtnAS"), ("btnTemizle", "TsBitBtnAS"),
              ("DBGridDVZ", "TASRXDBGrid"), ("DVZ_S", "TDataSource"))

ACKAPA = """
{ Kapanan form ve acik sorgu bellekte kalmasin; sonraki acilis sifirdan baslar. }
procedure EkranBirak;
begin
  if gQ <> nil then
  begin
    gQ.Active := False;
    gQ.Free;
  end;
  gQ := nil; gDS := nil; gGrid := nil;
  if gSecili <> nil then gSecili.Free;
  if gFNmap <> nil then gFNmap.Free;
  gSecili := nil; gFNmap := nil;
  DVZFIYATF.Free;
  DVZFIYATF := nil;
end;

procedure Ac_DvzFiyat(Sender: TObject);
begin
  if DVZFIYATF <> nil then Exit;
  DVZFIYATF := AsFormCreate('DVZFIYATF');
  if DVZFIYATF = nil then Exit;
  try
    EkranKur;
    DVZFIYATF.ShowModal;
  finally
    EkranBirak;
  end;
end;
"""


def ozelrapor():
    # Icerde: ozelraporgen de bu modulun TPF0 yardimcilarini import ediyor.
    import doviz_fiyat_ozelraporgen as OZ
    return OZ.GENEL.replace("\r\n", "\n")


def sutunlar():
    """[(alan, baslik, genislik)] — ozel rapordaki Add_ASRXDBGrid cagrisindan."""
    m = re.search(r"Add_ASRXDBGrid\(gDS, TabSheetSonucListesi,\s*\[(.*?)\],\s*\[(.*?)\],\s*\[(.*?)\]\);", ozelrapor(), re.S)
    alan, baslik = (re.findall(r"'([^']*)'", m[k]) for k in (1, 2))
    gen = [int(x) for x in m[3].split(",")]
    assert len(alan) == len(baslik) == len(gen)
    return list(zip(alan, baslik, gen))


def genel_kod():
    k = ozelrapor()

    def degis(eski, yeni):
        nonlocal k
        assert k.count(eski) == 1, "ozel raporda beklenen parca %d kez var: %s" % (k.count(eski), eski[:60])
        k = k.replace(eski, yeni)

    # --- UYARLAMA ---
    degis("var\n  gEGun", "var\n  " + FORMAD + ": TForm;\n  gEGun")
    degis("  gKurMetin: string;\n", "  gKurMetin: string;\n"
          + "".join("{$CompFinder,%s,%s,%s}\n" % (FORMAD, ad, sinif) for ad, sinif in BILESENLER))
    degis("p := TabSheetFiltreleme;", "p := pnlFiltre;")
    degis("SetEventMethod(FiltreleA, 'OnExecute',", "SetEventMethod(btnFiltrele, 'OnClick',")
    degis("SetEventMethod(TemizleA, 'OnExecute',", "SetEventMethod(btnTemizle, 'OnClick',")
    degis("gDS := TDataSource.Create(Self);", "gDS := DVZ_S;")
    degis(re.search(r"Add_ASRXDBGrid\(.*?\]\);", k, re.S)[0], "DBGridDVZ;")
    degis("    try AsRaporQueryLoad('DOVIZFIYAT', gQ, gGrid); except end;\n", "")
    # QueryCreate'in sahibi programin kendisi: birakilmazsa Wolvox kapanana kadar acik kalir.
    k, n = re.subn(r"(  g := QueryCreate\(.*?\n  if g <> nil then\n  begin\n.*?\n)(  end;\n)", r"\1    g.Free;\n\2", k, flags=re.S)
    assert n == k.count("g := QueryCreate(") == 8, "birakilacak sorgu sayisi degismis: %d" % n
    for ad in ("TabSheet", "FiltreleA", "TemizleA", "Self", "Add_", "AsRapor"):
        assert ad not in k, "rapor penceresine ozgu ad kaldi: " + ad
    return (k + ACKAPA).replace("\n", "\r\n")


# ---------------- Tasarim formu (metin DFM) ----------------
def dfm_metin(s):
    """Delphi'nin kendi yazimi: ASCII disi harf '...'#NNN'...' olur."""
    out = "".join(("'%s'" % p.replace("'", "''")) if ord(p[0]) < 128 else "".join("#%d" % ord(c) for c in p)
                  for p in re.findall(r"[\x00-\x7f]+|[^\x00-\x7f]+", s))
    return out or "''"


def dfm():
    sutun = "".join(
        "      item\n        Expanded = False\n        FieldName = '%s'\n        Title.Caption = %s\n"
        "        Width = %d\n        Visible = True\n      end\n" % (a, dfm_metin(b), w) for a, b, w in sutunlar())
    # Dugmeler solda: dar ekranda yalniz grid daralir. Tam ekran acilir; kucultulunce 1000x540.
    return """object @F: TAsDesignerForm
  Left = 0
  Top = 0
  Caption = @BASLIK
  ClientHeight = 540
  ClientWidth = 1000
  Color = clBtnFace
  Constraints.MinHeight = 480
  Constraints.MinWidth = 640
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'Tahoma'
  Font.Style = []
  OldCreateOrder = False
  Position = poScreenCenter
  WindowState = wsMaximized
  PixelsPerInch = 96
  TextHeight = 13
  object pnlSol: TsPanel
    Left = 0
    Top = 0
    Width = 245
    Height = 540
    Align = alLeft
    TabOrder = 0
    object pnlDugme: TsPanel
      Left = 1
      Top = 1
      Width = 243
      Height = 42
      Align = alTop
      BevelOuter = bvNone
      TabOrder = 0
      object btnFiltrele: TsBitBtnAS
        Left = 7
        Top = 8
        Width = 108
        Height = 28
        Caption = 'Filtrele'
        TabOrder = 0
      end
      object btnTemizle: TsBitBtnAS
        Left = 124
        Top = 8
        Width = 108
        Height = 28
        Caption = 'Temizle'
        TabOrder = 1
      end
    end
    object pnlFiltre: TsPanel
      Left = 1
      Top = 43
      Width = 243
      Height = 496
      Align = alClient
      BevelOuter = bvNone
      TabOrder = 1
    end
  end
  object DBGridDVZ: TASRXDBGrid
    Left = 245
    Top = 0
    Width = 755
    Height = 540
    Align = alClient
    DataSource = DVZ_S
    ReadOnly = True
    TabOrder = 1
    TitleFont.Charset = DEFAULT_CHARSET
    TitleFont.Color = clWindowText
    TitleFont.Height = -11
    TitleFont.Name = 'Tahoma'
    TitleFont.Style = []
    Columns = <
@SUTUN    >
  end
  object DVZ_S: TDataSource
    AutoEdit = False
    Left = 300
    Top = 120
  end
end
""".replace("@F", FORMAD).replace("@BASLIK", dfm_metin("Döviz Fiyat Raporu")).replace(
        "@SUTUN", sutun).replace("\n", "\r\n")


# ---------------- Stok Kartlari OnActivate -> arac cubuguna dugme (sonda 'end' YOK; buttongen deseni) ----------------
AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnDvzFiyat') <> nil) or (TComponent(tb).FindComponent('btnDvzFiyat') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_DvzFiyat', 'Döviz Fiyat Raporu');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnDvzFiyat';\r\n"
)

# ============== TPF0 TScrDataStorage encoder (grupmarjeditgen ile AYNI byte duzeni) ==============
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
    evt = prop("EventName", vstr("OnActivate")) + prop("AfterScript", vlstr(AFTER))
    genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(genel_kod()))
    tasarim = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(dfm()))
    store = (prop("BLKODU", vint8(1)) + prop("CompBaseName", vstr(HOST))
             + prop("Description", vstr("Doviz Fiyat Raporu (grid)")) + prop("ScriptType", vident("stForm"))
             + prop("State", VTRUE) + prop("ScriptEventStores", coll([evt]))
             + prop("DataStores", coll([genel, tasarim])) + prop("AutoStart", VFALSE)
             + prop("FormEventStores", coll([])))
    top = (prop("DataStores", coll([])) + prop("ScriptStores", coll([store]))
           + prop("Generator", vint8(2)) + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00\x00"


def build(tpl, out, paket_adi="Doviz Fiyat Raporu (tek ekran + grid)"):
    xml = wp.decode_asspack(tpl)["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    xml = xml[:m.start(1)] + wp.paket_data_encode(build_tpf0()) + xml[m.end(1):]
    for k, v in (("PAKET_ADI", paket_adi), ("PAKET_KODU", PAKET_KODU), ("SURUMU", SURUMU),
                 ("KORUMA", "0"), ("KORUMA_KODU", "")):
        xml = re.sub(r'(\b%s=")[^"]*(")' % k, lambda mm: mm.group(1) + v + mm.group(2), xml, count=1)
    open(out, "wb").write(wp._encode_asspack(xml, "", ""))


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "doviz_fiyat_rapor_grid.asspack")
    build(os.path.join(WG, "satisa_izin_verme_native.asspack"), out)
    full = wp.decode_asspack_full(out)
    assert full["tpf0"] == build_tpf0(), "paket icerigi geri okununca farkli"
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0], "koruma/lisans"
    kod = genel_kod()
    assert kod.upper().count("UPDATE ") == 2 == kod.count("UPDATE STOK_FIYAT SET FIYATI = CASE") and kod.upper().count("INSERT") == 1 == kod.count("INSERT INTO STOK_FIYAT (") and "DELETE FROM" not in kod.upper()
    yordam = re.findall(r"(?:procedure|function) (\w+)", kod)
    for ad in re.findall(r"SetEventMethod\(\w+, '\w+', '(\w+)'\)", kod) + ["Ac_DvzFiyat"]:
        assert ad in yordam, "olay yordami yok: " + ad
    for ad, sinif in BILESENLER:
        assert ("object %s: %s\r\n" % (ad, sinif)) in dfm(), "formda bilesen yok: " + ad
    sade = re.sub(r"'[^']*'|\{[^}]*\}", "", kod)
    bas, son = (len(re.findall(r"\b(?:%s)\b" % x, sade, re.I)) for x in ("begin|try|case", "end"))
    assert bas == son, "begin/end dengesi: %d/%d" % (bas, son)
    print("OK:", out, os.path.getsize(out), "bayt")
