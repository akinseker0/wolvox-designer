"""Wolvox ASRXDBGrid .agr düzen dosyası okuyucu/yazıcı.

Format (werp.exe ASRXDBGrid biriminden doğrulandı):
  - UTF-8 BOM + CRLF satır sonu
  - Her sütun bir bölüm: [ALAN_ADI]  (INI bölüm adı = grid alan adı)
      INDEX           görüntü sırası (0 tabanlı)
      COLOR           hücre arka plan rengi (clXxx sabiti ya da $00BBGGRR)
      VISIBLE         0/1
      WIDTH           piksel (gizliyken genelde -1)
      FONT_NAME, FONT_COLOR, FONT_SIZE, FONT_BOLD, FONT_ITALIC, FONT_UNDERLINE, FONT_STRIKEOUT
  - Sonda [SELFGRID] bölümü: FIXEDCOLS (dondurulan sütun sayısı), ROWSHEIGHT (satır yüksekliği)

Bu modül dosyayı Wolvox'un yazdığı biçime bire bir sadık kalarak yeniden üretir.
"""
from __future__ import annotations
import io, os, re, time, glob as _glob
from dataclasses import dataclass, field, asdict

# ---------------- yedekleme / geri alma ----------------
# .orig  = dosyaya ilk dokunuştan önceki bozulmamış hali (bir kez yazılır, hiç değişmez)
# .YYYYMMDD_HHMMSS.bak = her kaydetmeden hemen önceki hal (zaman damgalı, birikir)

def make_backups(path: str):
    """Kaydetmeden önce çağrılır: ilk orijinali (.orig) ve zaman damgalı yedeği oluşturur."""
    if not os.path.exists(path):
        return
    data = open(path, "rb").read()
    orig = path + ".orig"
    if not os.path.exists(orig):
        with open(orig, "wb") as f:
            f.write(data)
    stamp = time.strftime("%Y%m%d_%H%M%S")
    with open(f"{path}.{stamp}.bak", "wb") as f:
        f.write(data)


def list_backups(path: str):
    """Geri alınabilir yedekler: [(etiket, yol)] en yeniden eskiye; sonda .orig."""
    out = []
    for b in sorted(_glob.glob(f"{path}.*.bak"), reverse=True):
        m = re.search(r"\.(\d{8}_\d{6})\.bak$", b)
        if m:
            t = m.group(1)
            out.append((f"{t[:4]}-{t[4:6]}-{t[6:8]} {t[9:11]}:{t[11:13]}:{t[13:15]}", b))
    if os.path.exists(path + ".orig"):
        out.append(("İlk orijinal (hiç değişmedi)", path + ".orig"))
    return out


def restore_backup(backup_path: str, target_path: str):
    """Bir yedeği aktif .agr üzerine geri yazar (önce mevcut hali yine yedekler)."""
    if os.path.exists(target_path):
        make_backups(target_path)
    data = open(backup_path, "rb").read()
    tmp = target_path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, target_path)

BOM = "﻿"
NL = "\r\n"
SELF = "SELFGRID"

# Sütun bölümünde Wolvox'un yazdığı anahtar sırası (sadakat için korunur)
COL_KEYS = ["INDEX", "COLOR", "VISIBLE", "WIDTH",
            "FONT_NAME", "FONT_COLOR", "FONT_SIZE",
            "FONT_BOLD", "FONT_ITALIC", "FONT_UNDERLINE", "FONT_STRIKEOUT"]

COL_DEFAULTS = {
    "INDEX": "0", "COLOR": "clWindow", "VISIBLE": "1", "WIDTH": "80",
    "FONT_NAME": "Tahoma", "FONT_COLOR": "clWindowText", "FONT_SIZE": "8",
    "FONT_BOLD": "0", "FONT_ITALIC": "0", "FONT_UNDERLINE": "0", "FONT_STRIKEOUT": "0",
}


@dataclass
class Column:
    name: str
    values: dict = field(default_factory=dict)

    # --- kolay erişim özellikleri ---
    def _get(self, k, d=None):
        return self.values.get(k, COL_DEFAULTS.get(k, d))

    @property
    def index(self): return int(self._get("INDEX", 0))
    @index.setter
    def index(self, v): self.values["INDEX"] = str(int(v))

    @property
    def visible(self): return self._get("VISIBLE", "1") == "1"
    @visible.setter
    def visible(self, v): self.values["VISIBLE"] = "1" if v else "0"

    @property
    def width(self):
        try: return int(self._get("WIDTH", 80))
        except ValueError: return 80
    @width.setter
    def width(self, v): self.values["WIDTH"] = str(int(v))

    @property
    def color(self): return self._get("COLOR", "clWindow")
    @color.setter
    def color(self, v): self.values["COLOR"] = v

    @property
    def caption(self):  # başlık .agr'de yok; alan adı gösterilir (Wolvox başlığı DFM'de)
        return self.name


@dataclass
class GridLayout:
    columns: list = field(default_factory=list)           # Column, kaynaktaki sırada
    selfgrid: dict = field(default_factory=dict)          # FIXEDCOLS, ROWSHEIGHT ...
    source_path: str | None = None
    _extra_order: list = field(default_factory=list)      # beklenmeyen fazladan anahtarlar (korunur)

    # ---------- okuma ----------
    @classmethod
    def parse(cls, text: str, source_path=None) -> "GridLayout":
        if text.startswith(BOM):
            text = text[1:]
        cols, selfg, cur, cur_name = [], {}, None, None
        extra = []
        for raw in text.splitlines():
            line = raw.rstrip("\r")
            if not line.strip():
                continue
            m = re.match(r"^\[(.+)\]$", line.strip())
            if m:
                cur_name = m.group(1)
                if cur_name.upper() == SELF:
                    cur = selfg
                else:
                    c = Column(cur_name, {})
                    cols.append(c)
                    cur = c.values
                continue
            if "=" not in line or cur is None:
                continue
            k, _, v = line.partition("=")
            k = k.strip()
            cur[k] = v.strip()
            if cur_name and cur_name.upper() != SELF and k not in COL_KEYS and k not in extra:
                extra.append(k)
        return cls(columns=cols, selfgrid=selfg, source_path=source_path, _extra_order=extra)

    @classmethod
    def load(cls, path: str) -> "GridLayout":
        with open(path, "rb") as f:
            data = f.read()
        return cls.parse(data.decode("utf-8-sig"), source_path=path)

    # ---------- yazma ----------
    def dumps(self) -> str:
        # BOM'u save() 'utf-8-sig' ile ekler; burada metne gömmüyoruz (çift BOM olmasın).
        buf = io.StringIO()
        order = COL_KEYS + [k for k in self._extra_order if k not in COL_KEYS]
        for c in self.columns:
            buf.write(f"[{c.name}]{NL}")
            keys = order + [k for k in c.values if k not in order]
            for k in keys:
                if k in c.values:
                    buf.write(f"{k}={c.values[k]}{NL}")
            buf.write(NL)
        buf.write(f"[{SELF}]{NL}")
        sg_order = ["FIXEDCOLS", "ROWSHEIGHT"] + [k for k in self.selfgrid if k not in ("FIXEDCOLS", "ROWSHEIGHT")]
        for k in sg_order:
            if k in self.selfgrid:
                buf.write(f"{k}={self.selfgrid[k]}{NL}")
        buf.write(NL)
        return buf.getvalue()

    def save(self, path: str, backup: bool = True):
        if backup and os.path.exists(path):
            make_backups(path)
        tmp = path + ".tmp"
        with open(tmp, "wb") as f:
            f.write(self.dumps().encode("utf-8-sig"))
        os.replace(tmp, path)

    # ---------- yardımcılar ----------
    def by_name(self, name):
        up = name.upper()
        for c in self.columns:
            if c.name.upper() == up:
                return c
        return None

    def ordered(self):
        """Görüntü sırasına (INDEX) göre sütunlar."""
        return sorted(self.columns, key=lambda c: c.index)

    def set_order(self, field_names):
        """Verilen alan sırasına göre INDEX'leri yeniden numaralandır (listede olmayanlar sona)."""
        up = [n.upper() for n in field_names]
        def key(c):
            try: return up.index(c.name.upper())
            except ValueError: return len(up) + c.index
        for i, c in enumerate(sorted(self.columns, key=key)):
            c.index = i

    def reindex(self):
        """INDEX'leri 0..n-1 olacak şekilde sıkılaştır (mevcut sırayı koruyarak)."""
        for i, c in enumerate(self.ordered()):
            c.index = i

    @property
    def fixedcols(self):
        try: return int(self.selfgrid.get("FIXEDCOLS", 0))
        except ValueError: return 0
    @fixedcols.setter
    def fixedcols(self, v): self.selfgrid["FIXEDCOLS"] = str(int(v))

    @property
    def rowsheight(self):
        try: return int(self.selfgrid.get("ROWSHEIGHT", 17))
        except ValueError: return 17
    @rowsheight.setter
    def rowsheight(self, v): self.selfgrid["ROWSHEIGHT"] = str(int(v))


# ---------------- renk yardımcıları (Delphi TColor <-> RGB) ----------------
NAMED = {
    "clBlack": (0, 0, 0), "clWhite": (255, 255, 255), "clWindow": (255, 255, 255),
    "clWindowText": (0, 0, 0), "clRed": (255, 0, 0), "clYellow": (255, 255, 0),
    "clGreen": (0, 128, 0), "clBlue": (0, 0, 255), "clFuchsia": (255, 0, 255),
    "clAqua": (0, 255, 255), "clGray": (128, 128, 128), "clSilver": (192, 192, 192),
    "clMaroon": (128, 0, 0), "clLime": (0, 255, 0), "clNavy": (0, 0, 128),
}
NAMED_BY_RGB = {v: k for k, v in NAMED.items() if k not in ("clWindow", "clWindowText")}


def color_to_rgb(val: str):
    """clXxx ya da $00BBGGRR -> (r,g,b)."""
    val = (val or "").strip()
    if val in NAMED:
        return NAMED[val]
    m = re.match(r"^\$([0-9A-Fa-f]{8})$", val)
    if m:
        n = int(m.group(1), 16)
        b, g, r = (n >> 16) & 0xFF, (n >> 8) & 0xFF, n & 0xFF
        return (r, g, b)
    return (255, 255, 255)


def rgb_to_color(r, g, b, prefer_named=True) -> str:
    """(r,g,b) -> Wolvox COLOR değeri; mümkünse adlandırılmış sabit, değilse $00BBGGRR."""
    if prefer_named and (r, g, b) in NAMED_BY_RGB:
        return NAMED_BY_RGB[(r, g, b)]
    return "$%02X%02X%02X%02X" % (0, b, g, r)


def hex_to_color(hexstr: str) -> str:
    """#RRGGBB -> Wolvox COLOR değeri."""
    s = hexstr.lstrip("#")
    return rgb_to_color(int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))
