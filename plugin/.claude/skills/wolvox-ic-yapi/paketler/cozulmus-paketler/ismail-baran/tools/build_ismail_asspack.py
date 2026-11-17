# -*- coding: utf-8 -*-
# ismail'in cozulen TPF0'larini KORUMA=0 + lisanssiz .asspack olarak yeniden paketle (her Wolvox'a kurulur)
import os,sys,re,base64,zlib,uuid
WG=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","WolvoxGridEditor")
sys.path.insert(0,WG); import wolvox_paket as wp
SCR=os.path.dirname(os.path.abspath(__file__))
G64="{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}".encode("cp1254"); LIS="201672937".encode("cp1254")
def _pad(s): return s+"="*((4-len(s)%4)%4)
def decode_blob(text):
    m=re.search(r"a2:\d+",text); st=m.end() if m else 0
    after=re.sub(r"[^A-Za-z0-9+/]","",text[st:])
    inner=base64.b64decode(_pad(after)).decode("ascii","ignore")
    d0=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",inner)))
    mid=wp.bf_decrypt(d0,G64)
    mb=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",mid.decode("latin1"))))
    r2=wp.bf_decrypt(mb,LIS)
    for c in (r2,wp._unpad(r2)):
        if c[:1]==b"\x78":
            z=zlib.decompress(c)
            if z[:4]==b"TPF0": return z
            gi=z.find(b"|")
            if gi>=0 and z[gi+1:gi+2]==b"\x78":
                t=zlib.decompress(z[gi+1:])
                if t[:4]==b"TPF0": return t
    raise RuntimeError("TPF0 yok")

# sablon XML: calisan KORUMA=0 lisanssiz paketimiz
TPL=os.path.join(WG,"alis_0fiyat_onceki_alis.asspack")
tplxml=wp.decode_asspack(TPL)["xml"]

def build(tpf, paket_adi, outpath):
    xml=tplxml
    newhex=wp.paket_data_encode(tpf)              # KORUMA=0 -> anahtar=GUID
    xml=re.sub(r"(<PAKET_DATA><!\[CDATA\[)[0-9A-Fa-f]+(\]\]></PAKET_DATA>)", lambda m:m.group(1)+newhex+m.group(2), xml, count=1)
    xml=re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda m:m.group(1)+paket_adi+m.group(2), xml, count=1)
    xml=re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda m:m.group(1)+"{"+str(uuid.uuid4()).upper()+"}"+m.group(2), xml, count=1)
    xml=re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml=re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    data=wp._encode_asspack(xml,"","")
    open(outpath,"wb").write(data)
    # dogrula
    full=wp.decode_asspack_full(outpath); sc=full["scripts"]
    print("%s -> %d B, KORUMA=%s lisanssiz=%s, Form=%s, Olay=%s"%(
        os.path.basename(outpath), os.path.getsize(outpath), full["koruma"],
        (not wp.extract_license(outpath)[0]), sc.get("CompBaseName"), sc.get("EventName")))

for name,bf,adi in [("FaturaUrunSonAlis","blob1.out","ismail FaturaUrunSonAlis (cozuldu)"),
                    ("Fatura","blob5.out","ismail Fatura (cozuldu)")]:
    raw=open(os.path.join(SCR,bf),"r",encoding="latin-1").read()
    tpf=decode_blob(raw)
    build(tpf, adi, os.path.join(SCR,"ismail_%s_KORUMA0.asspack"%name))
