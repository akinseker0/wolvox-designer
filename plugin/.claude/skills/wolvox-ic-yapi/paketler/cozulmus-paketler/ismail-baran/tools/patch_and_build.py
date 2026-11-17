# -*- coding: utf-8 -*-
# ismail paketlerindeki lisans/tarih kilidini kaldir (cagri yerlerini bosluga cevir, uzunluk sabit) + KORUMA=0 lisanssiz paketle
import os,sys,re,base64,zlib,uuid
WG=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","WolvoxGridEditor")
sys.path.insert(0,WG); import wolvox_paket as wp
SCR=os.path.dirname(os.path.abspath(__file__))
REPO=os.path.join(os.path.expanduser("~"),"Documents","WolvoxDesigner","cozulmus-paketler","ismail-baran")
os.makedirs(REPO,exist_ok=True)
G64="{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}".encode("cp1254"); LIS="201672937".encode("cp1254")
def _pad(s): return s+"="*((4-len(s)%4)%4)
def decode(text):
    m=re.search(r"a2:\d+",text); st=m.end() if m else 0
    inner=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",text[st:]))).decode("ascii","ignore")
    d0=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",inner)))
    mid=wp.bf_decrypt(d0,G64); mb=base64.b64decode(_pad(re.sub(r"[^A-Za-z0-9+/]","",mid.decode("latin1"))))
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

TPL=os.path.join(WG,"alis_0fiyat_onceki_alis.asspack")
tplxml=wp.decode_asspack(TPL)["xml"]

def patch(tpf):
    b=bytearray(tpf); rep=0
    # cagrilari (noktali virgullu) ayni uzunlukta bosluga cevir -> prosedurler tanimli kalir ama CAGRILMAZ
    for call in (b"LisansKontrolEt;", b"LisansNoKontrol;", b"LisansKontrolEt ;", b"LisansNoKontrol ;"):
        i=0
        while True:
            j=b.find(call,i)
            if j<0: break
            b[j:j+len(call)]=b" "*len(call); rep+=1; i=j+1
    return bytes(b),rep

def build(tpf,paket_adi,outp):
    xml=tplxml; newhex=wp.paket_data_encode(tpf)
    xml=re.sub(r"(<PAKET_DATA><!\[CDATA\[)[0-9A-Fa-f]+(\]\]></PAKET_DATA>)",lambda m:m.group(1)+newhex+m.group(2),xml,count=1)
    xml=re.sub(r'(\bPAKET_ADI=")[^"]*(")',lambda m:m.group(1)+paket_adi+m.group(2),xml,count=1)
    xml=re.sub(r'(\bPAKET_KODU=")[^"]*(")',lambda m:m.group(1)+"{"+str(uuid.uuid4()).upper()+"}"+m.group(2),xml,count=1)
    xml=re.sub(r'(\bKORUMA=")[^"]*(")',r'\g<1>0\g<2>',xml,count=1)
    xml=re.sub(r'(\bKORUMA_KODU=")[^"]*(")',r'\g<1>\g<2>',xml,count=1)
    open(outp,"wb").write(wp._encode_asspack(xml,"","")); return outp

for name,bf,adi in [("FaturaUrunSonAlis","blob1.out","ismail FaturaUrunSonAlis (lisanssiz)"),
                    ("Fatura","blob5.out","ismail Fatura (lisanssiz)")]:
    tpf=decode(open(os.path.join(SCR,bf),"r",encoding="latin-1").read())
    ptpf,rep=patch(tpf)
    # dogrula: kalan cagri var mi
    remain=sum(ptpf.count(c) for c in (b"LisansKontrolEt;",b"LisansNoKontrol;"))
    outp=build(ptpf,adi,os.path.join(REPO,"%s_lisanssiz.asspack"%name))
    # scratchpad kopyasi (gondermek icin)
    import shutil; shutil.copy(outp, os.path.join(SCR,"%s_lisanssiz.asspack"%name))
    full=wp.decode_asspack_full(outp)
    print("%s: %d kilit-cagrisi kaldirildi, kalan=%d, KORUMA=%s lisanssiz=%s -> %s"%(
        name,rep,remain,full["koruma"],(not wp.extract_license(outp)[0]),os.path.basename(outp)))
