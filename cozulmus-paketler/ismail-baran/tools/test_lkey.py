# -*- coding: utf-8 -*-
import os,sys,re,base64,zlib,hashlib,binascii
WG=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","WolvoxGridEditor")
sys.path.insert(0,WG); import wolvox_paket as wp
SCR=os.path.dirname(os.path.abspath(__file__))
raw=open(os.path.join(SCR,"blob1.out"),"r",encoding="latin-1").read()
i=raw.find("a2:0"); b64=re.sub(r"[^A-Za-z0-9+/=]","",raw[i+4:])
lvl2=base64.b64decode(base64.b64decode(b64).decode("ascii"))
print("ciphertext len:",len(lvl2))

def works(key):
    if isinstance(key,str): key=key.encode("cp1254","replace")
    try:
        dec=wp.bf_decrypt(lvl2,key)
        for c in (dec,wp._unpad(dec)):
            if c[:1]==b"\x78":
                inner=zlib.decompress(c); gi=inner.find(b"|")
                if gi>=0:
                    tpf=zlib.decompress(inner[gi+1:])
                    if tpf[:4]==b"TPF0": return inner[:gi],tpf
    except Exception: pass
    return None

LKEY="F1BC7CB69D925B9D9BCC047B36BC7463"
LIS="201672937"; GUID="210458"
cands={}
def add(n,v): cands[n]=v
# LKEY turevleri
add("LKEY ascii32",LKEY); add("LKEY lower",LKEY.lower())
try: add("LKEY hex->16b",binascii.unhexlify(LKEY))
except Exception as e: print("hex err",e)
try: add("LKEY hex->16b lower",binascii.unhexlify(LKEY.lower()))
except Exception: pass
add("LKEY md5",hashlib.md5(LKEY.encode()).digest())
add("LKEY md5hex",hashlib.md5(LKEY.encode()).hexdigest())
# digit alanlar
for nm,v in [("LISANSNO",LIS),("LS_GUID",GUID)]:
    add(nm,v); add(nm+" md5",hashlib.md5(v.encode()).digest()); add(nm+" md5hex",hashlib.md5(v.encode()).hexdigest())
# kombinasyonlar
add("LIS|LKEY",LIS+"|"+LKEY); add("LKEY|LIS",LKEY+"|"+LIS)
add("LIS+LKEY",LIS+LKEY); add("GUID+LKEY",GUID+LKEY)
add("LIS md5->hex+LKEY", hashlib.md5(LIS.encode()).hexdigest())
# GUID brace (asspack GUID)
add("GUIDbrace","{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}")

hit=None
for n,k in cands.items():
    r=works(k)
    kb=k.encode("cp1254","replace") if isinstance(k,str) else k
    print(("  ***BULDU " if r else "         ")+n+"  (%d bayt)"%len(kb))
    if r and not hit: hit=(n,r)
if hit:
    n,(pfx,tpf)=hit
    print("\n>>> TUTTU: %s  prefix=%r  TPF0=%d bayt"%(n,pfx[:50],len(tpf)))
    open(os.path.join(SCR,"ismail_pkt1_tpf0.bin"),"wb").write(tpf)
else:
    print("\nHicbiri tutmadi.")
