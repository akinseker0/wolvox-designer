# -*- coding: utf-8 -*-
"""
arp_rw.py — AKINSOFT Wolvox .arp (Delphi TPF0 / binary DFM) OKU+YAZ.

arp_dfm.py yalnizca okur. Bu modul ayni DfmObj modelini YAZAR (serialize) da eder,
boylece sifirdan rapor agaci kurup .arp uretebiliriz. Yazici, okuyucunun value()
mantigini birebir tersine cevirir; dogrulama round-trip ile yapilir
(oku -> yaz -> tekrar oku -> agaclar esit mi).

Kullanim:
    from arp_rw import parse_arp, DfmObj, Ident, Binary, write_arp, serialize
    reps = parse_arp("teklif.arp")
    write_arp("yeni.arp", reps)          # tek veya cok kokucu
"""
import struct, math

# reader'i aynen kullan (DfmObj / Ident / Binary / parse_arp / parse_bytes)
from arp_dfm import (DfmObj, Ident, Binary, DStr, Extended, DSet, parse_arp, parse_bytes,
                     VT_NULL, VT_LIST, VT_INT8, VT_INT16, VT_INT32, VT_EXTENDED,
                     VT_STRING, VT_IDENT, VT_FALSE, VT_TRUE, VT_BINARY, VT_SET,
                     VT_LSTRING, VT_NIL, VT_COLLECTION, VT_SINGLE, VT_CURRENCY,
                     VT_DATE, VT_WSTRING, VT_INT64, VT_UTF8, VT_DOUBLE)

ENC = "cp1254"


def _shortstr(out, s):
    b = s.encode(ENC, "replace")
    if len(b) > 255:
        b = b[:255]
    out.append(len(b))
    out += b


def _f2ext(x):
    """Python float -> 80-bit (10 bayt) Intel extended (VT_EXTENDED)."""
    if x == 0.0:
        return b"\x00" * 10
    sign = 0x8000 if math.copysign(1.0, x) < 0 else 0
    x = abs(x)
    if math.isinf(x):
        return (0x8000000000000000).to_bytes(8, "little") + (0x7fff | sign).to_bytes(2, "little")
    m, e = math.frexp(x)              # x = m * 2**e , 0.5 <= m < 1
    mant = int(round(m * 2.0 * (1 << 63)))   # explicit-leading-1, 64-bit
    exp = e - 1 + 16383
    if mant >> 64:                   # yuvarlama tasmasi
        mant >>= 1; exp += 1
    se = (exp & 0x7fff) | sign
    return mant.to_bytes(8, "little") + se.to_bytes(2, "little")


def _emit_wstring(out, v):
    wb = v.encode("utf-16-le")
    out.append(VT_WSTRING); out += struct.pack("<i", len(wb) // 2); out += wb


def _write_value(out, v):
    # bool ONCE (int alt sinifi)
    if isinstance(v, bool):
        out.append(VT_TRUE if v else VT_FALSE); return
    if v is None:
        out.append(VT_NIL); return
    if isinstance(v, Ident):
        out.append(VT_IDENT); _shortstr(out, str(v)); return
    # Extended: ham 10 bayti aynen yaz (double'a cevrilince kaybolmasin)
    if isinstance(v, Extended) and getattr(v, "raw", None) and len(v.raw) == 10:
        out.append(VT_EXTENDED); out += bytes(v.raw); return
    if isinstance(v, Binary):
        out.append(VT_BINARY); out += struct.pack("<i", len(v)); out += bytes(v); return
    # SET: DSet okuma sirasini korur (bayt-birebir); plain set siralanir (deterministik).
    # DSet tuple alt sinifi oldugundan list/tuple dalindan ONCE gelmeli.
    if isinstance(v, (set, DSet)):
        out.append(VT_SET)
        members = list(v) if isinstance(v, DSet) else sorted(v)
        for s in members:
            b = str(s).encode(ENC, "replace")
            out.append(len(b)); out += b
        out.append(0)                # bos string = set sonu
        return
    if isinstance(v, (list, tuple)):
        if len(v) > 0 and all(isinstance(x, dict) for x in v):
            out.append(VT_COLLECTION)
            for it in v:
                for k, val in it.items():
                    _shortstr(out, k); _write_value(out, val)
                out.append(0)        # oge sonu
            out.append(0)            # koleksiyon sonu
        else:
            out.append(VT_LIST)
            for x in v:
                _write_value(out, x)
            out.append(0)            # liste sonu
        return
    if isinstance(v, int):
        if -128 <= v <= 127:
            out.append(VT_INT8); out += struct.pack("<b", v)
        elif -32768 <= v <= 32767:
            out.append(VT_INT16); out += struct.pack("<h", v)
        elif -(2**31) <= v <= 2**31 - 1:
            out.append(VT_INT32); out += struct.pack("<i", v)
        else:
            out.append(VT_INT64); out += struct.pack("<q", v)
        return
    if isinstance(v, float):
        out.append(VT_EXTENDED); out += _f2ext(v); return
    if isinstance(v, str):
        vt = getattr(v, "vt", None)   # DStr ise orijinal TValueType
        # DEGISMEMIS deger: orijinal VT ile bayt-birebir geri yaz
        if vt == VT_STRING:
            b = v.encode(ENC, "replace")
            if len(b) > 255: b = b[:255]
            out.append(VT_STRING); out.append(len(b)); out += b; return
        if vt == VT_LSTRING:
            b = v.encode(ENC, "replace")
            out.append(VT_LSTRING); out += struct.pack("<i", len(b)); out += b; return
        if vt == VT_WSTRING:
            _emit_wstring(out, v); return
        if vt == VT_UTF8:
            bb = v.encode("utf-8")
            out.append(VT_UTF8); out += struct.pack("<i", len(bb)); out += bb; return
        # DEGISTIRILEN / YENI (plain str veya vt'siz): GUVENLI kural.
        # ASCII -> vaString/vaLString; non-ASCII -> vaWString(18).
        # KRITIK: eski Delphi TReader vaUTF8String(20) tanimaz -> UTF8 asla uretme.
        if v.isascii():
            b = v.encode("ascii")
            if len(b) <= 255:
                out.append(VT_STRING); out.append(len(b)); out += b
            else:
                out.append(VT_LSTRING); out += struct.pack("<i", len(b)); out += b
        else:
            _emit_wstring(out, v)
        return
    raise TypeError("yazilamayan deger tipi: %r" % type(v))


def _enc_ok(s):
    try:
        s.encode(ENC, "strict"); return True
    except Exception:
        return False


def _write_object(out, obj):
    # prefix yazmiyoruz (flags=0; Delphi flags==0'da prefix bayti yazmaz)
    _shortstr(out, obj.cls)
    _shortstr(out, obj.name)
    for k, val in obj.props.items():
        _shortstr(out, k)
        _write_value(out, val)
    out.append(0)                    # ozellik sonu
    for c in obj.children:
        _write_object(out, c)
    out.append(0)                    # cocuk sonu


def serialize(reports):
    """DfmObj kok(ler)i -> .arp bayt dizisi. parse_bytes'tan gelen ReportList ise
    .trailing (kok sonrasi artik baytlar) aynen eklenir (bayt-birebir round-trip)."""
    if isinstance(reports, DfmObj):
        reports = [reports]
    out = bytearray()
    for root in reports:
        out += b"TPF0"
        _write_object(out, root)
    out += getattr(reports, "trailing", b"")
    return bytes(out)


def write_arp(path, reports):
    with open(path, "wb") as f:
        f.write(serialize(reports))


# ---------- yardimci: sifirdan nesne kurma ----------
def make(cls, name, **props):
    o = DfmObj(cls, name)
    for k, v in props.items():
        o.props[k.replace("__", ".")] = v   # Font__Name -> Font.Name
    return o
