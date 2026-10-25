"""Ham Ghidra -noanalysis pseudocode'unu werp.map (fonksiyon adlari) +
werp_stringler.json (string'ler) ile zenginlestirir:
 - func_0x<hex>  -> gercek Delphi/RTL adi (map'te varsa) inline
 - UNK_/DAT_ <hex> referanslari -> isaret ettigi string (strings'te varsa) basliga eklenir
 - basa 'Cozumlenen cagrilar' ve 'Referans string'ler' ozeti eklenir
Kullanim: python enrich.py <inDir> <outDir>
"""
import sys, re, os, json, collections
sys.path.insert(0, r"C:\Users\AKN~1\AppData\Local\Temp\wvx")
import delphimap as dm

IN, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

# 1) map: addr -> name
segs, units, publics = dm.load_map()
addr2name = {}
for seg, off, name in publics:
    if seg in segs:
        addr2name[segs[seg][0] + off] = name

# 2) strings: addr -> (unit, string)
STR = r"C:\Users\Akın\.claude\skills\wolvox-ic-yapi\data\werp_stringler.json"
try:
    sdata = json.load(open(STR, encoding="utf-8"))
    addr2str = {int(a, 16): (u, s) for a, u, s in sdata}
except Exception as e:
    addr2str = {}
    print("strings yuklenemedi:", e)

def shortname(n):
    # "D_StokU.TD_Stok.StokHareketTopla" -> "TD_Stok.StokHareketTopla"; RTL '@' korunur
    parts = n.split(".")
    return ".".join(parts[-2:]) if len(parts) >= 2 else n

funcpat = re.compile(r"func_0x([0-9a-fA-F]+)")
refpat  = re.compile(r"(?:UNK|DAT|PTR_DAT|LAB)_([0-9a-fA-F]{5,})")

for fn in sorted(os.listdir(IN)):
    if not fn.endswith(".c"): continue
    text = open(os.path.join(IN, fn), encoding="utf-8", errors="replace").read()

    calls = collections.OrderedDict()   # addr -> name
    def repl(m):
        a = int(m.group(1), 16)
        nm = addr2name.get(a)
        if nm:
            sn = re.sub(r"[^A-Za-z0-9_]", "_", shortname(nm))
            calls[a] = nm
            return sn
        return m.group(0)
    newtext = funcpat.sub(repl, text)

    # string referanslari (inline degistirme yok, baslikta listele)
    strrefs = collections.OrderedDict()
    for m in refpat.finditer(text):
        a = int(m.group(1), 16)
        if a in addr2str:
            strrefs[a] = addr2str[a][1]

    hdr = []
    if calls:
        hdr.append("// --- Cozumlenen cagrilar (map) ---")
        for a, nm in list(calls.items())[:60]:
            hdr.append(f"//   0x{a:x}  {nm}")
    if strrefs:
        hdr.append("// --- Referans verilen string'ler ---")
        for a, s in list(strrefs.items())[:80]:
            s1 = s.replace("\n", "\\n")[:90]
            hdr.append(f"//   0x{a:x}  \"{s1}\"")
    hdr.append("")
    # header'i ilk yorum blogundan sonra ekle
    lines = newtext.split("\n")
    ins = 0
    for i, l in enumerate(lines[:6]):
        if l.startswith("//"): ins = i + 1
    out = "\n".join(lines[:ins] + [""] + hdr + lines[ins:])
    open(os.path.join(OUT, fn), "w", encoding="utf-8").write(out)
    print(f"{fn}: {len(calls)} cagri, {len(strrefs)} string cozuldu")
print("ENRICH_DONE")
