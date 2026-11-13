# -*- coding: utf-8 -*-
# Fis Faturalandirma (TF_ServisFaturalandirF): "TEK KALEM" = DOGRUDAN AKSIYON BUTONU (toggle/mod YOK).
#   - Iptal (AsWinButton2) SAGINA buton-gorunumlu TPanel ('pnlTekKalem', caption 'TEK KALEM') eklenir.
#     AsWinButton2 SADECE konum+parent capasi olarak OKUNUR; Iptal'in davranisi DEGISMEZ.
#   - pnlTekKalem.OnClick -> DoTekKalem: gTek bayragini GECICI acar, native 'Faturalandir' aksiyonunu
#     (ExecEvent OnExecute) calistirir, sonra gTek'i kapatir. Yani TEK KALEM'e basinca tek-satir faturalanir.
#   - Normal 'Faturalandir' butonu AYNEN kalir: gTek kapali oldugu icin Hr_FirstGated indirgemez -> normal fatura.
#   - Hr_Q.AfterOpen -> Hr_FirstGated: gTek ACIKKEN (yani yalniz DoTekKalem sirasinda) fisi tek satira indirir
#     (ilk stok satiri; tutar = SERVIS genel toplami). gTek kapaliyken sadece filtreyi sifirlar.
# DB'ye YAZMAZ (bellekte Edit; POST'u native faturalandirma yapar). Lisanssiz. Modal YOK.
#
# AFTER-FORMAT KURALI: motor AfterScript sonuna 'End;' ekler -> AFTER sonuna dis end KOYMA; if govdesini begin/end sar.
# BUTON SINIFI: formun kendi buton sinifi TsBitBtnAS ile olusturulur -> native butonlarla (Iptal/Faturalandir)
# BIREBIR AYNI gorunur (skin otomatik). Class List'te kayitli oldugu icin derlenir; create AV verirse import'ta
# hata alinir, o durumda stilli TPanel'e donulur (yedek plan).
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
"    DataSet.Filtered := False;\r\n"
"    if not gTek then Exit;\r\n"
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
# TEK KALEM butonu: gTek GECICI ac -> native Faturalandir aksiyonunu calistir -> gTek kapat.
"procedure DoTekKalem(Sender: TObject);\r\n"
"var frm, act, btn: TObject;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  act := TComponent(frm).FindComponent('Faturalandir');\r\n"       # native aksiyon (ACTIONS: Faturalandir)
"  btn := TComponent(frm).FindComponent('AsWinButton1');\r\n"       # native Faturalandir butonu (yedek yol)
"  gTek := True;\r\n"
"  try\r\n"
"    if act <> nil then ExecEvent(act, 'OnExecute', [_Pobject(act)])\r\n"   # aksiyonu normal calistigi gibi tetikle
"    else if btn <> nil then ExecEvent(btn, 'OnClick', [_Pobject(btn)]);\r\n"
"  except\r\n"
"  end;\r\n"
"  gTek := False;\r\n"
"end;"
)

# AFTER (OnActivate): buton-panel olustur (bir kez) + Hr_Q hook. SONDA dis 'end;' YOK (motor ekler).
AFTER = (
"var fb, btn: TObject;\r\n"
"begin\r\n"
"  if TComponent(Sender).FindComponent('btnTekKalem') = nil then\r\n"
"  begin\r\n"
"    fb := TComponent(Sender).FindComponent('AsWinButton2');\r\n"   # Iptal: SADECE konum+parent capasi (davranisi degismez)
"    if fb <> nil then\r\n"
"    begin\r\n"
"      btn := TsBitBtnAS.Create(TComponent(Sender));\r\n"           # native buton sinifi -> digerleriyle ayni gorunur
"      TControl(btn).Parent := TControl(fb).Parent;\r\n"
"      TComponent(btn).Name := 'btnTekKalem';\r\n"
"      TControl(btn).Width := TControl(fb).Width;\r\n"              # Iptal ile ayni boyut
"      TControl(btn).Height := TControl(fb).Height;\r\n"
"      TControl(btn).Top := TControl(fb).Top;\r\n"
"      TControl(btn).Left := TControl(fb).Left + TControl(fb).Width + 8;\r\n"   # Iptal'in SAGINA
"      try SetPropValue(btn, 'Caption', 'TEK KALEM'); except end;\r\n"
"      try SetPropValue(btn, 'Default', False); except end;\r\n"    # Enter bu butonu tetiklemesin
"      try SetPropValue(btn, 'Cancel', False); except end;\r\n"     # Esc bu butonu tetiklemesin
"      try SetPropValue(btn, 'ModalResult', 0); except end;\r\n"    # formu kapatmasin
"      try SetEventMethod(btn, 'OnClick', 'DoTekKalem'); except end;\r\n"
"    end;\r\n"
"  end;\r\n"
"  fb := TComponent(Sender).FindComponent('Hr_Q');\r\n"
"  if fb <> nil then\r\n"
"  begin\r\n"
"    try SetEventMethod(fb, 'AfterOpen', 'Hr_FirstGated'); except end;\r\n"
"  end;\r\n"
)

def build(out_path):
    wp.build_asspack2(
        TPL, out_path,
        paket_adi="Fis Faturalandirma - TEK KALEM aksiyon butonu (Iptal sagi)",
        after_script=AFTER, genel_script=GENEL,
        form_cls="TF_ServisFaturalandirF", event="OnActivate",
        description="Iptal'in sagina 'TEK KALEM' butonu; basinca fisi tek satir olarak faturalandirir. Normal Faturalandir aynen calisir. Iptal degismez.")
    return out_path

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "tekkalem_buton_aksiyon.asspack")
    build(out)
    xml = wp.decode_asspack(out)['xml']
    tpf = wp.paket_data_decode(re.search(r'<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]>', xml).group(1))
    def gs(n):
        i=tpf.find(n); j=tpf.find(b'\x0c',i); ln=struct.unpack_from('<i',tpf,j+1)[0]; return tpf[j+5:j+5+ln].decode('cp1254')
    a=gs(b'AfterScript'); g=gs(b'GENELSCRIPT')
    assert a.count("SetEventMethod")==2, "2 hook olmali (btn OnClick + Hr_Q AfterOpen)"
    assert "SetEventMethod(btn, 'OnClick', 'DoTekKalem')" in a, "buton DoTekKalem'e baglanmali"
    assert "SetEventMethod(fb, 'AfterOpen', 'Hr_FirstGated')" in a, "Hr_Q.AfterOpen hook olmali"
    assert "ExecEvent(act, 'OnExecute'" in g, "native Faturalandir aksiyonu calistirilmali"
    assert "gTek := True" in g and "gTek := False" in g, "gTek gecici acilip kapanmali"
    assert "TsBitBtnAS.Create" in a and "var gTek" in g
    assert not wp.extract_license(out)[0], "lisanssiz olmali"
    print("OK:", out)
