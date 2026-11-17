# -*- coding: utf-8 -*-
import os,sys,re,base64,zlib
WG=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","WolvoxGridEditor")
sys.path.insert(0,WG); import wolvox_paket as wp
SCR=os.path.dirname(os.path.abspath(__file__))
G64="{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}".encode("cp1254")
LIS="201672937".encode("cp1254")

def _pad(s): return s + "="*((4-len(s)%4)%4)
def decode_blob(text):
    m=re.search(r"a2:\d+", text); st=m.end() if m else 0
    after=re.sub(r"[^A-Za-z0-9+/]","",text[st:])
    inner=base64.b64decode(_pad(after)).decode("ascii","ignore")
    d0=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",inner)))
    mid=wp.bf_decrypt(d0,G64)
    mb=base64.b64decode(re.sub(rb"[^A-Za-z0-9+/=]",b"",mid))
    r2=wp.bf_decrypt(mb,LIS)
    for c in (r2, wp._unpad(r2)):
        if c[:1]==b"\x78":
            z=zlib.decompress(c)
            if z[:4]==b"TPF0": return z
            gi=z.find(b"|")
            if gi>=0:
                t=zlib.decompress(z[gi+1:]) if z[gi+1:gi+2]==b"\x78" else None
                if t and t[:4]==b"TPF0": return t
    raise RuntimeError("TPF0 yok")

def code_blocks(tpf):
    # vaLString (0x0C + <int32 len> + data) ve vaString (0x06 + <byte len> + data) degerlerini topla
    out=[]
    n=len(tpf); i=0
    import struct
    while i < n-5:
        b=tpf[i]
        if b==0x0C:
            ln=struct.unpack_from('<i',tpf,i+1)[0]
            if 0<ln<200000 and i+5+ln<=n:
                s=tpf[i+5:i+5+ln]
                try: txt=s.decode('cp1254')
                except Exception: txt=None
                if txt and any(k in txt for k in ('begin','procedure','function',':=','if ','Create')):
                    out.append(txt); i+=5+ln; continue
        if b==0x06:
            ln=tpf[i+1]
            if i+2+ln<=n:
                s=tpf[i+2:i+2+ln]
                try: txt=s.decode('cp1254')
                except Exception: txt=None
                if txt and any(k in txt for k in ('begin','procedure','function',':=','if ')):
                    out.append(txt); i+=2+ln; continue
        i+=1
    # dedup koru-sira
    seen=set(); res=[]
    for t in out:
        if t not in seen: seen.add(t); res.append(t)
    return res

pkgs=[("FaturaUrunSonAlis","blob1.out"),("Fatura","blob5.out")]
for name,bf in pkgs:
    raw=open(os.path.join(SCR,bf),"r",encoding="latin-1").read()
    tpf=decode_blob(raw)
    sc=wp.tpf0_extract_scripts(tpf)
    blocks=code_blocks(tpf)
    outp=os.path.join(SCR,"ismail_%s.pas"%name)
    with open(outp,"w",encoding="utf-8") as f:
        f.write("// ismail BARAN paketi COZULDU: %s (BLKODU %s)\n"%(name,"1" if bf=="blob1.out" else "5"))
        f.write("// Form(lar): %s\n// Olaylar: %s\n"%(sc.get("CompBaseName"),sc.get("EventName")))
        f.write("// TPF0 %d bayt, %d kod blogu\n\n"%(len(tpf),len(blocks)))
        f.write("// ================= TUM KOD BLOKLARI =================\n")
        for idx,b in enumerate(blocks,1):
            f.write("\n// ---- blok %d (%d karakter) ----\n%s\n"%(idx,len(b),b))
    print("%s -> %s : TPF0 %d B, %d blok, form %s"%(name,os.path.basename(outp),len(tpf),len(blocks),sc.get("CompBaseName")))
