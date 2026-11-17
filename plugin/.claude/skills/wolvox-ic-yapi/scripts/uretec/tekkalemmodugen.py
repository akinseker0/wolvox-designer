# -*- coding: utf-8 -*-
# Fis Faturalandirma (TF_ServisFaturalandirF): IPTAL butonunu "TEK KALEM modu" anahtarina cevirir.
#   - Iptal (AsWinButton2) OnClick -> OnToggle: global gTek bayragini ac/kapat, buton yazisini guncelle.
#     (Iptal'in Kapat aksiyonu OnClick kancalaninca susar; ESC kisayolu hala formu kapatir.)
#   - Hr_Q.AfterOpen -> Hr_FirstGated: her acilista filtreyi SIFIRLA, sonra gTek ACIKsa fisi tek satira indir
#     (ilk stok satiri; tutar = SERVIS genel toplami). KAPALIyken dokunmaz -> native normal (toplu bozulmaz).
# Mod degisimi MODAL gostermez (modal grid coklu-secimini siler -> batch bozar); durum buton yazisinda.
# DB'ye YAZMAZ (bellekte Edit, POST yok). Lisanssiz.
#
# ONEMLI AFTER-FORMAT KURALI (bkz memory wolvox-script-engine-gotchas):
#   - Motor AfterScript sonuna otomatik 'End;' ekler -> AFTER'in sonuna KENDI dis end'ini KOYMA.
#   - 'if kosul then try...' derlenmez -> 'if kosul then begin try... except end; end;' diye sar.
# Tek pakette global + 2 yordam + AFTER'ta 2 SetEventMethod (Hr_Q.AfterOpen + Iptal.OnClick) DERLENIR+CALISIR
# (CANLI OK: 3+ fis, ON/OFF, ON->OFF temiz). Onceki "2 hook/global/Iptal olmaz" sonuclari AFTER-format
# hatasindan kaynakli YANLIS cikti.
import os, re, sys, struct

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp
TPL = os.path.join(WG, "template_buton.asspack")

GENEL = (
"var gTek: Boolean;\r\n\r\n"
"procedure Hr_FirstGated(DataSet: TDataSet);\r\n"
"var id, firstBL: string; q: TDataSet; sa, sk, sg: Extended;\r\n"
"begin\r\n"
"  try\r\n"
"    if DataSet.FindField('STOKKODU') = nil then Exit;\r\n"
"    DataSet.Filtered := False;\r\n"                       # her acilista eski filtreyi sifirla (ON->OFF bozulmasini onler)
"    if not gTek then Exit;\r\n"                           # KAPALI -> dokunma, native normal
"    DataSet.First;\r\n"
"    while (not DataSet.Eof) and (DataSet.FieldByName('STOKKODU').AsString = '') do DataSet.Next;\r\n"
"    if DataSet.Eof then begin DataSet.First; Exit; end;\r\n"
"    firstBL := DataSet.FieldByName('BLKODU').AsString;\r\n"
"    id := DataSet.FieldByName('BLMASKODU').AsString;\r\n"
"    sa := 0; sk := 0; sg := 0;\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT TOPLAM_ARA_KPB A, TOPLAM_KDV_KPB K, TOPLAM_GENEL_KPB G FROM SERVIS WHERE BLKODU=' + id);\r\n"
"    if (q <> nil) and (not q.IsEmpty) then begin sa := q.FieldByName('A').AsFloat; sk := q.FieldByName('K').AsFloat; sg := q.FieldByName('G').AsFloat; end;\r\n"
"    DataSet.Filter := 'BLKODU = ' + firstBL;\r\n"
"    DataSet.Filtered := True;\r\n"
"    DataSet.First;\r\n"
"    if sa > 0 then\r\n"
"    try\r\n"
"      DataSet.Edit;\r\n"
"      DataSet.FieldByName('MIKTARI').AsFloat := 1;\r\n"
"      DataSet.FieldByName('KPB_FIYATI').AsFloat := sa;\r\n"
"      DataSet.FieldByName('KPB_ARA_TUTAR').AsFloat := sa;\r\n"
"      if DataSet.FindField('KPB_TOPLAM_TUTAR') <> nil then DataSet.FieldByName('KPB_TOPLAM_TUTAR').AsFloat := sa;\r\n"
"      if DataSet.FindField('KDV_TUTARI') <> nil then DataSet.FieldByName('KDV_TUTARI').AsFloat := sk;\r\n"
"      if DataSet.FindField('KPB_KDVLI_TUTAR') <> nil then DataSet.FieldByName('KPB_KDVLI_TUTAR').AsFloat := sg;\r\n"
"    except end;\r\n"
"  except\r\n"
"  end;\r\n"
"end;\r\n\r\n"
"procedure OnToggle(Sender: TObject);\r\n"
"var B: TObject;\r\n"
"begin\r\n"
"  B := Sender;\r\n"
"  gTek := not gTek;\r\n"
"  try SetPropValue(B, 'ImageIndex', -1); except end;\r\n"       # ikonu kaldir (custom glyph): v7'de CANLI OK
"  try SetPropValue(B, 'Images', Null); except end;\r\n"
"  try SetPropValue(B, 'Glyph', Null); except end;\r\n"
"  try SetPropValue(B, 'NumGlyphs', 0); except end;\r\n"
"  try SetPropValue(B, 'Kind', 0); except end;\r\n"
"  if gTek then\r\n"
"  begin\r\n"
"    try SetPropValue(B, 'Caption', 'TEK KALEM: ACIK'); except end;\r\n"
"  end;\r\n"
"  if not gTek then\r\n"
"  begin\r\n"
"    try SetPropValue(B, 'Caption', 'TEK KALEM: KAPALI'); except end;\r\n"
"  end;\r\n"
"end;"
)

# AFTER: iki hook + baslangic buton yazisi. SONDA dis 'end;' YOK (motor ekler). if govdeleri begin/end sarili.
AFTER = (
"var ds, btn: TObject;\r\n"
"begin\r\n"
"  ds := TComponent(Sender).FindComponent('Hr_Q');\r\n"
"  if ds <> nil then\r\n"
"  begin\r\n"
"    try SetEventMethod(ds, 'AfterOpen', 'Hr_FirstGated'); except end;\r\n"
"  end;\r\n"
"  btn := TComponent(Sender).FindComponent('AsWinButton2');\r\n"
"  if btn <> nil then\r\n"
"  begin\r\n"
"    try SetEventMethod(btn, 'OnClick', 'OnToggle'); except end;\r\n"
"    try SetPropValue(btn, 'ImageIndex', -1); except end;\r\n"     # ikonu kaldir (custom glyph): v7'de CANLI OK
"    try SetPropValue(btn, 'Images', Null); except end;\r\n"
"    try SetPropValue(btn, 'Glyph', Null); except end;\r\n"
"    try SetPropValue(btn, 'NumGlyphs', 0); except end;\r\n"
"    try SetPropValue(btn, 'Kind', 0); except end;\r\n"
"    try SetPropValue(btn, 'Caption', 'TEK KALEM: KAPALI'); except end;\r\n"
"  end;\r\n"
)

def build(out_path):
    wp.build_asspack2(
        TPL, out_path,
        paket_adi="Fis Faturalandirma - Tek Kalem modu (Iptal butonu)",
        after_script=AFTER, genel_script=GENEL,
        form_cls="TF_ServisFaturalandirF", event="OnActivate",
        description="Iptal butonu tek kalem modunu acar/kapatir (yazisi gosterir); Faturalandir moda gore normal ya da tek kalem keser. Toplu secimde calisir.")
    return out_path

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "iptal_tek_kalem_modu.asspack")
    build(out)
    xml = wp.decode_asspack(out)['xml']
    tpf = wp.paket_data_decode(re.search(r'<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]>', xml).group(1))
    def gs(n):
        i=tpf.find(n); j=tpf.find(b'\x0c',i); ln=struct.unpack_from('<i',tpf,j+1)[0]; return tpf[j+5:j+5+ln].decode('cp1254')
    a=gs(b'AfterScript'); g=gs(b'GENELSCRIPT')
    assert a.count("SetEventMethod")==2 and "var gTek" in g and "MesajBilgi" not in g and not wp.extract_license(out)[0]
    print("OK:", out)
