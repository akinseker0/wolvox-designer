# -*- coding: utf-8 -*-
"""
iskonto_giris_ozelraporgen.py — ISKONTO GIRIS ekranini .asspack olarak paketler (Ozel Rapor / Saf Script turu).

Tek kaynak iskonto_giris_safscript.pas'tir; kod burada TEKRARLANMAZ. Uretec .pas'i "ANA" isaretinden ikiye boler:
  - ustu (var + yordamlar)      -> GENELSCRIPT
  - alti (ana begin..end. blogu) -> ayni GENELSCRIPT'in sonunda "procedure IskontoGirisAc"
  - giris noktasi Script.OnStart -> yalniz IskontoGirisAc'i cagirir
.pas degisince bu dosyayi yeniden calistirmak yeterli.

DAYANAK (werp.exe statik inceleme, 2026-12-16):
  TAsSqlFiltreForm.ScriptRaporOpen: tur 2 (Saf Script) -> TSafScript.Create -> TAsScript.Execute.
  TSafScript.Create ve TF_SqlRaporFormPSF.FormCreate ayni TAsScript'i, CompBaseName = kendi ClassName'i ile kurar.
  Yani kayit, canli acilan doviz_fiyat_ozelrapor ile ayni bicimdedir; tek fark CompBaseName = 'TSafScript'.
KORUMA=0, lisanssiz.
"""
import os, sys, re, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp
import doviz_fiyat_rapor_gridgen as G   # TPF0 encoder yardimcilari

KAYNAK = os.path.join(WG, "iskonto_giris_safscript.pas")
RAPOR_ADI = "İskonto Girişi"
PAKET_ADI = "Iskonto Girisi (Ozel Rapor)"
FORM = "TSafScript"
ACILIS = "IskontoGirisAc"
ONSTART = "begin\r\n  %s;" % ACILIS     # kapanis 'end' YOK, motor ekler


def genel_script():
    src = open(KAYNAK, encoding="utf-8-sig").read().replace("\r\n", "\n")
    ust, isaret, ana = src.partition("{ ============================ ANA ============================ }")
    assert isaret, "ANA isareti bulunamadi"
    ana = ana.strip()
    assert ana.startswith("begin") and ana.endswith("end."), "ana blok begin..end. degil"
    kod = ust.rstrip() + "\n\nprocedure %s;\n" % ACILIS + ana[:-1] + ";\n"
    return kod.replace("\n", "\r\n")


def build_tpf0():
    evt = (G.prop("CompName", G.vstr("Script")) + G.prop("EventName", G.vstr("OnStart"))
           + G.prop("BeforeScript", G.vlstr(ONSTART)))
    genel = (G.prop("DataName", G.vstr("GENELSCRIPT")) + G.prop("DataPrefix", G.vstr("SYSTEM"))
             + G.prop("Data", G.vutf8(genel_script())))
    store = (G.prop("BLKODU", G.vint8(1)) + G.prop("CompBaseName", G.vstr(FORM))
             + G.prop("Description", G.vutf8(RAPOR_ADI)) + G.prop("ScriptType", G.vident("stCustomReport"))
             + G.prop("State", G.VTRUE) + G.prop("ScriptEventStores", G.coll([evt]))
             + G.prop("DataStores", G.coll([genel])) + G.prop("AutoStart", G.VFALSE)
             + G.prop("FormEventStores", G.coll([])))
    top = (G.prop("DataStores", G.coll([])) + G.prop("ScriptStores", G.coll([store]))
           + G.prop("Generator", G.vint8(2)) + G.prop("Params", G.coll([])))
    return b"TPF0" + G.ss("TScrDataStorage") + G.ss("") + top + b"\x00\x00"


def build(tpl, out):
    xml = wp.decode_asspack(tpl)["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    xml = xml[:m.start(1)] + wp.paket_data_encode(build_tpf0()) + xml[m.end(1):]
    for k, v in (("PAKET_ADI", PAKET_ADI), ("PAKET_KODU", "{%s}" % str(uuid.uuid4()).upper()),
                 ("KORUMA", "0"), ("KORUMA_KODU", "")):
        xml = re.sub(r'(\b%s=")[^"]*(")' % k, lambda mm: mm.group(1) + v + mm.group(2), xml, count=1)
    open(out, "wb").write(wp._encode_asspack(xml, "", ""))


def denetle(out):
    full = wp.decode_asspack_full(out)
    assert full["tpf0"] == build_tpf0(), "paket icerigi geri okununca farkli"
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0], "koruma/lisans"
    kod = genel_script()
    sade = re.sub(r"\{[^}]*\}", "", re.sub(r"'[^'\r\n]*'", "''", re.sub(r"\{[^}]*\}", "", kod)))
    bas = len(re.findall(r"\b(begin|try|case)\b", sade, re.I))
    son = len(re.findall(r"\bend\b", sade, re.I))
    assert bas == son, "begin/end dengesi: %d/%d" % (bas, son)
    yordam = re.findall(r"(?:procedure|function) (\w+)", sade)
    assert len(yordam) == len(set(yordam)) and yordam[-1] == ACILIS
    for ad in re.findall(r"@(\w+)", sade):
        assert ad in yordam, "olay yordami yok: " + ad
    # her yazma butonu yetki kontroluyle baslamali
    for ad in ("TanimEkleClick", "TanimSilClick", "KisitEkleClick", "KisitSilClick"):
        govde = re.search(r"procedure %s\(.*?(?=\r\nprocedure |\Z)" % ad, sade, re.S).group(0)
        assert 0 < govde.find("YetkiKontrol(") < govde.find("ExecSQL("), ad + ": yetki kapisi yok"


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iskonto_giris_ozelrapor.asspack")
    build(os.path.join(WG, "satisa_izin_verme_native.asspack"), out)
    denetle(out)
    print("OK:", out, os.path.getsize(out), "bayt")
