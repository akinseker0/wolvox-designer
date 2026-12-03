# -*- coding: utf-8 -*-
"""leventteklif_bg(.arp) : ust SUSLEME tek BMP arka plan olarak GOMULUR (TQRImage),
canli alanlar ustune bindirilir. Taban = calisan HSD teklif; band yapisi KORUNUR.
Logo HARIC (kullanici sonra ekler). Sade + renkli iki cikti.
  - Kose aksani (siyah + turuncu egik serit) = vektorle cizilemez -> BMP
  - Gomme formati GARANTILI: TBitmap (stok raporlar sadece bunu kullanir)
Cikti: Masaustu\\leventteklif_bg.arp (sade) + leventteklif_bg_renkli.arp (renkli)"""
import sys, io
sys.stdout.reconfigure(encoding="utf-8")
AP = r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview"
sys.path.insert(0, AP)
from arp_rw import parse_arp, serialize, parse_bytes
from arp_dfm import DfmObj, Ident, DStr, DSet, Binary, VT_STRING, VT_LSTRING, VT_WSTRING
from PIL import Image, ImageDraw

BASE = r"C:\Users\Akın\Desktop\teklif dahil.arp"
F = 25.4/96*10
ORANGE=24831; CREAM=14152444

BRAND = {
 'HSD Elektrik Mühendislik Otomasyon Güç Sistemleri Proje Taahhüt İthalat İhracat San.Ve Tic.Ltd.Şti.':
    'LEVENT AYD.ELEKTRİK TİC. LTD ŞTİ',
 'FİYAT TEKLİFİ': 'TEKLİF FORMU',
 'Talebiniz doğrultusunda hazırladığımız teklifimiz aşağıda bilginize sunulmaktadır. Teklifimizin firmanız açısından uygun olduğunu ümit eder sizlere çalışmalarınızda başarılar dileriz.':
    'Firmamıza gösterdiğiniz ilgi için teşekkür ederiz. Talebiniz doğrultusunda hazırladığımız fiyat teklifimizi bilgilerinize sunar, iyi çalışmalar dileriz.',
}
def brand(r):
    for o in r.walk():
        v = o.props.get("Caption")
        if isinstance(v, str) and str(v) in BRAND:
            nv = BRAND[str(v)]; vt = getattr(v, "vt", None)
            if vt in (VT_STRING, VT_LSTRING) and not nv.isascii(): vt = VT_WSTRING
            o.props["Caption"] = DStr(nv, vt)

def load():
    reps = parse_arp(BASE); r = reps[0]
    idx = {}
    def mp(o):
        idx[o.name] = o
        for c in o.children: mp(c)
    mp(r)
    return reps, r, idx

def setgeo(o, L=None,T=None,W=None,H=None):
    if L is not None: o.props["Left"]=L
    if T is not None: o.props["Top"]=T
    if W is not None: o.props["Width"]=W
    if H is not None: o.props["Height"]=H
    L=o.props.get("Left",0); T=o.props.get("Top",0); W=o.props.get("Width",0); H=o.props.get("Height",0)
    o.props["Size.Values"]=[H*F, L*F, T*F, W*F]
def band_h(o,H):
    o.props["Height"]=H; o.props["Size.Values"]=[H*F, o.props.get("Width",0)*F]
def cap(o,s): o.props["Caption"]=DStr(s, 20 if not s.isascii() else 6)
def fld(o,df): o.props["DataField"]=DStr(df,6)
def expr(o,e): o.props["Expression"]=DStr(e,6)
def fcol(o,c): o.props["Font.Color"]=c
def fh(o,v): o.props["Font.Height"]=v
def bold(o,b=True): o.props["Font.Style"]=({"fsBold"} if b else set())
def align(o,a): o.props["Alignment"]=Ident(a)
def clone(src, name):
    o = DfmObj(src.cls, name)
    for k,v in src.props.items(): o.props[k] = list(v) if isinstance(v,list) else v
    return o

# ---------- ARKA PLAN BMP (band koordinatlari 0..BW x 0..BH) ----------
BW, BH = 775, 328          # page-header band olcusu
SS = 3                     # supersample (kenar yumusatma)
def header_bmp(colored):
    W,H = BW*SS, BH*SS
    im = Image.new("RGB",(W,H),(255,255,255)); d=ImageDraw.Draw(im)
    def S(x): return int(x*SS)
    BLACK=(0,0,0); SILVER=(205,205,205)
    orange=(255,96,0) if colored else (70,70,70)
    cream =(252,242,228) if colored else (245,245,245)
    bar   =(255,96,0) if colored else (110,110,110)
    # --- SAYFA BOYU ust serit: siyah sol blok + egik beyaz bosluk + turuncu sag bant (sayfa kenarina kadar) ---
    d.polygon([(S(210),S(0)),(S(BW),S(0)),(S(BW),S(46)),(S(155),S(46))], fill=orange)   # sag turuncu bant (tam genislik)
    d.polygon([(S(0),S(0)),(S(185),S(0)),(S(130),S(46)),(S(0),S(46))], fill=BLACK)       # sol siyah blok (egik sag kenar; beyaz bosluk ortada)
    # --- logo alti ayrac cizgisi ---
    d.rectangle([S(20),S(131),S(769),S(133)], fill=SILVER)
    # --- giris kutusu (krem) + sol dikey aksan ---
    d.rectangle([S(20),S(232),S(770),S(257)], fill=cream)
    d.rectangle([S(13),S(230),S(18),S(258)], fill=bar)
    # --- kolon basligi satiri: acik gri zemin (PDF #F0F0F0), cizgi yok ---
    d.rectangle([S(0),S(301),S(772),S(327)], fill=(240,240,240))
    im = im.resize((BW, BH), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf,"BMP"); return buf.getvalue()

def mk_image(bmp, name):
    o = DfmObj("TQRImage", name)
    blob = b"\x07TBitmap" + len(bmp).to_bytes(4,"little") + bmp
    o.props["Left"]=0; o.props["Top"]=0; o.props["Width"]=BW; o.props["Height"]=BH
    o.props["Size.Values"]=[BH*F, 0.0, 0.0, BW*F]
    for k in ("Frame.DrawTop","Frame.DrawBottom","Frame.DrawLeft","Frame.DrawRight"):
        o.props[k]=False
    o.props["Picture.Data"]=Binary(blob)
    o.props["Stretch"]=True
    return o

def build(colored):
    reps, r, idx = load()
    brand(r)
    O = lambda n: idx[n]
    ph = O("PageHeaderBand1"); det = O("DetailBand1")
    lbl_tmpl = clone(O("QRLabel4"), "_t")

    rm = {"QRLabel1","QRLabel2","QRLabel6","QRLabel31","QRLabel3","QRDBText3",
          "QRLabel4","QRLabel7","QRLabel29","QRDBText34","QRDBText7","QRDBText22",
          "QRDBText14","QRDBText15","QRDBText16","QRDBText20","QRLabel60",
          "QRLabel9","QRLabel19","QRLabel32","QRLabel30","QRLabel47","QRLabel68",
          "QRShape1","QRShape6","QRDBText12","QRDBText2","QRLabel36","QRLabel39",
          "QRLabel41"}
    def prune(o):
        o.children = [c for c in o.children if c.name not in rm]
        for c in o.children: prune(c)
    prune(r)

    # ---- ARKA PLAN GORSELI (band'in ILK cocugu = en altta) ----
    bg = mk_image(header_bmp(colored), "QRBg")
    ph.children.insert(0, bg)

    # ---- LOGO ALANI: bos birak (kullanici sonra ekler) ----
    lg=O("QRLabel23"); cap(lg,""); setgeo(lg,40,66,360,34)
    # ---- BASLIK ----
    tt=O("QRLabel5"); cap(tt,"TEKLİF FORMU"); setgeo(tt,495,66,275,30); fh(tt,-22); bold(tt); align(tt,"taRightJustify")

    # ---- SOL BLOK ----
    def L(name,text,T,bld=True,W=72):
        o=clone(lbl_tmpl,name); cap(o,text); setgeo(o,20,T,W,16); bold(o,bld); align(o,"taLeftJustify"); fh(o,-11); fcol(o,Ident("clBlack")); ph.children.append(o); return o
    L("QRLblGonderen","Gönderen :",152)
    gv=clone(lbl_tmpl,"QRLblGonderenV"); cap(gv,"LEVENT AYD.ELEKTRİK TİC. LTD ŞTİ"); setgeo(gv,96,152,300,16); bold(gv,False); align(gv,"taLeftJustify"); fh(gv,-11); fcol(gv,Ident("clBlack")); ph.children.append(gv)
    ad=O("QRLabel43"); cap(ad,"Adres : MURATPAŞA MAH. 605 SK. NO:7  MURATPAŞA / ANTALYA"); setgeo(ad,20,174,400,16); fh(ad,-11); fcol(ad,Ident("clBlack")); bold(ad,False)
    il=O("QRLabel44"); cap(il,"İletişim : +90 242 344 20 41-51"); setgeo(il,20,196,420,16); fh(il,-11); fcol(il,Ident("clBlack")); bold(il,False)

    # ---- SAG BLOK ----
    def RL(name,text,T):
        o=clone(lbl_tmpl,name); cap(o,text); setgeo(o,490,T,88,16); bold(o); align(o,"taLeftJustify"); fh(o,-11); fcol(o,Ident("clBlack")); ph.children.append(o); return o
    RL("QRLblAlacak","Alacak Olan :",152)
    un=O("QRDBText1"); setgeo(un,582,152,193,18); fh(un,-11); bold(un,False); un.props["Transparent"]=True; fcol(un,Ident("clBlack"))
    RL("QRLblTarih","Tarih :",174)
    t6=O("QRDBText6"); setgeo(t6,582,174,150,18); fh(t6,-11); t6.props["Transparent"]=True; fcol(t6,Ident("clBlack"))
    RL("QRLblTNo","Teklif No :",196)
    t5=O("QRDBText5"); setgeo(t5,582,196,150,18); fh(t5,-11); t5.props["Transparent"]=True; fcol(t5,Ident("clBlack"))

    # ---- GIRIS metni (kutu goruntude; label saydam) ----
    intro=O("QRLabel57"); setgeo(intro,24,234,742,22); fh(intro,-11); fcol(intro,Ident("clBlack")); intro.props["Transparent"]=True; bold(intro,False)

    # ---- BASLIK SATIRI yazilari (cizgiler goruntude) ----
    def hdr(name,text,Lx,Wx,al):
        o=O(name); cap(o,text); setgeo(o,Lx,309,Wx,15); bold(o); fh(o,-11); fcol(o,Ident("clBlack")); align(o,al)
    hdr("QRLabel63","No",10,36,"taCenter")
    hdr("QRLabel64","Ürün",60,220,"taLeftJustify")
    tesl=clone(lbl_tmpl,"QRLblTeslim"); cap(tesl,"Teslim"); setgeo(tesl,405,309,70,15); bold(tesl); fh(tesl,-11); fcol(tesl,Ident("clBlack")); align(tesl,"taCenter"); ph.children.append(tesl)
    hdr("QRLabel73","Miktar / Birim",448,112,"taCenter")
    hdr("QRLabel69","Birim Fiyat",572,92,"taRightJustify")
    hdr("QRLabel74","Brüt Tutar",672,102,"taRightJustify")

    # ---- DETAY ----
    band_h(det,34)
    no=O("QRSysData1"); setgeo(no,8,2,38,16); align(no,"taCenter")
    a1=O("QRDBText9"); setgeo(a1,60,1,345,16); fh(a1,-11)
    kd=O("QRDBText8"); setgeo(kd,60,18,345,13); fh(kd,-9); fcol(kd,Ident("clGray"))
    mk=O("QRDBText32"); setgeo(mk,446,3,62,16); align(mk,"taRightJustify")
    br=O("QRDBText33"); setgeo(br,514,3,46,16); align(br,"taLeftJustify")
    bf=O("QRDBText11"); fld(bf,"TEKLIFHR.KPB_FIYATI"); setgeo(bf,572,3,92,16); align(bf,"taRightJustify")
    bt=O("QRExpr1"); expr(bt,"MIKTARI_2*KPB_FIYATI"); setgeo(bt,672,3,102,16); align(bt,"taRightJustify")
    # detay alt ince ayrac
    sep=clone(O("QRSysData1"),"_x")  # dummy avoid; build line via shape clone from existing shape? none left
    # (ayirici cizgi atlanabilir; sade tutuldu)

    # ============ BAND YAPISI: detay bitince 1 kez SUMMARY + her sayfa PAGE FOOTER ============
    # (sabit konum DEGIL: grid uzayip sayfa tasinca toplam/sartlar son detayin arkasindan, footer her sayfa altinda)
    GRAY=15132390  # (230,230,230) acik gri bar zemini
    # eski serbest toplam bilesenlerini kokten cikar (band'e tasiniyor)
    r.children = [c for c in r.children if c.name not in ("QRDBText27","QRLabel28")]

    def make_band(name, bandtype, H, Top, keep=False):
        bd = clone(O("DetailBand1"), name); bd.children=[]
        bd.props["BandType"]=Ident(bandtype)
        bd.props["Left"]=15; bd.props["Top"]=Top; bd.props["Width"]=775; bd.props["Height"]=H
        bd.props["Size.Values"]=[H*F, 775*F]
        bd.props["AlignToBottom"]=False; bd.props["KeepOnOnePage"]=keep
        bd.props["Color"]=Ident("clWhite"); bd.props["TransparentBand"]=False
        return bd
    def blabel(band,name,text,Lx,T,W,al="taLeftJustify",bld=False,fhh=-11,gray=False,top=False,hh=16):
        o=clone(lbl_tmpl,name); cap(o,text); setgeo(o,Lx,T,W,(20 if gray else hh))
        bold(o,bld); align(o,al); fh(o,fhh); fcol(o,Ident("clBlack"))
        o.props["Transparent"]=(not gray)
        if gray: o.props["Color"]=GRAY
        for fk in ("Frame.DrawTop","Frame.DrawBottom","Frame.DrawLeft","Frame.DrawRight"): o.props[fk]=False
        if top: o.props["Frame.DrawTop"]=True; o.props["Frame.Color"]=Ident("clBlack")
        band.children.append(o); return o
    def btotal(band,name,field,T,bld):
        o=clone(O("QRDBText27"),name)
        o.props["DataField"]=DStr("TEKLIF."+field,6)
        o.props["Hint"]=DStr("PRINTOPTION=1\r\nDATASET=TEKLIF\r\nGRUPADI=TEKLIF\r\nDATAFIELD=%s\r\n"%field,6)
        setgeo(o,600,T,169,18); align(o,"taRightJustify"); fh(o,-12); bold(o,bld)
        o.props["Transparent"]=True; fcol(o,Ident("clBlack"))
        for fk in ("Frame.DrawTop","Frame.DrawBottom","Frame.DrawLeft","Frame.DrawRight"): o.props[fk]=False
        band.children.append(o); return o

    # --- SUMMARY band (detaylar bitince 1 kez; bir arada kalsin) ---
    summ = make_band("SummaryLV","rbSummary",272,740,keep=False)
    # toplam kutusu (band-rel)
    blabel(summ,"QRLblAra","Ara Toplam",452,8,140,"taRightJustify",False,-11);  btotal(summ,"QRTotAra","TOPLAM_ARA_KPB",8,False)
    blabel(summ,"QRLblKdv","K.D.V.",452,30,140,"taRightJustify",False,-11);      btotal(summ,"QRTotKdv","TOPLAM_KDV_KPB",30,False)
    blabel(summ,"QRLblGenel","Genel Toplam",452,54,140,"taRightJustify",True,-12,top=True)
    btotal(summ,"QRTotGenel","TOPLAM_GENEL_KPB",54,True).props["Frame.DrawTop"]=True
    # gri bolum basliklari
    blabel(summ,"QRBarSart","   GENEL SATIŞ ŞARTLARIMIZ",0,96,395,"taLeftJustify",True,-11,gray=True)
    blabel(summ,"QRBarImza","   İMZA-KAŞE/ONAY",470,96,299,"taLeftJustify",True,-11,gray=True)
    # sartlar metni (statik)
    terms=[("Verilen Teklif :","Türk Lirası"),("Opsiyon :","Teklifimiz 1 iş günü geçerlidir."),
           ("Ödeme :","PEŞİN"),("Teklif Bütünlüğü :","Teklifimiz bütün olarak geçerlidir."),
           ("Teslim Şekli :",""),("Termin :","")]
    T=126
    for i,(k,v) in enumerate(terms):
        blabel(summ,"QRTrmK%d"%i,k,8,T,110,"taLeftJustify",True,-11)
        if v: blabel(summ,"QRTrmV%d"%i,v,120,T,380,"taLeftJustify",False,-11)
        T+=19
    blabel(summ,"QRTrmP1","Teklif Formu kaşe ve imzalı onaylanmadığı takdirde sipariş geçersizdir.",8,T+6,540,"taLeftJustify",False,-11)
    blabel(summ,"QRTrmP2","Sipariş onayından sonra sipariş miktarının değiştirilmesi veya iptali Levent Elektrik onayı ile mümkün olacaktır.",8,T+25,760,"taLeftJustify",False,-11)
    r.children.append(summ)

    # --- PAGE FOOTER band (her sayfa altinda) ---
    foot = make_band("FooterLV","rbPageFooter",26,1086)
    blabel(foot,"QRFooter","www.leventelektrik.biz",0,4,769,"taCenter",True,-11,top=True)
    r.children.append(foot)

    out = r"C:\Users\Akın\Desktop\leventteklif_bg_renkli.arp" if colored else r"C:\Users\Akın\Desktop\leventteklif_bg.arp"
    data = serialize(reps); open(out,"wb").write(data)
    n=sum(1 for _ in parse_bytes(data)[0].walk())
    print(("RENKLI " if colored else "SADE   ")+out, len(data),"bayt kuyruk00=",data[-1]==0,"parseOK nesne=",n)

build(False)
build(True)
