"""Extract binary DFM (TPF0) form resources from a Delphi PE and parse them into JSON trees."""
import struct, sys, json, os

def pe_resources(path, want_type=10):
    b = open(path, "rb").read()
    pe = struct.unpack_from("<I", b, 0x3C)[0]
    nsec = struct.unpack_from("<H", b, pe + 6)[0]
    optsz = struct.unpack_from("<H", b, pe + 20)[0]
    magic = struct.unpack_from("<H", b, pe + 24)[0]
    dd = pe + 24 + (96 if magic == 0x10b else 112)
    rsrc_rva, rsrc_sz = struct.unpack_from("<II", b, dd + 2 * 8)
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

class R:
    def __init__(s, d): s.d, s.p = d, 0
    def u8(s): v = s.d[s.p]; s.p += 1; return v
    def take(s, n): v = s.d[s.p:s.p + n]; s.p += n; return v
    def i(s, f, n): v = struct.unpack_from(f, s.d, s.p)[0]; s.p += n; return v
    def sstr(s): n = s.u8(); return s.take(n).decode("cp1254", "replace")

def value(r):
    t = r.u8()
    if t == 0: return None
    if t == 1:
        lst = []
        while r.d[r.p] != 0: lst.append(value(r))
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
            if r.d[r.p] in (2, 3, 4): value(r)
            assert r.u8() == 1
            props = {}
            while r.d[r.p] != 0:
                k = r.sstr(); props[k] = value(r)
            r.p += 1; items.append(props)
        r.p += 1; return items
    if t == 15: return r.i("<f", 4)
    if t in (16, 17, 21): r.take(8); return "<num8>"
    if t == 18: n = r.i("<i", 4); return r.take(2 * n).decode("utf-16-le", "replace")
    if t == 19: return r.i("<q", 8)
    if t == 20: n = r.i("<i", 4); return r.take(n).decode("utf-8", "replace")
    raise ValueError(f"unknown value type {t} at {r.p}")

def obj(r):
    f = r.d[r.p]
    if f & 0xF0 == 0xF0:
        r.p += 1
        if f & 2: value(r)
    cls = r.sstr(); name = r.sstr()
    props = {}
    while r.d[r.p] != 0:
        k = r.sstr(); props[k] = value(r)
    r.p += 1
    kids = []
    while r.d[r.p] != 0: kids.append(obj(r))
    r.p += 1
    o = {"class": cls, "name": name, "props": props}
    if kids: o["children"] = kids
    return o

def parse(data):
    if data[:4] != b"TPF0": return None
    return obj(R(data[4:].ljust(len(data), b"\0")))

if __name__ == "__main__":
    exe, outp = sys.argv[1], sys.argv[2]
    res = pe_resources(exe)
    forms, errs = {}, {}
    for n, data in res.items():
        if data[:4] != b"TPF0": continue
        try: forms[str(n)] = parse(data)
        except Exception as e: errs[str(n)] = str(e)
    json.dump(forms, open(outp, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"RCDATA={len(res)} forms={len(forms)} errors={len(errs)}", list(errs.items())[:5])
