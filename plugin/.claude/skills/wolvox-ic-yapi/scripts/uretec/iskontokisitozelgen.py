# -*- coding: utf-8 -*-
"""
iskontokisitozelgen.py — ISKONTO KISIT'i SCRIPT OZEL RAPOR (ScriptType=stCustomReport) olarak paketler.

Kullanici "script'i Ozel Rapor olarak ekle" istedi (Ozel Raporlar listesinde/aramada ciksin). werp ScriptType
enum: stNone/stForm/stCustomReport/stEFatura/stPaketGlobal -> stCustomReport = "Ozel Rapor Scripti".
Bu uretec, iskontokisitgen'deki ISKKISITF tasarim formunu + handler'lari AYNEN alir; sadece paketi
FORM yerine OZEL RAPOR olarak kaydeder:
  - ScriptStores[0].ScriptType = stCustomReport (stForm degil)
  - CompBaseName = rapor adi ("Iskonto Kisit Tanimi") -> Ozel Raporlar'da bu adla cikar
  - ScriptEventStores: {CompName='Script', EventName='OnStart', AfterScript='Ac_IskKisit(nil);'}  (HIPOTEZ:
    rapor acilinca Script.OnStart calisir -> tasarim formunu acar; canli test T0)
  - DataStores: GENELSCRIPT (handler'lar) + ISKKISITF (DESIGN metin DFM) + FormEventStores (ayni)
KORUMA=0 + lisanssiz. DB'ye yalniz kullanicinin girdigi kisit yazilir.

!!! CANLI TEST (BILINMEYENLER, referanssiz R&D):
  T0) Ice aktarinca Stok(/genel) Ozel Raporlar listesinde "Iskonto Kisit Tanimi" cikiyor mu (aramada)?
  T1) Rapora cift tiklayinca Script.OnStart tetiklenip form aciliyor mu? (Aksi halde entry event'i degisecek:
      OnActivate/OnCalistir/OnShow vb. denenecek.)
  T2-T4) Form/kaydet (iskontokisitgen ile ayni).
Eger stCustomReport paketi Ozel Rapor listesinde cikmiyorsa: SCRIPT tablosu PAKET olarak aliyor olabilir;
o zaman xml'e PSSCRIPT/rapor bayragi ya da KULLANICI_OZELRAPOR kaydi gerekebilir (canli sonuca gore).
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp
import iskontokisitgen as K   # DFM, GENEL, FORMAD + encoder helper'lari yeniden kullan

RAPOR_ADI = "Iskonto Kisit Tanimi"

# Script OnStart entry: tasarim formunu ac (GENEL icindeki Ac_IskKisit). AfterScript govdesi: sonda 'end' YOK.
ENTRY = (
"begin\r\n"
"  Ac_IskKisit(nil);\r\n"
)

def build_tpf0():
    ss, vstr, vlstr, vutf8, vident, vint8 = K.ss, K.vstr, K.vlstr, K.vutf8, K.vident, K.vint8
    VTRUE, VFALSE, prop, coll = K.VTRUE, K.VFALSE, K.prop, K.coll
    FORMAD = K.FORMAD
    # Script OnStart entry (rapor acilinca)
    evt_item = prop("CompName", vstr("Script")) + prop("EventName", vstr("OnStart")) + prop("AfterScript", vlstr(ENTRY))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(K.GENEL))
    ds_design = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(K.DFM))
    def fe(comp, ev, meth):
        return (prop("FormName", vstr(FORMAD)) + prop("CompName", vstr(comp))
                + prop("PropertyName", vstr(ev)) + prop("ScriptMethodName", vstr(meth)))
    fe1 = fe(FORMAD, "OnShow", FORMAD + "_OnShow")
    fe2 = fe("btnKaydet", "OnClick", FORMAD + "_btnKaydet_OnClick")
    sstore = (prop("BLKODU", vint8(1)) + prop("CompBaseName", vstr(RAPOR_ADI))
              + prop("Description", vstr(RAPOR_ADI)) + prop("ScriptType", vident("stCustomReport"))
              + prop("State", VTRUE) + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design])) + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([fe1, fe2])))
    top = (prop("DataStores", coll([])) + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2)) + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"

def build(template_path, out_path, paket_adi="Iskonto Kisit (Ozel Rapor Script)"):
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
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iskonto_kisit_ozelrapor.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out); tpf = full["tpf0"]; txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    print("ScriptType:", "stCustomReport" if "stCustomReport" in txt else "?", "| Rapor adi:", RAPOR_ADI)
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0]
    assert "stCustomReport" in txt and "stForm" not in txt.replace("stCustomReport",""), "ScriptType stCustomReport degil"
    assert RAPOR_ADI in txt and "object ISKKISITF" in txt and "STOK_ISK_KIST" in txt
    assert "EventName" in txt and "OnStart" in txt and "Ac_IskKisit" in txt, "Script.OnStart entry yok"
    assert "TASFormHeader" in txt and "CLASSLIST" not in txt
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T0-T4: ozel rapor listesinde cikis + entry).")
