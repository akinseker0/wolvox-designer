# -*- coding: utf-8 -*-
"""Tam-sayfa .arp RENKLI render (PIL). Band cocuklari band.Top+child.Top; kok-cocuklar mutlak Top.
Kullanim: python full_preview.py <arp> <cikti_png>"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview")
from arp_rw import parse_arp
from arp_dfm import Ident
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO

ARP = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\Akın\Desktop\leventteklif_renkli.arp"
OUT = sys.argv[2] if len(sys.argv) > 2 else r"C:\Temp\claude\a8acace2cbff77d8\4caa69fa-08a8-403c-bbbb-ab61202b82cb\scratchpad\full_preview.png"
S = 2
r = parse_arp(ARP)[0]
PW = r.geti("Width", 794)
PH = r.geti("Height", 1123) or 1123

NAMED = {"clWhite":(255,255,255),"clBlack":(0,0,0),"clWindowText":(0,0,0),
         "clWindow":(255,255,255),"clGray":(128,128,128),"clSilver":(192,192,192),"clMoneyGreen":(0,128,0)}
def col(v,d=(0,0,0)):
    if v is None: return d
    if isinstance(v,(Ident,str)) and not isinstance(v,bool):
        s=str(v)
        if s in NAMED: return NAMED[s]
        try: v=int(s)
        except: return d
    try: n=int(v)
    except: return d
    if n<0: return d
    return (n&255,(n>>8)&255,(n>>16)&255)
_fc={}
def font(px,bold):
    px=max(7,int(px*S)); key=(px,bold)
    if key in _fc: return _fc[key]
    for nm in (["tahomabd.ttf","arialbd.ttf"] if bold else ["tahoma.ttf","arial.ttf"]):
        try: _fc[key]=ImageFont.truetype(r"C:\Windows\Fonts\%s"%nm,px); return _fc[key]
        except: pass
    _fc[key]=ImageFont.load_default(); return _fc[key]

im=Image.new("RGB",(PW*S,PH*S),(255,255,255)); d=ImageDraw.Draw(im)
def draw_obj(o, ox, oy):
    L=o.geti("Left")+ox; T=o.geti("Top")+oy; w=o.geti("Width"); h=o.geti("Height")
    if o.cls in ("TQRImage","TQRGrImage","TQRDBImage"):
        bd=o.get("Picture.Data")
        if bd:
            b=bytes(bd); n=b[0]; dl=int.from_bytes(b[1+n:5+n],"little"); raw=b[5+n:5+n+dl]
            try:
                pic=Image.open(BytesIO(raw)).convert("RGB").resize((max(1,w*S),max(1,h*S)))
                im.paste(pic,(L*S,T*S))
            except Exception as e:
                d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],outline=(255,0,0))
        return
    if o.cls=="TQRShape":
        shp=o.gets("Shape"); fill=col(o.get("Brush.Color"),(0,0,0))
        if "Vert" in shp: d.line([L*S,T*S,L*S,(T+h)*S],fill=fill,width=S)
        elif "Horiz" in shp or h<=1: d.line([L*S,T*S,(L+w)*S,T*S],fill=fill,width=S)
        else: d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],fill=fill)
        return
    if o.get("Transparent") is False:
        d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],fill=col(o.get("Color"),(255,255,255)))
    # Frame.Draw* kenarliklari
    fcf=col(o.get("Frame.Color"),(0,0,0))
    if o.get("Frame.DrawTop"):    d.line([L*S,T*S,(L+w)*S,T*S],fill=fcf,width=S)
    if o.get("Frame.DrawBottom"): d.line([L*S,(T+h)*S,(L+w)*S,(T+h)*S],fill=fcf,width=S)
    if o.get("Frame.DrawLeft"):   d.line([L*S,T*S,L*S,(T+h)*S],fill=fcf,width=S)
    if o.get("Frame.DrawRight"):  d.line([(L+w)*S,T*S,(L+w)*S,(T+h)*S],fill=fcf,width=S)
    fh=o.get("Font.Height"); px=abs(int(fh)) if fh else int((o.get("FontSize") or 8)*1.333)
    f=font(px,"fsBold" in (o.get("Font.Style") or ()))
    fc=col(o.get("Font.Color"),(0,0,0))
    if o.cls=="TQRLabel": txt=o.gets("Caption")
    elif o.cls=="TQRDBText": txt="["+o.gets("DataField").split(".")[-1]+"]";
    elif o.cls=="TQRExpr": txt="{"+o.gets("Expression")[:22]+"}"
    elif o.cls=="TQRSysData": txt="<No>"
    else: return
    if o.cls in ("TQRDBText","TQRExpr","TQRSysData") and o.get("Font.Color") is None: fc=(10,102,194)
    txt=str(txt).replace("\r"," ").replace("\n"," ")
    al=o.gets("Alignment"); tx=L*S+2
    try: tw=d.textlength(txt,font=f)
    except: tw=0
    if "Right" in al: tx=(L+w)*S-tw-2
    elif "Center" in al: tx=L*S+(w*S-tw)//2
    d.text((tx,T*S+1),txt,font=f,fill=fc)

# bantlar + kok-cocuklar
for o in r.children:
    bt=o.gets("BandType")
    if bt:  # band: once zemin, sonra cocuklar (band.Top + child.Top)
        bL=o.geti("Left"); bT=o.geti("Top"); bw=o.geti("Width"); bh=o.geti("Height")
        d.rectangle([bL*S,bT*S,(bL+bw)*S,(bT+bh)*S],outline=(220,220,220))
        for c in o.children: draw_obj(c,bL,bT)
    else:   # loose kok-cocuk: mutlak
        draw_obj(o,0,0)
im.save(OUT); print("PNG:",OUT,im.size)
