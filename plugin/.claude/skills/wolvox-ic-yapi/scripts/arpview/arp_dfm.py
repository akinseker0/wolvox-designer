# -*- coding: utf-8 -*-
"""
arp_dfm.py — AKINSOFT Wolvox .arp rapor dosyasi (Delphi TPF0 / binary DFM) parser.

.arp = bir veya birden fazla arka arkaya TPF0 stream'i. Her stream kok nesnesi
TQuickRep (veya TZReport); altinda bantlar (TQRBand), onlarin altinda alanlar
(TQRDBText / TQRLabel / TQRExpr / TQRSysData / TQRShape / TQRImage / barkod...).

Bu modul SADECE OKUR (dosyayi degistirmez). GUI (arp_viewer.py) bunu kullanir.

API:
    reports = parse_arp("yol/irsaliye.arp")   # -> list[DfmObj]  (her rapor bir kok)
    DfmObj: .cls (sinif), .name, .props (dict), .children (list[DfmObj])
    yardimcilar: obj.geti('Left'), obj.get_font(), obj.walk(), flatten_pos(...)
"""
import struct

# Delphi TValueType (binary DFM)
VT_NULL=0; VT_LIST=1; VT_INT8=2; VT_INT16=3; VT_INT32=4; VT_EXTENDED=5
VT_STRING=6; VT_IDENT=7; VT_FALSE=8; VT_TRUE=9; VT_BINARY=10; VT_SET=11
VT_LSTRING=12; VT_NIL=13; VT_COLLECTION=14; VT_SINGLE=15; VT_CURRENCY=16
VT_DATE=17; VT_WSTRING=18; VT_INT64=19; VT_UTF8=20; VT_DOUBLE=21


class _Reader:
    def __init__(self, b, enc="cp1254"):
        self.b = b; self.i = 0; self.enc = enc
    def eof(self): return self.i >= len(self.b)
    def peek(self): return self.b[self.i]
    def u8(self):
        v = self.b[self.i]; self.i += 1; return v
    def i8(self):
        v = struct.unpack_from("<b", self.b, self.i)[0]; self.i += 1; return v
    def i16(self):
        v = struct.unpack_from("<h", self.b, self.i)[0]; self.i += 2; return v
    def i32(self):
        v = struct.unpack_from("<i", self.b, self.i)[0]; self.i += 4; return v
    def i64(self):
        v = struct.unpack_from("<q", self.b, self.i)[0]; self.i += 8; return v
    def f64(self):
        v = struct.unpack_from("<d", self.b, self.i)[0]; self.i += 8; return v
    def f32(self):
        v = struct.unpack_from("<f", self.b, self.i)[0]; self.i += 4; return v
    def sstr(self):
        n = self.u8(); v = self.b[self.i:self.i+n]; self.i += n
        return v.decode(self.enc, "replace")
    def lstr(self):
        n = self.i32(); v = self.b[self.i:self.i+n]; self.i += n
        return v.decode(self.enc, "replace")
    def wstr(self):
        n = self.i32(); v = self.b[self.i:self.i+n*2]; self.i += n*2
        return v.decode("utf-16-le", "replace")
    def utf8(self):
        n = self.i32(); v = self.b[self.i:self.i+n]; self.i += n
        return v.decode("utf-8", "replace")

    def value(self):
        t = self.u8()
        if t == VT_NULL:   return None
        if t == VT_LIST:
            out = []
            while self.peek() != 0: out.append(self.value())
            self.u8(); return out
        if t == VT_INT8:   return self.i8()
        if t == VT_INT16:  return self.i16()
        if t == VT_INT32:  return self.i32()
        if t == VT_EXTENDED:
            raw = self.b[self.i:self.i+10]; self.i += 10
            return Extended(_ext80_to_float(raw), raw)
        if t == VT_STRING: return DStr(self.sstr(), VT_STRING)
        if t == VT_IDENT:  return Ident(self.sstr())
        if t == VT_FALSE:  return False
        if t == VT_TRUE:   return True
        if t == VT_BINARY:
            n = self.i32(); v = self.b[self.i:self.i+n]; self.i += n
            return Binary(v)
        if t == VT_SET:
            out = []
            while True:
                s = self.sstr()
                if s == "": break
                out.append(s)
            return DSet(out)
        if t == VT_LSTRING: return DStr(self.lstr(), VT_LSTRING)
        if t == VT_NIL:     return None
        if t == VT_COLLECTION:
            items = []
            while self.peek() != 0:
                if self.peek() in (VT_INT8, VT_INT16, VT_INT32):
                    self.value()  # opsiyonel oge indeksi
                it = {}
                while self.peek() != 0:
                    pn = self.sstr(); it[pn] = self.value()
                self.u8()
                items.append(it)
            self.u8(); return items
        if t == VT_SINGLE:  return self.f32()
        if t == VT_CURRENCY:
            return struct.unpack_from("<q", self.b, self.i)[0] / 10000.0  # (i += 8 asagida)
        if t == VT_DATE:    return self.f64()
        if t == VT_WSTRING: return DStr(self.wstr(), VT_WSTRING)
        if t == VT_INT64:   return self.i64()
        if t == VT_UTF8:    return DStr(self.utf8(), VT_UTF8)
        if t == VT_DOUBLE:  return self.f64()
        raise ValueError("bilinmeyen TValueType %d @ %d" % (t, self.i-1))


class Ident(str):
    """Delphi identifier degeri (ornegin clWindowText, taLeftJustify)."""
    pass

class Binary(bytes):
    """Ikili (resim vb.) degeri."""
    pass

class DStr(str):
    """String deger + ORIJINAL TValueType'i (vt) hatirlar. Yazici degismemis
    string'i ayni VT ile (bayt-birebir) geri yazar; degistirilen (plain str)
    deger guvenli kuralla (ASCII->vaString, non-ASCII->vaWString) yazilir.
    KRITIK: eski Delphi TReader vaUTF8String(20) tanimaz -> UTF8 asla uretilmez."""
    def __new__(cls, s, vt=None):
        o = super().__new__(cls, s)
        o.vt = vt
        return o

class Extended(float):
    """80-bit Delphi Extended deger + ham 10 bayti. Yazici hami aynen geri yazar
    (Python double'a cevrilince kaybolan dusuk mantis bitleri korunur)."""
    def __new__(cls, value, raw=None):
        o = super().__new__(cls, value)
        o.raw = bytes(raw) if raw is not None else None
        return o

class DSet(tuple):
    """Delphi set degeri; OKUMA SIRASINI (enum ordinal) korur. Python set hash
    sirasi bayt-birebir round-trip'i bozar; bu yuzden tuple olarak saklanir."""
    pass


def _ext80_to_float(raw):
    """80-bit (10 bayt) Intel extended -> Python float."""
    try:
        if len(raw) != 10: return 0.0
        mant = int.from_bytes(raw[0:8], "little")
        se = int.from_bytes(raw[8:10], "little")
        sign = -1.0 if (se & 0x8000) else 1.0
        exp = se & 0x7fff
        if exp == 0 and mant == 0: return 0.0
        if exp == 0x7fff: return float("inf") * sign
        return sign * mant * 2.0 ** (exp - 16383 - 63)
    except Exception:
        return 0.0


class DfmObj:
    __slots__ = ("cls", "name", "props", "children")
    def __init__(self, cls, name):
        self.cls = cls; self.name = name; self.props = {}; self.children = []

    def get(self, key, default=None):
        return self.props.get(key, default)

    def geti(self, key, default=0):
        """Sayisal ozellik (Left/Top/Width/Height)."""
        v = self.props.get(key, default)
        try: return int(round(float(v)))
        except Exception: return default

    def gets(self, key, default=""):
        v = self.props.get(key, default)
        if v is None: return default
        return str(v)

    def get_font(self):
        """(name, size_px, bold, italic, underline, color_rgb) dondurur; eksikler None."""
        name = self.props.get("Font.Name")
        h = self.props.get("Font.Height")
        sz = self.props.get("Font.Size")
        if h is not None:
            size_px = abs(int(h))
        elif sz is not None:
            size_px = int(round(abs(int(sz)) * 96 / 72))
        else:
            size_px = None
        style = self.props.get("Font.Style") or set()
        bold = "fsBold" in style
        italic = "fsItalic" in style
        underline = "fsUnderline" in style
        color = tcolor_to_rgb(self.props.get("Font.Color"))
        return (str(name) if name else None, size_px, bold, italic, underline, color)

    def walk(self):
        """Kendisi + tum alt nesneler (derinlik-oncelikli)."""
        yield self
        for c in self.children:
            yield from c.walk()

    def __repr__(self):
        return "<%s '%s' L=%d T=%d W=%d H=%d #%d>" % (
            self.cls, self.name, self.geti("Left"), self.geti("Top"),
            self.geti("Width"), self.geti("Height"), len(self.children))


# ---- TColor cozumu ----
_COLOR_IDENTS = {
    "clBlack": (0,0,0), "clWhite": (255,255,255), "clRed": (255,0,0),
    "clLime": (0,255,0), "clBlue": (0,0,255), "clYellow": (255,255,0),
    "clAqua": (0,255,255), "clFuchsia": (255,0,255), "clGray": (128,128,128),
    "clSilver": (192,192,192), "clMaroon": (128,0,0), "clGreen": (0,128,0),
    "clNavy": (0,0,128), "clOlive": (128,128,0), "clPurple": (128,0,128),
    "clTeal": (0,128,128), "clWindowText": (0,0,0), "clWindow": (255,255,255),
    "clBtnFace": (240,240,240), "clNone": None, "clDefault": None,
    "clBlack ": (0,0,0),
}

def tcolor_to_rgb(v):
    """Delphi TColor (int BGR veya clXxx ident) -> (r,g,b) veya None."""
    if v is None: return None
    if isinstance(v, (Ident, str)) and not isinstance(v, bool):
        s = str(v)
        if s in _COLOR_IDENTS: return _COLOR_IDENTS[s]
        try: v = int(s)
        except Exception: return None
    try:
        n = int(v)
    except Exception:
        return None
    if n < 0:  # sistem rengi (clSystemColor); kabaca siyah/beyaz
        return None
    b = (n >> 16) & 0xff; g = (n >> 8) & 0xff; r = n & 0xff
    return (r, g, b)


# ---- Ana parse ----
def _read_prefix(r):
    b = r.peek()
    if (b & 0xf0) == 0xf0:
        flags = r.u8()
        if flags & 0x02:  # ffChildPos -> bir tamsayi deger
            r.value()
        return flags
    return 0

def _read_object(r):
    _read_prefix(r)
    cls = r.sstr(); name = r.sstr()
    obj = DfmObj(cls, name)
    while r.peek() != 0:
        pn = r.sstr()
        obj.props[pn] = r.value()
    r.u8()  # ozellik sonu
    while r.peek() != 0:
        obj.children.append(_read_object(r))
    r.u8()  # cocuk sonu
    return obj

class ReportList(list):
    """parse sonucu rapor kokleri + son kokten SONRA kalan ham kuyruk baytlari
    (.trailing). Wolvox .arp'si kok TPF0 stream'inden sonra 1 artik 00 tasir;
    bayt-birebir geri yazim icin korunur. isinstance(x, list) hala True."""
    trailing = b""


def parse_bytes(b):
    """.arp iceriginden rapor koklerinin listesini dondurur (ReportList)."""
    reports = ReportList()
    r = _Reader(b)
    last_end = 0
    while True:
        # bir sonraki TPF0 imzasina hizala
        while r.i + 4 <= len(b) and b[r.i:r.i+4] != b"TPF0":
            r.i += 1
        if r.i + 4 > len(b): break
        r.i += 4
        try:
            reports.append(_read_object(r))
            last_end = r.i
        except Exception:
            break
    reports.trailing = bytes(b[last_end:]) if reports else b""
    return reports

def parse_arp(path):
    with open(path, "rb") as f:
        return parse_bytes(f.read())


def flatten_pos(obj, ancestors):
    """ancestors = kok->ebeveyn zinciri (obj haric). Mutlak (left, top) dondurur."""
    left = obj.geti("Left"); top = obj.geti("Top")
    for a in ancestors:
        left += a.geti("Left"); top += a.geti("Top")
    return left, top


def report_page(obj):
    """Kok TQuickRep'ten sayfa (genislik_px, yukseklik_px, yatay_mi) tahmini."""
    w = obj.geti("Width", 794); h = obj.geti("Height", 1056)
    orient = obj.gets("Page.Orientation", "poPortrait")
    landscape = "Landscape" in str(orient)
    return w, h, landscape


if __name__ == "__main__":
    import sys
    reps = parse_arp(sys.argv[1])
    print("Rapor sayisi:", len(reps))
    for ri, rep in enumerate(reps):
        print("=== Rapor %d: %s '%s' ===" % (ri+1, rep.cls, rep.name))
        for o in rep.walk():
            print("  ", repr(o),
                  "DF=" + o.gets("DataField") if o.get("DataField") else
                  ("CAP=" + o.gets("Caption") if o.get("Caption") else
                   ("EXP=" + o.gets("Expression") if o.get("Expression") else "")))
