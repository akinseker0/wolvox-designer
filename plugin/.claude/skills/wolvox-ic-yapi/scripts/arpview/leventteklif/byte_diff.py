# -*- coding: utf-8 -*-
"""Cal isan .arp'yi DEGISTIRMEDEN parse->serialize edip orijinalle BAYT karsilastir.
Ilk ayrisma noktasi = serializer bug'i."""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview")
from arp_rw import parse_bytes, serialize

orig = open(r"C:\Users\Akın\Desktop\teklif dahil.arp", "rb").read()
r = parse_bytes(orig)
mine = serialize(r)

print("orig len:", len(orig), " mine len:", len(mine))

n = min(len(orig), len(mine))
first = None
for i in range(n):
    if orig[i] != mine[i]:
        first = i
        break
if first is None and len(orig) == len(mine):
    print("BAYT-IDENTIK! (round-trip tam)")
    sys.exit()

print("ilk ayrisma offset:", first)
lo = max(0, first - 24)
def dump(b, lo, hi):
    seg = b[lo:hi]
    hexs = " ".join("%02x" % x for x in seg)
    asc = "".join(chr(x) if 32 <= x < 127 else "." for x in seg)
    return hexs, asc

hi = first + 40
oh, oa = dump(orig, lo, hi)
mh, ma = dump(mine, lo, hi)
print("\n--- ORIG @%d ---" % lo)
print(oh); print(oa)
print("\n--- MINE @%d ---" % lo)
print(mh); print(ma)

# ayrisma noktasindan geriye dogru son okunabilir ASCII dizi (prop adi ipucu)
j = first
back = bytearray()
while j > 0 and len(back) < 40:
    c = orig[j-1]
    if 32 <= c < 127:
        back.insert(0, c)
        j -= 1
    else:
        break
print("\nayrisma oncesi ASCII kuyruk:", bytes(back).decode("ascii", "replace"))
