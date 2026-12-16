# -*- coding: utf-8 -*-
"""leventteklif renkli tasarımının FATURA / IRSALIYE / SIPARIS versiyonlarını üretir.
Her birine EKLENENLER:
  - Kalem (detay) satırına İSKONTO ORANI (ISK_ORAN_1) + İSKONTOLU FİYAT (KPB_IND_FIYAT) kolonu
  - Özet (summary) bandına TOPLAM İSKONTO TUTARI (TOPLAM_ISK_KPB)
  - Alt kısım SABİTLENİR: rbSummary -> rbPageFooter, AlignToBottom=False (ASLA True!),
    KeepOnOnePage=False; boş FooterLV kaldırılır (tek pagefooter = kanıtlanmış desen).

ALAN DOĞRULAMASI (arp_fields.json + shipped fatura/irsaliye/siparis.arp):
  ISK_ORAN_1, KPB_IND_FIYAT  -> FATURAHR/IRSALIYEHR/SIPARISHR tablolarında BİREBİR var
  TOPLAM_ISK_KPB             -> FATURA/IRSALIYE/SIPARIS master tablolarında BİREBİR var
  Shipped belge raporlarının 4 ailesi YAPISAL AYNI (Hint tabanlı DATASET, gömülü SQL yok,
  werp runtime'da tüm tabloyu bağlar) -> teklif'te CANLI-OK olan KPB_IND_FIYAT deseni güvenli.

Taban:
  fatura   = Desktop/leventfatura.arp    (zaten renkli+tek satır detay, Wolvox'ta açılan port)
  irsaliye = Desktop/leventirsaliye.arp
  siparis  = Desktop/leventfatura.arp    (FATURA->SIPARIS bayt-sadık swap; Desktop'ta siparis port'u yok)
Kullanım: python build_belge_iskonto.py [fatura|irsaliye|siparis|all]
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
AP = str(__import__("pathlib").Path(__file__).resolve().parent.parent)
sys.path.insert(0, AP)
from arp_dfm import DfmObj, DStr, Ident
from arp_rw import serialize, parse_bytes

DESK = r"C:\Users\Akın\Desktop"
OUT = r"C:\Users\Akın\Downloads"
F = 2.6458333333333335  # px -> 0.1mm

CFG = {
 "fatura":   dict(base=DESK + r"\leventfatura.arp",   M="FATURA",   swap=None,       out=OUT + r"\leventfatura_renkli.arp"),
 "irsaliye": dict(base=DESK + r"\leventirsaliye.arp", M="IRSALIYE", swap=None,       out=OUT + r"\leventirsaliye_renkli.arp"),
 "siparis":  dict(base=DESK + r"\leventfatura.arp",   M="SIPARIS",  swap="FATURA",   out=OUT + r"\leventsiparis_renkli.arp"),
}
CAP_SWAP = {  # siparis için başlık/etiket (FATURA tabanından)
 "FATURA": "SİPARİŞ", "Fatura No :": "Sipariş No :",
}


def clone(v):
    if isinstance(v, DfmObj):
        o = DfmObj(v.cls, v.name)
        o.props = {k: clone(x) for k, x in v.props.items()}
        o.children = [clone(c) for c in v.children]
        return o
    if isinstance(v, list):
        return [clone(x) for x in v]
    return v  # DStr/Ident/Binary/DSet/Extended/int/float/bool/None: değişmez, paylaş


def dstr(old, val):
    """orijinal DStr .vt tipini koru; yeni değer non-ASCII ise WString(18), değilse String(6)."""
    vt = getattr(old, "vt", None) if isinstance(old, DStr) else None
    if vt is None:
        vt = 18 if not val.isascii() else 6
    return DStr(val, vt)


def set_geom(o, L=None, T=None, W=None, H=None):
    if L is not None: o.props["Left"] = L
    if T is not None: o.props["Top"] = T
    if W is not None: o.props["Width"] = W
    if H is not None: o.props["Height"] = H
    l = o.props.get("Left", 0); t = o.props.get("Top", 0)
    w = o.props.get("Width", 0); h = o.props.get("Height", 0)
    o.props["Size.Values"] = [h * F, l * F, t * F, w * F]


def swap_text(s, M):
    D = M + "HR"
    s = s.replace("FATURAHR", D)
    s = s.replace("FATURA_NO", M + "_NO")
    s = s.replace("FATURA", M)
    return s


def build(kind):
    c = CFG[kind]; M = c["M"]
    with open(c["base"], "rb") as f:
        raw = f.read()
    reps = parse_bytes(raw)
    assert serialize(reps) == raw, "taban round-trip bozuk!"
    rep = reps[0]

    # --- siparis: FATURA -> SIPARIS bayt-sadık veri-kaynağı + başlık swap ---
    if c["swap"]:
        for o in rep.walk():
            if o.cls == "TQRDBText":
                for key in ("DataField", "Hint"):
                    v = o.props.get(key)
                    if isinstance(v, DStr):
                        o.props[key] = dstr(v, swap_text(str(v), M))
            elif o.cls == "TQRLabel":
                cap = o.props.get("Caption")
                if isinstance(cap, DStr) and str(cap) in CAP_SWAP:
                    o.props["Caption"] = dstr(cap, CAP_SWAP[str(cap)])

    HR = M + "HR"
    # bantları bul
    bands = {str(b.props.get("BandType")): b for b in rep.children if b.props.get("BandType")}
    detail = bands["rbDetail"]; summ = bands["rbSummary"]
    pageh = bands["rbPageHeader"]; colh = bands.get("rbColumnHeader")

    used_names = {o.name for o in rep.walk() if o.name}
    def newname(base):
        i = 0; n = base
        while n in used_names:
            i += 1; n = "%s%d" % (base, i)
        used_names.add(n); return n

    def dbtext_by_field(band, field):
        for o in band.children:
            if o.cls == "TQRDBText" and str(o.props.get("DataField")) == "%s.%s" % (HR, field):
                return o
        return None

    # ---------- DETAY: yeniden konumla + 2 yeni kolon ----------
    stok_adi = dbtext_by_field(detail, "STOK_ADI")
    stok_kod = dbtext_by_field(detail, "STOKKODU")
    miktar = dbtext_by_field(detail, "MIKTARI_2")
    birim = dbtext_by_field(detail, "BIRIMI_2")
    fiyat = dbtext_by_field(detail, "KPB_FIYATI")
    for o, (L, W) in [(stok_adi, (60, 235)), (stok_kod, (60, 235))]:
        if o: set_geom(o, L=L, W=W)
    if miktar: set_geom(miktar, L=300, W=52)
    if birim:  set_geom(birim, L=356, W=40)
    if fiyat:  set_geom(fiyat, L=400, W=70)

    def clone_detail_dbtext(src_field, new_field, L, W, name):
        src = dbtext_by_field(detail, src_field)
        o = clone(src)
        o.name = name
        o.props["DataField"] = dstr(src.props.get("DataField"), "%s.%s" % (HR, new_field))
        hint = src.props.get("Hint")
        o.props["Hint"] = dstr(hint, str(hint).replace("DATAFIELD=%s" % src_field, "DATAFIELD=%s" % new_field))
        set_geom(o, L=L, T=o.props.get("Top", 3), W=W, H=o.props.get("Height", 16))
        detail.children.append(o)
        return o

    clone_detail_dbtext("KPB_FIYATI", "ISK_ORAN_1",   474, 48, newname("QRIskOran"))
    clone_detail_dbtext("KPB_FIYATI", "KPB_IND_FIYAT", 526, 96, newname("QRIskFiyat"))

    # ---------- KOLON BAŞLIKLARI (pageheader T~309 + rbColumnHeader T~1) ----------
    def label_by_cap(band, cap):
        for o in band.children:
            if o.cls == "TQRLabel" and str(o.props.get("Caption")) == cap:
                return o
        return None

    for band in [b for b in (pageh, colh) if b is not None]:
        urun = label_by_cap(band, "Ürün")
        mikb = label_by_cap(band, "Miktar / Birim")
        bfiy = label_by_cap(band, "Birim Fiyat")
        if urun: set_geom(urun, L=60, W=235)
        if mikb: set_geom(mikb, L=300, W=95)
        if bfiy: set_geom(bfiy, L=400, W=70)
        # yeni 2 başlık: 'Birim Fiyat' label'ını klonla (Tahoma 8 bold, right)
        src = bfiy
        for cap, L, W in [("İsk.%", 474, 48), ("İsk.li Fiyat", 526, 96)]:
            o = clone(src); o.name = newname("QRLblIsk")
            o.props["Caption"] = dstr(src.props.get("Caption"), cap)
            set_geom(o, L=L, T=src.props.get("Top", 1), W=W, H=src.props.get("Height", 15))
            band.children.append(o)

    # ---------- SUMMARY: KDV+Genel aşağı kaydır, Toplam İskonto ekle ----------
    def summ_label(cap):
        return label_by_cap(summ, cap)
    def summ_dbtext(field):
        for o in summ.children:
            if o.cls == "TQRDBText" and str(o.props.get("DataField")) == "%s.%s" % (M, field):
                return o
        return None

    kdv_l = summ_label("K.D.V."); kdv_d = summ_dbtext("TOPLAM_KDV_KPB")
    gen_l = summ_label("Genel Toplam"); gen_d = summ_dbtext("TOPLAM_GENEL_KPB")
    if kdv_l: set_geom(kdv_l, T=52)
    if kdv_d: set_geom(kdv_d, T=52)
    if gen_l: set_geom(gen_l, T=74)
    if gen_d: set_geom(gen_d, T=74)

    ara_l = summ_label("Ara Toplam"); ara_d = summ_dbtext("TOPLAM_ARA_KPB")
    # yeni İskonto satırı T=30 (Ara=8 ile KDV=52 arası)
    nl = clone(ara_l); nl.name = newname("QRLblIskTop")
    nl.props["Caption"] = dstr(ara_l.props.get("Caption"), "Toplam İskonto")
    set_geom(nl, T=30)
    summ.children.append(nl)
    nd = clone(ara_d); nd.name = newname("QRTotIsk")
    nd.props["DataField"] = dstr(ara_d.props.get("DataField"), "%s.TOPLAM_ISK_KPB" % M)
    hint = ara_d.props.get("Hint")
    nd.props["Hint"] = dstr(hint, str(hint).replace("DATAFIELD=TOPLAM_ARA_KPB", "DATAFIELD=TOPLAM_ISK_KPB"))
    set_geom(nd, T=30)
    summ.children.append(nd)

    # ---------- ALT KISIM SABİTLE ----------
    opts = str(rep.props.get("Options") or "")
    assert "LastPageFooter" in opts, "Options'ta LastPageFooter yok!"
    summ.props["BandType"] = Ident("rbPageFooter")
    summ.props["AlignToBottom"] = False
    summ.props["KeepOnOnePage"] = False
    for fb in [b for b in rep.children if str(b.props.get("BandType")) == "rbPageFooter" and b is not summ and len(b.children) == 0]:
        rep.children.remove(fb)

    # ---------- YAZ + DOĞRULA ----------
    out = serialize(reps)
    with open(c["out"], "wb") as f:
        f.write(out)
    reps2 = parse_bytes(out)
    identik = serialize(reps2) == out
    r2 = reps2[0]
    bts = [(b.name, str(b.props.get("BandType"))) for b in r2.children if b.props.get("BandType")]
    # kontrol: iskonto alanları var mı
    allfields = [str(o.props.get("DataField")) for o in r2.walk() if o.cls == "TQRDBText"]
    chk = {x: ("%sHR.ISK_ORAN_1" % M if x == "isk" else "%sHR.KPB_IND_FIYAT" % M if x == "isf" else "%s.TOPLAM_ISK_KPB" % M)
           for x in ("isk", "isf", "tot")}
    print("=== %s -> %s ===" % (kind, c["out"]))
    print("  boyut=%d (%+d) | round-trip identik=%s | kuyruk00=%s" % (len(out), len(out)-len(raw), identik, out[-1] == 0))
    print("  bantlar:", bts)
    print("  ISK_ORAN_1 bağlı:", chk["isk"] in allfields,
          "| KPB_IND_FIYAT bağlı:", chk["isf"] in allfields,
          "| TOPLAM_ISK_KPB bağlı:", chk["tot"] in allfields)
    if not identik or out[-1] != 0:
        sys.exit("DOĞRULAMA BAŞARISIZ — %s" % kind)


if __name__ == "__main__":
    arg = (sys.argv[1] if len(sys.argv) > 1 else "all").lower()
    for k in (["fatura", "irsaliye", "siparis"] if arg == "all" else [arg]):
        build(k)
