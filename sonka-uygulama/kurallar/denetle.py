#!/usr/bin/env python3
"""GİB UBL-TR denetimi: XML Şeması (XSD) ve Schematron. Sonka'nın ürettiği e-belgeleri resmî kurallarla denetler.

Kullanım: python3 -I kurallar/denetle.py <efatura|earchive> dosya.xml [dosya.xml ...]
Gerekenler: python3, lxml, saxonche (pip install lxml saxonche). Ağa çıkmaz.
Kurallar: kurallar/gib (kaynak ve sürüm manifest.json'da), Schematron'u XSLT'ye çeviren SchXslt2 (kurallar/schxslt2, MIT).
Çıkış: her dosya için "TAMAM" ya da hatalar; hata varsa çıkış kodu 1.

GİB dosyaları değiştirilmez; yalnız bellekte üç hazırlık yapılır (GİB'in kendi aracı gibi davranmak için):
 1) sch:schema altındaki kurallar bir desene alınır, 2) xs öneki tanımlanır, 3) $type değişkeni verilir.
"""
import sys, os, json
from lxml import etree

KOK = os.path.dirname(os.path.abspath(__file__))
GIB = os.path.join(KOK, "gib")
SCH = "http://purl.oclc.org/dsdl/schematron"
SVRL = "http://purl.oclc.org/dsdl/svrl"
XSD = {
    "Invoice": "UBL-Invoice-2.1.xsd",
    "DespatchAdvice": "UBL-DespatchAdvice-2.1.xsd",
    "ApplicationResponse": "UBL-ApplicationResponse-2.1.xsd",
    "ReceiptAdvice": "UBL-ReceiptAdvice-2.1.xsd",
}
_xsd, _sch = {}, {}

def xsd_for(root):
    name = etree.QName(root).localname
    if name not in XSD: return None
    if name not in _xsd:
        _xsd[name] = etree.XMLSchema(etree.parse(os.path.join(GIB, "xsd", "ubl", "maindoc", XSD[name])))
    return _xsd[name]

def hazirla(path, tur):
    doc = etree.parse(path)
    root = doc.getroot()
    rules = root.findall(f"{{{SCH}}}rule")
    if rules:
        pat = etree.Element(f"{{{SCH}}}pattern", id="schema-level-rules")
        rules[0].addprevious(pat)
        for r in rules: pat.append(r)
    if not any(n.get("prefix") == "xs" for n in root.findall(f"{{{SCH}}}ns")):
        root.insert(0, etree.Element(f"{{{SCH}}}ns", prefix="xs", uri="http://www.w3.org/2001/XMLSchema"))
    for let in root.iter(f"{{{SCH}}}let", "{http://purl.oclc.org/dsdl/schematron}let", "let"):
        if let.get("name") == "type": let.set("value", f"'{tur}'")
    # "let" öneksiz de yazılmış (varsayılan ad alanı Schematron)
    return etree.tostring(doc, encoding="unicode")

def schematron(tur):
    if tur in _sch: return _sch[tur]
    from saxonche import PySaxonProcessor
    proc = PySaxonProcessor(license=False)
    x = proc.new_xslt30_processor()
    main = os.path.join(GIB, "schematron", "UBL-TR_Main_Schematron.xml")
    tr = x.compile_stylesheet(stylesheet_file=os.path.join(KOK, "schxslt2", "transpile.xsl"))
    tr.set_cwd(os.path.join(GIB, "schematron") + os.sep)
    # include'lar göreli yol: belge temel adresi kurallar/gib/schematron olmalı
    tmp = os.path.join(GIB, "schematron", f".hazir-{tur}.sch")
    with open(tmp, "w", encoding="utf-8") as f: f.write(hazirla(main, tur))
    try:
        xsl = tr.transform_to_string(source_file=tmp)
    finally:
        os.remove(tmp)
    exe = x.compile_stylesheet(stylesheet_text=xsl)
    _sch[tur] = (proc, exe)
    return _sch[tur]

def denetle(tur, path):
    hatalar = []
    doc = etree.parse(path)
    s = xsd_for(doc.getroot())
    if s is None: hatalar.append(f"şema yok: {etree.QName(doc.getroot()).localname}")
    elif not s.validate(doc):
        # Boş ExtensionContent: imzayı entegratör (EDM) buraya koyar; imzasız gönderilen belgede beklenen durum.
        hatalar += [f"XSD satır {e.line}: {e.message}" for e in s.error_log if not ("ExtensionContent" in e.message and "Missing child" in e.message)]
    proc, exe = schematron(tur)
    out = exe.transform_to_string(source_file=os.path.abspath(path))
    svrl = etree.fromstring(out.encode("utf-8"))
    for fa in svrl.iter(f"{{{SVRL}}}failed-assert", f"{{{SVRL}}}successful-report"):
        t = " ".join("".join(fa.itertext()).split())
        hatalar.append(f"Schematron {fa.get('location', '')}: {t}")
    return hatalar

if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("efatura", "earchive"):
        print(__doc__); sys.exit(2)
    tur, kotu = sys.argv[1], 0
    for p in sys.argv[2:]:
        h = denetle(tur, p)
        print(("TAMAM  " if not h else "HATA   ") + os.path.basename(p))
        for x in h: print("   - " + x)
        kotu += bool(h)
    sys.exit(1 if kotu else 0)
