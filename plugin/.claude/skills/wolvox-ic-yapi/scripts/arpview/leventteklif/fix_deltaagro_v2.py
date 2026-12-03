# -*- coding: utf-8 -*-
"""deltaagro_duzeltilmis.arp -> duzeltilmis2: (1) kolon basliklarini PageHeader bandi ICINE tasi (band 253 iken basliklar Top 392-430'daydi),
(2) QRGtop/QRGbot caption'i bos + 2px cizgi, stray QRRL2/QRRR2 (Top 290) sil, (3) QRRowLine sil (band alt cizgisi yeter).
Kullanim: python fix_deltaagro_v2.py <girdi.arp> <cikti.arp>"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
from arp_rw import parse_arp, serialize, parse_bytes
from arp_dfm import DStr
F = 25.4/96*10
def setgeo(o,L,T,W,H):
    o.props["Left"]=L; o.props["Top"]=T; o.props["Width"]=W; o.props["Height"]=H
    o.props["Size.Values"]=[H*F, L*F, T*F, W*F]
reps=parse_arp(sys.argv[1]); r=reps[0]
bt=lambda b: str(b.get("BandType"))
ph=[b for b in r.children if bt(b)=="rbPageHeader"][0]
det=[b for b in r.children if bt(b)=="rbDetail"][0]
# (3) cift cizgi: QRRowLine sil
det.children=[c for c in det.children if c.name!="QRRowLine"]
# (1)(2) baslik blogu
SH=-(392-246)           # tum tablo basligi 146px yukari
ph.children=[c for c in ph.children if c.name not in ("QRRL2","QRRR2")]
for c in ph.children:
    n=c.name
    if n in ("QRGtop","QRGbot"):
        c.props["Caption"]=DStr("",6)
        setgeo(c,c.props["Left"],c.props["Top"]+SH,c.props["Width"],2)
    elif n.startswith("QRH"):
        setgeo(c,c.props["Left"],c.props["Top"]+SH,c.props["Width"],c.props["Height"])
newH=428+SH+4     # QRGbot alti
ph.props["Height"]=newH; ph.props["Size.Values"]=[newH*F, ph.props["Width"]*F]
dH=newH-253   # asagidaki bantlarin tasarim Top degerlerini kaydir (Wolvox akista zaten yeniden hesaplar)
for b in r.children:
    if b.cls=="TQRBand" and bt(b) in ("rbTitle","rbDetail","rbSummary","rbColumnHeader","rbPageFooter") and "Top" in b.props:
        b.props["Top"]=b.props["Top"]+dH
data=serialize(reps); open(sys.argv[2],"wb").write(data)
r2=parse_bytes(data)
print("OK",len(data),"kuyruk00=",data[-1]==0,"nesne=",sum(1 for _ in r2[0].walk()),"phH",newH)
