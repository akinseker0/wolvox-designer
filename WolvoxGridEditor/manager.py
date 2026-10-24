"""Wolvox kurulumunu, kullanıcıları ve grid .agr dosyalarını yöneten katman.

Katalog (katalog.json, werp.exe'den çıkarıldı) ile kullanıcının .agr dosyasını birleştirir:
böylece grid'in TÜM alanları (başlıklarıyla) görünür, henüz düzene eklenmemiş olanlar dahil.
"""
from __future__ import annotations
import json, os, sys, glob
from dataclasses import dataclass
from agr import GridLayout, Column, COL_DEFAULTS, make_backups

DEFAULT_ROOTS = [r"C:\AKINSOFT\Wolvox9", r"D:\AKINSOFT\Wolvox9"]


def _here(name):
    base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, name)


def user_data_dir():
    """Yenilenen katalogların yazıldığı, kullanıcıya ait klasör."""
    base = os.environ.get("APPDATA") or os.path.expanduser("~")
    d = os.path.join(base, "WolvoxDesigner")
    os.makedirs(d, exist_ok=True)
    return d


def _data_file(name):
    """Önce kullanıcı veri klasörü (yenilenmiş), yoksa pakete gömülü dosya."""
    u = os.path.join(user_data_dir(), name)
    if os.path.exists(u):
        return u
    return _here(name)


def load_catalog():
    with open(_data_file("katalog.json"), encoding="utf-8") as f:
        return json.load(f)


def load_layout():
    p = _data_file("formlayout.json")
    if os.path.exists(p):
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    return {}


def load_meta():
    p = _data_file("catalog_meta.json")
    if os.path.exists(p):
        try:
            with open(p, encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


@dataclass
class MergedColumn:
    field: str
    caption: str
    in_layout: bool          # .agr dosyasında var mı
    index: int
    visible: bool
    width: int
    color: str
    col: Column              # altındaki agr.Column (düzene ekliyse)


class Project:
    def __init__(self, erp_root: str):
        self.erp = erp_root                              # ...\Wolvox9\Erp
        self.ini = os.path.join(erp_root, "Settings", "Ini")
        self.catalog = load_catalog()
        self.layout = load_layout()
        self.meta = load_meta()

    # ---------- güncelleme kontrolü ----------
    def catalog_status(self):
        """Katalog, kurulu Wolvox ile güncel mi?
        Döner: (durum, kurulu_surum, katalog_surum)  durum: 'guncel'|'eski'|'bilinmiyor'."""
        import catalog_build
        exe = os.path.join(self.erp, "werp.exe")
        if not os.path.exists(exe):
            return ("bilinmiyor", None, self.meta.get("version"))
        cur = catalog_build.exe_signature(exe)
        catsize = self.meta.get("size")
        catver = self.meta.get("version")
        if not self.meta:
            return ("bilinmiyor", cur.get("version"), None)
        # sürüm ya da dosya boyutu farklıysa katalog eski demektir
        same = (cur.get("version") == catver and cur.get("size") == catsize)
        return ("guncel" if same else "eski", cur.get("version"), catver)

    def refresh_catalog(self):
        """Kurulu werp.exe'den kataloğu + yerleşimi yeniden üret, kullanıcı klasörüne yaz, yükle."""
        import catalog_build
        # build() hem <...>\Erp hem <...>\Wolvox9 kökünü kabul eder (içeride werp.exe arar)
        meta = catalog_build.build(self.erp, user_data_dir())
        self.catalog = load_catalog()
        self.layout = load_layout()
        self.meta = load_meta()
        return meta

    # ---------- keşif ----------
    @staticmethod
    def find_roots():
        found = []
        for r in DEFAULT_ROOTS:
            erp = os.path.join(r, "Erp")
            if os.path.isdir(os.path.join(erp, "Settings", "Ini")):
                found.append(erp)
        return found

    def users(self):
        if not os.path.isdir(self.ini):
            return []
        return sorted(d for d in os.listdir(self.ini)
                      if os.path.isdir(os.path.join(self.ini, d, "Grid")))

    def detect_backend(self, user=None):
        """Wolvox'un bağlı olduğu veritabanı: 'Firebird' | 'MSSQL' | None.
        Kaynak: Settings\\Ini\\<user>\\ServerInfo.txt -> <DATABASETYPE> (0=FB, 1=MSSQL) + <DBFILENAME>."""
        import re
        cands = [user] if user else []
        cands += self.users()
        for u in cands:
            if not u:
                continue
            p = os.path.join(self.ini, u, "ServerInfo.txt")
            if not os.path.exists(p):
                continue
            try:
                t = open(p, encoding="utf-8-sig", errors="replace").read()
            except Exception:
                continue
            m = re.search(r"<DATABASETYPE><!\[CDATA\[(\d+)\]\]>", t, re.I)
            fn = re.search(r"<DBFILENAME><!\[CDATA\[(.*?)\]\]>", t, re.I)
            if m:
                return "Firebird" if m.group(1).strip() == "0" else "MSSQL"
            if fn:
                return "Firebird" if fn.group(1).lower().endswith(".fdb") else "MSSQL"
        return None

    def forms(self):
        """(sınıf, başlık, grid_sayısı) — başlığa/ada göre sıralı."""
        out = [(cls, c.get("caption") or cls, len(c["grids"])) for cls, c in self.catalog.items()]
        return sorted(out, key=lambda x: x[0].lower())

    def grids(self, form_cls):
        return self.catalog.get(form_cls, {}).get("grids", {})

    # ---------- .agr yolu ----------
    def agr_path(self, user, form_cls, grid_name, variant=""):
        """variant: '' ana düzen, '_o' ikincil (varsayılan/orijinal) düzen."""
        return os.path.join(self.ini, user, "Grid", f"{form_cls}_{grid_name}{variant}.agr")

    def agr_variants(self, user, form_cls, grid_name):
        """Bu grid için diskte bulunan .agr dosyaları: {'': path, '_o': path} (var olanlar)."""
        out = {}
        for v in ("", "_o"):
            p = self.agr_path(user, form_cls, grid_name, v)
            if os.path.exists(p):
                out[v] = p
        return out

    def best_variant(self, user, form_cls, grid_name):
        """Formun MEVCUT düzenini en iyi yansıtan varyantı seç:
        sütunu olan .agr'yi, yoksa katalogda alanı olan durumu, yoksa ''."""
        for v in ("", "_o"):
            p = self.agr_path(user, form_cls, grid_name, v)
            if os.path.exists(p):
                try:
                    if GridLayout.load(p).columns:
                        return v
                except Exception:
                    pass
        return ""

    # ---------- birleştirme ----------
    def merged(self, user, form_cls, grid_name, variant=""):
        """Katalog alanları + .agr düzenini birleştir -> (MergedColumn listesi, GridLayout).

        GridLayout diskte yoksa katalogtan boş bir düzen üretilir (henüz kaydedilmez)."""
        path = self.agr_path(user, form_cls, grid_name, variant)
        layout = GridLayout.load(path) if os.path.exists(path) else GridLayout(source_path=path)
        cat_fields = self.catalog.get(form_cls, {}).get("grids", {}).get(grid_name, {}).get("fields", [])
        cap = {f[0].upper(): (f[1] if len(f) > 1 and f[1] else f[0]) for f in cat_fields}
        catw = {f[0].upper(): (f[2] if len(f) > 2 else None) for f in cat_fields}
        merged, seen = [], set()
        # önce .agr'deki sütunlar (görüntü sırasına göre)
        for c in layout.ordered():
            seen.add(c.name.upper())
            merged.append(MergedColumn(c.name, cap.get(c.name.upper(), c.name), True,
                                       c.index, c.visible, c.width, c.color, c))
        # sonra katalogda olup .agr'de olmayan alanlar (eklenebilir)
        nexti = len(merged)
        for f in cat_fields:
            if f[0].upper() in seen:
                continue
            merged.append(MergedColumn(f[0], cap.get(f[0].upper(), f[0]), False,
                                       nexti, False, catw.get(f[0].upper()) or 80, "clWindow", None))
            nexti += 1
        return merged, layout

    # ---------- düzenleme uygulama ----------
    def build_layout(self, form_cls, grid_name, rows, selfgrid=None, base: GridLayout | None = None):
        """rows: dict listesi {field, visible, width, color, font_name, font_size, font_bold,...}
        Sıra = listenin sırası. base verilirse onun sütun değerleri korunur, üstüne yazılır."""
        base = base or GridLayout()
        existing = {c.name.upper(): c for c in base.columns}
        cols = []
        for i, r in enumerate(rows):
            fld = r["field"]
            c = existing.get(fld.upper()) or Column(fld, dict(COL_DEFAULTS))
            c.name = fld
            c.index = i
            c.visible = r.get("visible", c.visible)
            c.width = r.get("width", c.width) if c.visible else r.get("width_hidden", -1)
            if "color" in r: c.color = r["color"]
            for k_in, k_out in (("font_name", "FONT_NAME"), ("font_color", "FONT_COLOR"),
                                ("font_size", "FONT_SIZE"), ("font_bold", "FONT_BOLD"),
                                ("font_italic", "FONT_ITALIC"), ("font_underline", "FONT_UNDERLINE"),
                                ("font_strikeout", "FONT_STRIKEOUT")):
                if k_in in r and r[k_in] is not None:
                    v = r[k_in]
                    c.values[k_out] = str(int(v)) if isinstance(v, bool) else str(v)
            cols.append(c)
        g = GridLayout(columns=cols, selfgrid=dict(base.selfgrid), source_path=base.source_path)
        if selfgrid:
            g.selfgrid.update({k: str(v) for k, v in selfgrid.items()})
        g.selfgrid.setdefault("FIXEDCOLS", "0")
        return g

    # ---------- dışa/içe aktarma (makineler arası taşıma) ----------
    def export_layouts(self, user, path, only_form=None):
        """Bir kullanıcının grid düzenlerini (.agr) tek pakete yaz.
        only_form verilirse sadece o formun grid'leri. Döner: yazılan dosya sayısı."""
        import json as _j, time, glob as _g
        gdir = os.path.join(self.ini, user, "Grid")
        files = {}
        for p in _g.glob(os.path.join(gdir, "*.agr")):
            base = os.path.basename(p)
            if only_form and not base.startswith(only_form + "_"):
                continue
            with open(p, "rb") as f:
                files[base] = f.read().decode("utf-8-sig")
        pkg = {"tur": "wolvox-designer-grid-paketi", "surum": self.meta.get("version"),
               "olusturma": time.strftime("%Y-%m-%d %H:%M"), "kaynak_kullanici": user,
               "dosyalar": files}
        with open(path, "w", encoding="utf-8") as f:
            _j.dump(pkg, f, ensure_ascii=False, indent=1)
        return len(files)

    def import_layouts(self, path, target_user, overwrite=True, backup=True):
        """Paketi hedef kullanıcının Grid klasörüne yaz. Döner: (yazılan, atlanan, paket_meta)."""
        import json as _j
        pkg = _j.load(open(path, encoding="utf-8"))
        if pkg.get("tur") != "wolvox-designer-grid-paketi":
            raise ValueError("Bu dosya bir Wolvox Designer grid paketi değil.")
        gdir = os.path.join(self.ini, target_user, "Grid")
        os.makedirs(gdir, exist_ok=True)
        yazilan = atlanan = 0
        for name, content in pkg.get("dosyalar", {}).items():
            dest = os.path.join(gdir, os.path.basename(name))
            if os.path.exists(dest) and not overwrite:
                atlanan += 1; continue
            if os.path.exists(dest) and backup:
                make_backups(dest)
            tmp = dest + ".tmp"
            with open(tmp, "wb") as f:
                f.write(content.encode("utf-8-sig"))
            os.replace(tmp, dest)
            yazilan += 1
        return (yazilan, atlanan, {k: pkg.get(k) for k in ("surum", "olusturma", "kaynak_kullanici")})

    def deploy(self, layout: GridLayout, form_cls, grid_name, users, variant="", backup=True):
        """Aynı düzeni birden çok kullanıcıya yaz. Sonuç: {user: yazılan_yol}."""
        written = {}
        for u in users:
            p = self.agr_path(u, form_cls, grid_name, variant)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            layout.source_path = p
            layout.save(p, backup=backup)
            written[u] = p
        return written
