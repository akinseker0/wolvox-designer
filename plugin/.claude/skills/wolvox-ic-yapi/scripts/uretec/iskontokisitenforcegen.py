# -*- coding: utf-8 -*-
"""
iskontokisitenforcegen.py — ISKONTO KISIT ENFORCE (satis faturasi)

Native Wolvox STOK_ISK_KIST tavanini satis faturasinda UYGULAMIYOR (RE + canli test).
Bu paket enforce'u BIZ ekliyoruz: TK_FaturaF formuna, FaturaHr_Ds.BeforePost olayina
native dataset kancasi (ScriptEventStore CompName=FaturaHr_Ds + EventName=BeforePost +
AfterScript) baglar. Desen = satisa_izin_verme_native + aselsan e-fatura (SetEventMethod
DEGIL; Abort ile satir POST'u iptal -> satis durur). Native davranis bozulmaz.

Mantik (native'in kural+verisini kopyalar, YENI TABLO YOK):
  - Satirin stok grubu  = STOK.GRUBU  (FaturaHr_Ds.BLSTKODU ile)
  - Cari grubu          = CARI.GRUBU  (Fatura_Ds.BLCRKODU ile, BELLEKTEN; fatura kaydedilmemis olabilir)
  - Satisci             = Fatura_Ds.PAZ_PERS_BLKODU
  - Tavan               = STOK_ISK_KIST[+DETAY] icinden eslesen EN DUSUK ISKONTO_ORANI
                          (AKTIF=1, ISKONTO_YONTEMI=1 'Hareket Bazinda'; cari/personel/urun eslesmesi)
  - Efektif satir iskontosu = 1-(1-cari)(1-i1)(1-i2)(1-i3)(1-stok) zincirli, %
  - Efektif > tavan  ->  MesajBilgi + Abort  (satir kaydedilmez)
NOT: ISKONTO_YONTEMI=0 (Toplam Tutar) faz-2 (fatura genel toplami uzerinden; ayri BeforePost=Fatura_Ds).

SQL FB+MSSQL uyumlu (MIN/LEFT JOIN/IS NULL; FIRST/TOP/CONTAINING YOK). KORUMA=0 + lisanssiz.

!!! CANLI TEST: T1) kisit tanimla (ör. MÜŞTERİ + TEKNOLOJİ + Hareket + %10)
    T2) o cariye TEKNOLOJİ urununu %15 iskontoyla gir -> satirdan cikinca UYARI + kayit durur
    T3) %10 ve altinda -> sorunsuz kaydeder  T4) kisit tanimsiz urun/cari -> dokunmaz
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TK_FaturaF"
DETAIL = "FaturaHr_Ds"
MASTER = "Fatura_Ds"

# --- GENELSCRIPT: enforce mantigi event scriptten cagrilmasin diye INLINE; burada sadece yer tutucu ---
GENEL = "// Iskonto Kisit Enforce - genel (mantik BeforePost AfterScript icinde inline)\r\n"

# --- BeforePost / AfterScript: inline enforce. Motor sona 'End;' ekler -> DIS end KOYMA. ---
AFTER = (
"var\r\n"
"  cg, sg, pb, sql, wpers, blst: string;\r\n"
"  cap, eff, cc, c1, c2, c3, cs: Extended;\r\n"
"  q: TDataSet; engelle: Boolean;\r\n"
"begin\r\n"
"  engelle := False; sg := ''; cap := -1; eff := 0;\r\n"
"  try\r\n"
"    blst := FaturaHr_Ds.FieldByName('BLSTKODU').AsString;\r\n"
"    if (blst <> '') and (blst <> '0') then\r\n"
"    begin\r\n"
"      q := QueryCreate(Wolvox_DB, 'SELECT GRUBU FROM STOK WHERE BLKODU=' + blst);\r\n"
"      if (q <> nil) and (not q.IsEmpty) then sg := q.FieldByName('GRUBU').AsString;\r\n"
"      cg := '';\r\n"
"      q := QueryCreate(Wolvox_DB, 'SELECT GRUBU FROM CARI WHERE BLKODU=' + Fatura_Ds.FieldByName('BLCRKODU').AsString);\r\n"
"      if (q <> nil) and (not q.IsEmpty) then cg := q.FieldByName('GRUBU').AsString;\r\n"
"      pb := Fatura_Ds.FieldByName('PAZ_PERS_BLKODU').AsString;\r\n"
"      if pb = '' then pb := '0';\r\n"
"      if pb = '0' then wpers := '(m.BLPERSKODU IS NULL)'\r\n"
"      else wpers := '(m.BLPERSKODU IS NULL OR m.BLPERSKODU=' + pb + ')';\r\n"
"      sql := 'SELECT MIN(CASE WHEN m.STOK_GRUBU=0 THEN m.ISKONTO_ORANI ELSE d.ISKONTO_ORANI END) CAP FROM STOK_ISK_KIST m '\r\n"
"           + 'LEFT JOIN STOK_ISK_KIST_DETAY d ON d.BLMASKODU=m.BLKODU '\r\n"
"           + 'WHERE m.AKTIF=1 AND m.ISKONTO_YONTEMI=1 '\r\n"
"           + 'AND (m.CARI_GRUBU IS NULL OR m.CARI_GRUBU=' + QuotedStr('') + ' OR m.CARI_GRUBU=' + QuotedStr(cg) + ') '\r\n"
"           + 'AND ' + wpers + ' '\r\n"
"           + 'AND (m.STOK_GRUBU=0 OR d.GRUBU=' + QuotedStr(sg) + ')';\r\n"
"      q := QueryCreate(Wolvox_DB, sql);\r\n"
"      if (q <> nil) and (not q.IsEmpty) then\r\n"
"        if not q.Fields[0].IsNull then cap := q.Fields[0].AsFloat;\r\n"
"      if cap >= 0 then\r\n"
"      begin\r\n"
"        cc := FaturaHr_Ds.FieldByName('ISK_ORAN_CARI').AsFloat;\r\n"
"        c1 := FaturaHr_Ds.FieldByName('ISK_ORAN_1').AsFloat;\r\n"
"        c2 := FaturaHr_Ds.FieldByName('ISK_ORAN_2').AsFloat;\r\n"
"        c3 := FaturaHr_Ds.FieldByName('ISK_ORAN_3').AsFloat;\r\n"
"        cs := FaturaHr_Ds.FieldByName('ISK_ORAN_STOK').AsFloat;\r\n"
"        eff := (1 - (1 - cc/100) * (1 - c1/100) * (1 - c2/100) * (1 - c3/100) * (1 - cs/100)) * 100;\r\n"
"        if eff > cap + 0.01 then engelle := True;\r\n"
"      end;\r\n"
"    end;\r\n"
"  except\r\n"
"    engelle := False;\r\n"
"  end;\r\n"
"  if engelle then\r\n"
"  begin\r\n"
"    MesajBilgi('Iskonto tavani asildi!' + Chr(13) + Chr(13)\r\n"
"      + 'Urun grubu : ' + sg + Chr(13)\r\n"
"      + 'Tavan      : %' + FloatToStr(cap) + Chr(13)\r\n"
"      + 'Girilen    : %' + FloatToStr(eff) + Chr(13) + Chr(13)\r\n"
"      + 'Lutfen iskonto oranini dusurun.', nil);\r\n"
"    Abort;\r\n"
"  end;\r\n"
)

# ============== TPF0 encoder (iskontokisitgen / grupmarjeditgen ile ayni) ==============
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
    # ScriptEventStore: CompName=FaturaHr_Ds + EventName=BeforePost + AfterScript (satisa_izin_verme deseni)
    # Abort BeforeScript'te olmali (ref: native-hook-efatura) -> POST'tan ONCE iptal.
    # AfterScript POST'tan sonra calisir -> Abort gec kalir, deger kaydedilir.
    evt_item = (prop("CompName", vstr(DETAIL)) + prop("EventName", vstr("BeforePost"))
                + prop("BeforeScript", vlstr(AFTER)))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(GENEL))
    sstore = (prop("BLKODU", vint8(1)) + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Iskonto Kisit Enforce (fatura BeforePost)"))
              + prop("ScriptType", vident("stForm")) + prop("State", VTRUE)
              + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel])) + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll([])))
    top = (prop("DataStores", coll([])) + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2)) + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"

def build(template_path, out_path, paket_adi="Iskonto Kisit Enforce (fatura BeforePost)"):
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
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iskonto_kisit_enforce.asspack")
    build(TPL, out)
    full = wp.decode_asspack_full(out); tpf = full["tpf0"]; txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0]
    assert tpf[:4] == b"TPF0" and "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt and "BeforePost" in txt and "FaturaHr_Ds" in txt
    assert "STOK_ISK_KIST" in txt and "ISKONTO_YONTEMI=1" in txt and "Abort" in txt
    assert "SetEventMethod" not in txt, "SetEventMethod KULLANILMAMALI (native hook)"
    assert "CLASSLIST" not in txt
    assert "FIRST " not in txt and " TOP " not in txt and "CONTAINING" not in txt, "FB/MSSQL uyumu"
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T1-T4).")
