# -*- coding: utf-8 -*-
import os,sys,re,base64,zlib,binascii
WG=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","WolvoxGridEditor")
sys.path.insert(0,WG); import wolvox_paket as wp
SCR=os.path.dirname(os.path.abspath(__file__))
raw=open(os.path.join(SCR,"blob1.out"),"r",encoding="latin-1").read()
i=raw.find("a2:0"); after=re.sub(r"[^A-Za-z0-9+/=]","",raw[i+4:])

# data0 adaylari
data0s={}
try:
    d1=base64.b64decode(after); data0s["b64x1"]=d1
    try: data0s["b64x2"]=base64.b64decode(d1.decode("ascii"))
    except Exception: pass
except Exception as e: print("b64 err",e)
print("data0:", {k:len(v) for k,v in data0s.items()})

AE="{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"
G64="{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}"
KK="Qut3le3ZOKnFdBLgMn/raA=="
LKEY="F1BC7CB69D925B9D9BCC047B36BC7463"
def B(s): return s.encode("cp1254","replace") if isinstance(s,str) else s
keys={}
keys["AE"]=B(AE); keys["G64"]=B(G64); keys["KK"]=B(KK)
try: keys["KKb16"]=base64.b64decode(KK)
except Exception: pass
keys["LKEY32"]=B(LKEY)
try: keys["LKEY16"]=binascii.unhexlify(LKEY)
except Exception: pass
keys["LIS"]=B("201672937"); keys["GUIDnobrace"]=B(AE[1:-1])

def check(x):
    cands=[x]
    try: cands.append(wp._unpad(x))
    except Exception: pass
    for c in cands:
        if not c: continue
        # a) dogrudan zlib
        if c[:1]==b"\x78":
            try:
                z=zlib.decompress(c)
                gi=z.find(b"|")
                if gi>=0 and gi<64:
                    try:
                        t=zlib.decompress(z[gi+1:])
                        if t[:4]==b"TPF0": return ("zlib|key|zlib",t)
                    except Exception: pass
                if z[:4]==b"TPF0": return ("zlib->TPF0",z)
                if b"TPF0" in z[:200]: return ("zlib~TPF0",z)
            except Exception: pass
        if c[:4]==b"TPF0": return ("direct TPF0",c)
    return None

def bf(d,k):
    try: return wp.bf_decrypt(d,k)
    except Exception: return None

hits=[]
for dn,d0 in data0s.items():
    # tek katman
    for kn,k in keys.items():
        r=bf(d0,k)
        if r:
            c=check(r)
            if c: hits.append(("1L %s/%s"%(dn,kn),c[0],len(c[1])))
    # iki katman
    for on,ok in keys.items():
        mid=bf(d0,ok)
        if not mid: continue
        for inn,ik in keys.items():
            r=bf(mid,ik)
            if r:
                c=check(r)
                if c: hits.append(("2L %s/%s->%s"%(dn,on,inn),c[0],len(c[1])))
            # arada b64decode denemesi
            try:
                mb=base64.b64decode(re.sub(rb"[^A-Za-z0-9+/=]",b"",mid))
                r2=bf(mb,ik)
                if r2:
                    c=check(r2)
                    if c: hits.append(("2Lb64 %s/%s->%s"%(dn,on,inn),c[0],len(c[1])))
            except Exception: pass

if hits:
    print("\n*** TUTAN ZINCIRLER ***")
    for h in hits: print(" ",h)
else:
    print("\nHicbir zincir TPF0 vermedi.")
