"""werp.exe'den katalog (katalog.json) ve form yerleşimini (formlayout.json) yeniden üretir.

Güncelleme kontrolü: Wolvox güncellenince (werp.exe değişince) bu modül yeni formları/grid'leri
tanıyıp kataloğu tazeler. Sadece werp.exe'nin gömülü DFM kaynaklarını okur; veritabanına dokunmaz.
"""
from __future__ import annotations
import json, os, struct, ctypes, collections

# ---- PE kaynak + DFM (TPF0) ayrıştırıcı (dfm.py ile aynı mantık, bağımsız) ----
def _pe_rcdata(path, want_type=10):
    b = open(path, "rb").read()
    pe = struct.unpack_from("<I", b, 0x3C)[0]
    nsec = struct.unpack_from("<H", b, pe + 6)[0]
    optsz = struct.unpack_from("<H", b, pe + 20)[0]
    magic = struct.unpack_from("<H", b, pe + 24)[0]
    dd = pe + 24 + (96 if magic == 0x10b else 112)
    rsrc_rva = struct.unpack_from("<I", b, dd + 2 * 8)[0]
    secs = []
    for i in range(nsec):
        o = pe + 24 + optsz + 40 * i
        vsz, va, rsz, rptr = struct.unpack_from("<IIII", b, o + 8)
        secs.append((va, max(vsz, rsz), rptr))
    def rva2off(r):
        for va, sz, rp in secs:
            if va <= r < va + sz: return rp + r - va
    base = rva2off(rsrc_rva)
    def name_of(e):
        if e & 0x80000000:
            o = base + (e & 0x7fffffff); n = struct.unpack_from("<H", b, o)[0]
            return b[o + 2:o + 2 + 2 * n].decode("utf-16-le")
        return e
    def entries(off):
        nn, ni = struct.unpack_from("<HH", b, off + 12)
        for i in range(nn + ni):
            n, d = struct.unpack_from("<II", b, off + 16 + 8 * i)
            yield name_of(n), d
    out = {}
    for tname, d in entries(base):
        if tname != want_type: continue
        for rname, d2 in entries(base + (d & 0x7fffffff)):
            for lang, d3 in entries(base + (d2 & 0x7fffffff)):
                rva, sz = struct.unpack_from("<II", b, base + d3)
                o = rva2off(rva); out[rname] = b[o:o + sz]
    return out


class _R:
    def __init__(s, d): s.d, s.p = d, 0
    def u8(s): v = s.d[s.p]; s.p += 1; return v
    def take(s, n): v = s.d[s.p:s.p + n]; s.p += n; return v
    def i(s, f, n): v = struct.unpack_from(f, s.d, s.p)[0]; s.p += n; return v
    def sstr(s): n = s.u8(); return s.take(n).decode("cp1254", "replace")


def _value(r):
    t = r.u8()
    if t == 0: return None
    if t == 1:
        lst = []
        while r.d[r.p] != 0: lst.append(_value(r))
        r.p += 1; return lst
    if t == 2: return r.i("<b", 1)
    if t == 3: return r.i("<h", 2)
    if t == 4: return r.i("<i", 4)
    if t == 5: r.take(10); return "<ext>"
    if t in (6, 7): return r.sstr()
    if t == 8: return False
    if t == 9: return True
    if t == 10: n = r.i("<i", 4); r.take(n); return f"<binary {n}>"
    if t == 11:
        st = []
        while True:
            x = r.sstr()
            if not x: break
            st.append(x)
        return st
    if t == 12: n = r.i("<i", 4); return r.take(n).decode("cp1254", "replace")
    if t == 13: return None
    if t == 14:
        items = []
        while r.d[r.p] != 0:
            if r.d[r.p] in (2, 3, 4): _value(r)
            assert r.u8() == 1
            props = {}
            while r.d[r.p] != 0:
                k = r.sstr(); props[k] = _value(r)
            r.p += 1; items.append(props)
        r.p += 1; return items
    if t == 15: return r.i("<f", 4)
    if t in (16, 17, 21): r.take(8); return "<num8>"
    if t == 18: n = r.i("<i", 4); return r.take(2 * n).decode("utf-16-le", "replace")
    if t == 19: return r.i("<q", 8)
    if t == 20: n = r.i("<i", 4); return r.take(n).decode("utf-8", "replace")
    raise ValueError(f"değer tipi {t}")


def _obj(r):
    f = r.d[r.p]
    if f & 0xF0 == 0xF0:
        r.p += 1
        if f & 2: _value(r)
    cls = r.sstr(); name = r.sstr()
    props = {}
    while r.d[r.p] != 0:
        k = r.sstr(); props[k] = _value(r)
    r.p += 1
    kids = []
    while r.d[r.p] != 0: kids.append(_obj(r))
    r.p += 1
    o = {"class": cls, "name": name, "props": props}
    if kids: o["children"] = kids
    return o


def _parse(data):
    if data[:4] != b"TPF0": return None
    return _obj(_R(data[4:].ljust(len(data) + 8, b"\0")))


# ---- sürüm ----
def exe_version(path):
    """werp.exe ProductVersion (örn. '26.04.03'); okunamazsa None."""
    try:
        ver = ctypes.windll.version
        size = ver.GetFileVersionInfoSizeW(path, None)
        if not size: return None
        buf = ctypes.create_string_buffer(size)
        ver.GetFileVersionInfoW(path, 0, size, buf)
        lplp = ctypes.c_void_p(); len_ = ctypes.c_uint()
        # dil-bağımsız: ilk çeviriyi bul
        if ver.VerQueryValueW(buf, "\\VarFileInfo\\Translation", ctypes.byref(lplp), ctypes.byref(len_)) and len_.value:
            lang, cp = struct.unpack("<HH", ctypes.string_at(lplp.value, 4))
            sub = f"\\StringFileInfo\\{lang:04x}{cp:04x}\\ProductVersion"
            if ver.VerQueryValueW(buf, sub, ctypes.byref(lplp), ctypes.byref(len_)) and len_.value:
                return ctypes.wstring_at(lplp.value, len_.value).strip("\x00").strip()
    except Exception:
        pass
    return None


def exe_signature(path):
    st = os.stat(path)
    return {"size": st.st_size, "mtime": int(st.st_mtime), "version": exe_version(path)}


# ---- katalog + yerleşim üretimi ----
_SKIP = {"TAction", "TActionList", "TDataSource", "TAsAdQuery", "TAsMemoryData", "TAsAdTable",
         "TAsAdStoredProc", "TMainMenu", "TPopupMenu", "TMenuItem", "TTimer", "TImageList",
         "TsAlphaImageList", "TAsAdConnection", "TOpenDialog", "TSaveDialog", "TPrintDialog",
         "TPrinterSetupDialog", "TApplicationEvents", "TActionManager", "TAsLangManager",
         "TsSkinProvider", "TsSkinManager", "TBalloonHint"}
_DATASETS = {"TAsAdQuery", "TAsMemoryData", "TAsAdTable", "TAsAdStoredProc"}
_BTN = {"TsBitBtnAS", "TsSpeedButton", "TsButton", "TButton", "TBitBtn", "TSpeedButton"}


def _walk(o):
    yield o
    for c in o.get("children", []):
        yield from _walk(c)


def _geti(p, k):
    try: return int(p.get(k))
    except Exception: return None


def _layout_node(o):
    p = o.get("props", {}); n = {"cls": o["class"], "nm": o["name"]}
    for k, kk in (("Left", "l"), ("Top", "t"), ("Width", "w"), ("Height", "h")):
        v = _geti(p, k)
        if v is not None: n[kk] = v
    cap = p.get("Caption")
    if isinstance(cap, str) and cap: n["cap"] = cap
    if p.get("Visible") is False: n["hid"] = 1
    df = p.get("DataField")
    if isinstance(df, str) and df: n["df"] = df
    for key in ("Align", "ActivePage", "Style"):
        if isinstance(p.get(key), (str, int)): n[key.lower()] = p[key]
    kids = [_layout_node(c) for c in o.get("children", [])
            if c["class"] not in _SKIP and not c["class"].endswith("Field")]
    if kids: n["ch"] = kids
    return n


def build(erp_root, out_dir):
    """werp.exe'yi oku, katalog.json + formlayout.json + catalog_meta.json yaz. Özet döndür."""
    exe = os.path.join(erp_root, "Erp", "werp.exe") if os.path.isdir(os.path.join(erp_root, "Erp")) \
        else os.path.join(erp_root, "werp.exe")
    if not os.path.exists(exe):
        raise FileNotFoundError(f"werp.exe bulunamadı: {exe}")
    os.makedirs(out_dir, exist_ok=True)
    res = _pe_rcdata(exe)
    forms = {}
    for n, data in res.items():
        if data[:4] != b"TPF0": continue
        try:
            o = _parse(data); forms[o["class"]] = o
        except Exception:
            pass
    cat, lay = {}, {}
    ngrid = 0
    for cls, o in forms.items():
        ds_map = {c["name"]: c for c in _walk(o) if c["class"] == "TDataSource"}
        grids = {}
        for c in _walk(o):
            if c["class"] == "TASRXDBGrid" or c["class"].endswith("DBGrid"):
                cols = [[x.get("FieldName"), x.get("Title.Caption"), x.get("Width")]
                        for x in (c["props"].get("Columns") or []) if x.get("FieldName")]
                dsn = c["props"].get("DataSource")
                dso = ds_map.get(dsn)
                dataset = dso["props"].get("DataSet") if dso else None
                grids[c["name"]] = {"datasource": dsn, "dataset": dataset,
                                    "class": c["class"], "fields": cols}
                ngrid += 1
        tbs, parents = [], collections.Counter()
        for c in _walk(o):
            if c["class"] in ("TsToolBar", "TToolBar"):
                tbs.append({"name": c["name"], "buttons": [
                    k["props"].get("Caption") or k["props"].get("Action") or k["name"]
                    for k in c.get("children", [])][:30]})
            if c["class"] in _BTN:
                pass
        for c in _walk(o):
            if c["class"] in _BTN:
                parents[None] += 0
        # panel adayları: butonların parent'ı (tek geçişte parent takibi)
        def collect_parents(node, parent):
            if node["class"] in _BTN and parent:
                parents[parent] += 1
            for ch in node.get("children", []):
                collect_parents(ch, node["name"])
        collect_parents(o, None)
        ent = {"caption": o["props"].get("Caption"), "grids": grids,
               "toolbars": tbs, "panels": [p for p, _ in parents.most_common(12) if p]}
        cat[cls] = ent
        ln = _layout_node(o)
        ln["w"] = _geti(o["props"], "ClientWidth") or _geti(o["props"], "Width") or ln.get("w") or 800
        ln["h"] = _geti(o["props"], "ClientHeight") or _geti(o["props"], "Height") or ln.get("h") or 600
        lay[cls] = ln
    json.dump(cat, open(os.path.join(out_dir, "katalog.json"), "w", encoding="utf-8"),
              ensure_ascii=False, separators=(",", ":"))
    json.dump(lay, open(os.path.join(out_dir, "formlayout.json"), "w", encoding="utf-8"),
              ensure_ascii=False, separators=(",", ":"))
    import time
    meta = {"built": time.strftime("%Y-%m-%d %H:%M"), "exe": exe, **exe_signature(exe),
            "forms": len(cat), "grids": ngrid}
    json.dump(meta, open(os.path.join(out_dir, "catalog_meta.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    return meta
