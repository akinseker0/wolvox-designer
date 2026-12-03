# -*- coding: utf-8 -*-
"""Cok-sayfa AKIS onizlemesi: detay bandini N kez akitir, her sayfada
page-header + page-footer tekrar, summary son detaydan sonra (keep=False ise boluner).
Kullanim: python flow_preview.py <arp> <cikti_png> <N>"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview")
from arp_rw import parse_arp
from arp_dfm import Ident
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO

ARP = sys.argv[1]
OUT = sys.argv[2]
N   = int(sys.argv[3]) if len(sys.argv)>3 else 20
S=2
r=parse_arp(ARP)[0]
PW=r.geti("Width",794); PH=r.geti("Height",1114) or 1114

NAMED={"clWhite":(255,255,255),"clBlack":(0,0,0),"clWindowText":(0,0,0),"clWindow":(255,255,255),
       "clGray":(128,128,128),"clSilver":(192,192,192),"clMoneyGreen":(0,128,0)}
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

# bantlari ayikla
bands={"ph":None,"det":None,"summ":None,"foot":None}
loose=[]
for o in r.children:
    bt=o.gets("BandType")
    if bt=="rbPageHeader": bands["ph"]=o
    elif bt=="rbDetail": bands["det"]=o
    elif bt=="rbSummary": bands["summ"]=o
    elif bt=="rbPageFooter": bands["foot"]=o
    elif bt=="rbColumnHeader": bands["ch"]=o
ph,det,summ,foot=bands["ph"],bands["det"],bands["summ"],bands["foot"]
ch=bands.get("ch")
HH=ph.geti("Height") if ph else 0
DH=det.geti("Height") if det else 20
SH=summ.geti("Height") if summ else 0
FH=foot.geti("Height") if foot else 0
keep = bool(summ.get("KeepOnOnePage")) if summ else False
if len(sys.argv)>4: keep = sys.argv[4].lower() in ("1","true","keep","yes")
CHH = ch.geti("Height") if ch else 0
content_top = (ch.geti("Top")+CHH+2) if ch else ((ph.geti("Top")+HH+2) if ph else 20)
content_bot = PH - FH - 4

def draw_obj(d,im,o,ox,oy):
    L=o.geti("Left")+ox; T=o.geti("Top")+oy; w=o.geti("Width"); h=o.geti("Height")
    if o.cls in ("TQRImage","TQRGrImage","TQRDBImage"):
        bd=o.get("Picture.Data")
        if bd:
            b=bytes(bd); n=b[0]; dl=int.from_bytes(b[1+n:5+n],"little"); raw=b[5+n:5+n+dl]
            try:
                pic=Image.open(BytesIO(raw)).convert("RGB").resize((max(1,w*S),max(1,h*S))); im.paste(pic,(L*S,T*S))
            except Exception: d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],outline=(255,0,0))
        return
    if o.cls=="TQRShape":
        shp=o.gets("Shape"); fill=col(o.get("Brush.Color"),(0,0,0))
        if "Vert" in shp: d.line([L*S,T*S,L*S,(T+h)*S],fill=fill,width=S)
        elif "Horiz" in shp or h<=1: d.line([L*S,T*S,(L+w)*S,T*S],fill=fill,width=S)
        else: d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],fill=fill)
        return
    if o.get("Transparent") is False:
        d.rectangle([L*S,T*S,(L+w)*S,(T+h)*S],fill=col(o.get("Color"),(255,255,255)))
    fcf=col(o.get("Frame.Color"),(0,0,0))
    if o.get("Frame.DrawTop"):    d.line([L*S,T*S,(L+w)*S,T*S],fill=fcf,width=S)
    if o.get("Frame.DrawBottom"): d.line([L*S,(T+h)*S,(L+w)*S,(T+h)*S],fill=fcf,width=S)
    if o.get("Frame.DrawLeft"):   d.line([L*S,T*S,L*S,(T+h)*S],fill=fcf,width=S)
    if o.get("Frame.DrawRight"):  d.line([(L+w)*S,T*S,(L+w)*S,(T+h)*S],fill=fcf,width=S)
    fh=o.get("Font.Height"); px=abs(int(fh)) if fh else int((o.get("FontSize") or 8)*1.333)
    f=font(px,"fsBold" in (o.get("Font.Style") or ()))
    fc=col(o.get("Font.Color"),(0,0,0))
    if o.cls=="TQRLabel": txt=o.gets("Caption")
    elif o.cls=="TQRDBText": txt="["+o.gets("DataField").split(".")[-1]+"]"
    elif o.cls=="TQRExpr": txt="{"+o.gets("Expression")[:18]+"}"
    elif o.cls=="TQRSysData": txt="satir"
    else: return
    txt=str(txt).replace("\r"," ").replace("\n"," ")
    al=o.gets("Alignment"); tx=L*S+2
    try: tw=d.textlength(txt,font=f)
    except: tw=0
    if "Right" in al: tx=(L+w)*S-tw-2
    elif "Center" in al: tx=L*S+(w*S-tw)//2
    d.text((tx,T*S+1),txt,font=f,fill=fc)

def draw_band(d,im,band,y):
    if not band: return
    bL=band.geti("Left")
    for c in band.children: draw_obj(d,im,c,bL, y)  # band origin=y; draw_obj child.Top'u ekler

# --- sayfalama ---
# her sayfa: (detay y-listesi, summary parcalari [(child,abs_y)], footer?)
pages=[]; cur=[]; y=content_top
for i in range(N):
    if y+DH>content_bot:
        pages.append(("det",cur)); cur=[]; y=content_top
    cur.append(y); y+=DH
pages.append(("det",cur))  # son detay sayfasi (summary ekleyecegiz)
# summary yerlesimi (son sayfanin devamina)
summ_children=summ.children if summ else []
# summary toplam yuksekligi
def summ_h():
    mx=0
    for c in summ_children: mx=max(mx,c.geti("Top")+c.geti("Height"))
    return mx
SHc=summ_h()
sy=y  # son detaydan sonraki y
sum_parts=[]  # (child, abs_y, page_index_offset)
# keep=True ve sigmiyorsa yeni sayfa
pageplan=[p[1] for p in pages]  # detay y listeleri per page
last_page_idx=len(pageplan)-1
sum_pageadds=[[] for _ in pageplan]  # summary children per existing page
extra_pages=[]
if keep and sy+SHc>content_bot:
    # komple yeni sayfaya
    extra_pages.append([(c, content_top+c.geti("Top")) for c in summ_children]);
else:
    base=sy; cur_list=sum_pageadds[last_page_idx]; off=base
    for c in summ_children:
        ay=off+c.geti("Top")
        if ay+c.geti("Height")>content_bot and not keep:
            # yeni sayfaya kaydir
            extra_pages.append([]); off=content_top - c.geti("Top")  # bu child content_top'ta baslasin
            ay=off+c.geti("Top")
            extra_pages[-1].append((c,ay))
        elif ay+c.geti("Height")>content_bot and keep:
            extra_pages.append([(cc, content_top+cc.geti("Top")) for cc in summ_children]);
            sum_pageadds[last_page_idx]=[]; break
        else:
            if extra_pages: extra_pages[-1].append((c,ay))
            else: cur_list.append((c,ay))

# toplam sayfa sayisi
total_pages=len(pageplan)+len(extra_pages)
GAP=24
canvas=Image.new("RGB",(PW*S, (PH*S)*total_pages + GAP*(total_pages-1)),(235,235,235))
pi=0
def render_page(rows, summ_items):
    global pi
    page=Image.new("RGB",(PW*S,PH*S),(255,255,255)); d=ImageDraw.Draw(page)
    draw_band(d,page,ph,ph.geti("Top"))
    if ch: draw_band(d,page,ch,ch.geti("Top"))   # kolon basligi her sayfa
    for yy in rows: draw_band(d,page,det,yy)
    for (c,ay) in summ_items: draw_obj(d,page,c, summ.geti("Left"), ay-c.geti("Top"))
    draw_band(d,page,foot, content_bot+2)
    # sayfa no
    dd=ImageDraw.Draw(page); dd.text((PW*S-70,PH*S-20),"sf %d/%d"%(pi+1,total_pages),font=font(8,True),fill=(150,150,150))
    canvas.paste(page,(0, pi*(PH*S+GAP))); pi+=1

for idx,rows in enumerate(pageplan):
    render_page(rows, sum_pageadds[idx] if idx<len(sum_pageadds) else [])
for items in extra_pages:
    render_page([], items)
canvas.save(OUT)
print("PNG:",OUT,canvas.size,"| sayfa=",total_pages,"keep=",keep,"detayH=",DH,"satir/sayfa~",(content_bot-content_top)//DH)
