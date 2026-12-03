# -*- coding: utf-8 -*-
"""deltaagro.arp duzeltme: (1) her detay satiri altina sabit cizgi, (2) toplamlara TEKLIF.DOVIZ_BIRIMI (DB'den).
Kullanim: python fix_deltaagro_cizgi_doviz.py <girdi.arp> <cikti.arp>"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
from arp_rw import parse_arp, serialize, parse_bytes
from arp_dfm import DfmObj, Ident, DStr
F = 25.4/96*10
def clone(src,name):
    o=DfmObj(src.cls,name)
    for k,v in src.props.items(): o.props[k]=list(v) if isinstance(v,list) else v
    return o
def setgeo(o,L,T,W,H):
    o.props["Left"]=L; o.props["Top"]=T; o.props["Width"]=W; o.props["Height"]=H
    o.props["Size.Values"]=[H*F, L*F, T*F, W*F]

reps=parse_arp(sys.argv[1]); r=reps[0]
bt=lambda b: str(b.get("BandType"))
det=[b for b in r.children if bt(b)=="rbDetail"][0]
summ=[b for b in r.children if bt(b)=="rbSummary"][0]

# ---- 1) detay: sabit satir yuksekligi (80mm/16 satir = 5mm = ~19px) + cizgi ----
H=19
det.props["Height"]=H; det.props["Size.Values"]=[H*F, det.props["Width"]*F]
det.props["Frame.DrawBottom"]=True; det.props["Frame.Color"]=Ident("clSilver")
for c in det.children:
    if c.props.get("Top")==4: setgeo(c,c.props["Left"],2,c.props["Width"],15)
tpl=[c for c in summ.children if c.cls=="TQRLabel"][0]
ln=clone(tpl,"QRRowLine"); ln.props["Caption"]=DStr(" ",6)
setgeo(ln,0,0,775,H)
for k in ("Frame.DrawTop","Frame.DrawLeft","Frame.DrawRight"): ln.props[k]=False
ln.props["Frame.DrawBottom"]=True; ln.props["Frame.Color"]=Ident("clSilver")
ln.props["Transparent"]=True
det.children.insert(0,ln)   # ilk cocuk: yazilar ustte kalir

# ---- 2) toplamlara doviz birimi (TEKLIF.DOVIZ_BIRIMI) ----
new=[]
for c in summ.children:
    h=c.props.get("Hint") or ""
    if c.cls=="TQRDBText" and "DATASET=TEKLIF" in h and c.name.startswith("QRTV"):
        i=c.name[4:]
        L=c.props["Left"]; T=c.props["Top"]; Hh=c.props["Height"]
        setgeo(c,L,T,108,Hh)                       # deger 625..733
        d=clone(c,"QRTD"+i)
        d.props["Hint"]=DStr("DATASET=TEKLIF\r\nGRUPADI=TEKLIF\r\nDATAFIELD=DOVIZ_BIRIMI\r\n",6)
        d.props["DataField"]=DStr("TEKLIF.DOVIZ_BIRIMI",6)
        d.props["Alignment"]=Ident("taLeftJustify")
        setgeo(d,736,T,33,Hh)
        new.append(d)
summ.children.extend(new)

data=serialize(reps); open(sys.argv[2],"wb").write(data)
r2=parse_bytes(data)
print("OK",len(data),"kuyruk00=",data[-1]==0,"nesne=",sum(1 for _ in r2[0].walk()),"eklenen doviz=",len(new))
