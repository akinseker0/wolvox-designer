# -*- coding: utf-8 -*-
"""
satirfiyatgen.py — Servis fişinde SATIR BAŞINA yüzde ile fiyat değiştirme (toolbar butonları).

CANLI DOĞRULANDI (2026-11, TK_ServisF). Yalnız KANITLI primitifler: `ToolButtonAdd` (toolbar butonu),
`InputBox` (yüzde girişi), `GetParentForm`, gizli `TLabel` store, dataset `Edit/Post`.
  ⚠ Bu motorda TEdit (textbox), TButton (panel butonu) ve çalışma-anı skin sekmesi (TsTabSheet) ÇÖKER
    → inline textbox/sekme yapılamaz; o yüzden toolbar butonu + popup kullanılır (bkz §2 notları).
  - Fiyatı `ds.Edit; KPB_FIYATI := yeni; ds.Post` ile değiştir → Wolvox satır+fiş TOPLAMLARINI kendi
    yeniden hesaplar (CANLI doğrulandı; script API'de hazır recalc fonksiyonu yok, native mekanizma yeter).
  - "Satır %Fiyat": seçili satır (ServisHr_Ds mevcut kayıt) için popup'tan yüzde → fiyatı değiştir.
    Undo için eski fiyat (lblUndoBlk/lblUndoOld) + orijinal fiyat haritası (lblOrijMap) gizli label'da.
  - "Fiyat Geri Al": SON değişikliği geri alır. "Fiyat Sıfırla": TÜM değişiklikleri orijinaline döndürür.
  - İşlem sonrası MESAJ YOK (kullanıcı istedi); sadece hata/uyarı mesajları (geçersiz yüzde, satır yok).
  - Butonlar ikonlu (ToolBar1 ImageList): Değiştir=68(para), Geri Al=10, Sıfırla=295.
"""

_GENEL = (
"procedure FiyatDegistir(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; old: Extended; oran: Extended; s: String; la: TObject; key: String;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then begin MesajBilgi('Once gridden bir urun satiri secin', nil); Exit; end;\r\n"
"  old := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"  s := InputBox('Satir Fiyat %Degistir', ds.FieldByName('STOK_ADI').AsString + '   Fiyat: ' + FormatFloat('0.00', old) + Chr(13) + Chr(10) + 'Yuzde (10=artis, -5=azalis):', '');\r\n"
"  if s = '' then Exit;\r\n"
"  oran := StrToFloatDef(s, -99999);\r\n"
"  if oran = -99999 then begin MesajBilgi('Gecersiz yuzde: ' + s, nil); Exit; end;\r\n"
"  la := TComponent(frm).FindComponent('lblUndoBlk'); if la <> nil then TLabel(la).Caption := ds.FieldByName('BLKODU').AsString;\r\n"
"  la := TComponent(frm).FindComponent('lblUndoOld'); if la <> nil then TLabel(la).Caption := FormatFloat('0.######', old);\r\n"
"  la := TComponent(frm).FindComponent('lblOrijMap');\r\n"
"  if la <> nil then\r\n"
"  begin\r\n"
"    key := ';' + ds.FieldByName('BLKODU').AsString + '=';\r\n"
"    if Pos(key, ';' + TLabel(la).Caption) = 0 then\r\n"
"      TLabel(la).Caption := TLabel(la).Caption + ds.FieldByName('BLKODU').AsString + '=' + FormatFloat('0.######', old) + ';';\r\n"
"  end;\r\n"
"  ds.Edit;\r\n"
"  ds.FieldByName('KPB_FIYATI').AsFloat := old * (1 + oran / 100);\r\n"
"  ds.Post;\r\n"
"end;\r\n"
"procedure GeriAl(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; la: TObject; blk: String; oldp: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  la := TComponent(frm).FindComponent('lblUndoBlk');\r\n"
"  if (la = nil) or (TLabel(la).Caption = '') then begin MesajBilgi('Geri alinacak islem yok', nil); Exit; end;\r\n"
"  blk := TLabel(la).Caption;\r\n"
"  oldp := StrToFloatDef(TLabel(TComponent(frm).FindComponent('lblUndoOld')).Caption, -1);\r\n"
"  if oldp < 0 then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  ds.First;\r\n"
"  while not ds.Eof do\r\n"
"  begin\r\n"
"    if ds.FieldByName('BLKODU').AsString = blk then\r\n"
"    begin\r\n"
"      ds.Edit; ds.FieldByName('KPB_FIYATI').AsFloat := oldp; ds.Post;\r\n"
"      TLabel(la).Caption := '';\r\n"
"      Exit;\r\n"
"    end;\r\n"
"    ds.Next;\r\n"
"  end;\r\n"
"  MesajBilgi('Satir bulunamadi.', nil);\r\n"
"end;\r\n"
"procedure Sifirla(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; la: TObject; map: String; blk: String; seg: String; key: String; p: Integer; q: Integer; origp: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  la := TComponent(frm).FindComponent('lblOrijMap');\r\n"
"  if (la = nil) or (TLabel(la).Caption = '') then begin MesajBilgi('Sifirlanacak degisiklik yok', nil); Exit; end;\r\n"
"  map := TLabel(la).Caption;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  ds.First;\r\n"
"  while not ds.Eof do\r\n"
"  begin\r\n"
"    blk := ds.FieldByName('BLKODU').AsString;\r\n"
"    key := ';' + blk + '=';\r\n"
"    p := Pos(key, ';' + map);\r\n"
"    if p > 0 then\r\n"
"    begin\r\n"
"      seg := Copy(';' + map, p + Length(key), 30);\r\n"
"      q := Pos(';', seg); if q > 0 then seg := Copy(seg, 1, q - 1);\r\n"
"      origp := StrToFloatDef(seg, -1);\r\n"
"      if origp >= 0 then begin ds.Edit; ds.FieldByName('KPB_FIYATI').AsFloat := origp; ds.Post; end;\r\n"
"    end;\r\n"
"    ds.Next;\r\n"
"  end;\r\n"
"  TLabel(la).Caption := '';\r\n"
"  TLabel(TComponent(frm).FindComponent('lblUndoBlk')).Caption := '';\r\n"
"end;"
)


def _after(toolbar, ico_deg, ico_geri, ico_sifir):
    # f-string: literal % ('Satir %Fiyat') korunur; {..} ile indeksler yazilir.
    return (
        "var tb: TObject; b: TObject; lx: TObject;\r\n"
        "begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        "  if tb = nil then Exit;\r\n"
        "  if TComponent(tb).FindComponent('btnSFDeg') <> nil then Exit;\r\n"
        "  b := ToolButtonAdd(tb, 'FiyatDegistir', 'Satir %Fiyat');\r\n"
        f"  if b <> nil then begin TComponent(b).Name := 'btnSFDeg'; TToolButton(b).ImageIndex := {ico_deg}; end;\r\n"
        "  b := ToolButtonAdd(tb, 'GeriAl', 'Fiyat Geri Al');\r\n"
        f"  if b <> nil then begin TComponent(b).Name := 'btnSFGeri'; TToolButton(b).ImageIndex := {ico_geri}; end;\r\n"
        "  b := ToolButtonAdd(tb, 'Sifirla', 'Fiyat Sifirla');\r\n"
        f"  if b <> nil then begin TComponent(b).Name := 'btnSFSifir'; TToolButton(b).ImageIndex := {ico_sifir}; end;\r\n"
        "  lx := TLabel.Create(TComponent(Sender)); TControl(lx).Parent := TWinControl(Sender); TControl(lx).Left := -3000; TLabel(lx).Caption := ''; TComponent(lx).Name := 'lblUndoBlk';\r\n"
        "  lx := TLabel.Create(TComponent(Sender)); TControl(lx).Parent := TWinControl(Sender); TControl(lx).Left := -3000; TLabel(lx).Caption := ''; TComponent(lx).Name := 'lblUndoOld';\r\n"
        "  lx := TLabel.Create(TComponent(Sender)); TControl(lx).Parent := TWinControl(Sender); TControl(lx).Left := -3000; TLabel(lx).Caption := ''; TComponent(lx).Name := 'lblOrijMap';\r\n"
    )


def generate(form_cls="TK_ServisF", toolbar="ToolBar1",
             ico_deg=68, ico_geri=10, ico_sifir=295):
    """Servis fişine 3 toolbar butonu: 'Satir %Fiyat' (seçili satıra popup'tan yüzde uygula),
    'Fiyat Geri Al' (son işlem), 'Fiyat Sifirla' (tüm değişiklikler). Wolvox toplamları kendi recalc eder."""
    return {"genel_script": _GENEL, "after_script": _after(toolbar, ico_deg, ico_geri, ico_sifir),
            "form_cls": form_cls}


def build_package(res, out_path, *, template_path, paket_adi, lisans_b64=None, pcuser_b64=None):
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis satir yuzde fiyat (toolbar)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
