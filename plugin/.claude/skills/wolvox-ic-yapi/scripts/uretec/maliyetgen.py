"""Servis Fişi: hesaplanmış değeri LABEL + butonla gösterme ÜRETECİ — CANLIDA DOĞRULANMIŞ.

Grid'e canlı hesaplanmış kolon eklemek bu Wolvox build'inde mümkün olmadığı için (bkz.
references/ekran-ozellestirme.md §3c), çapraz-tablo değerini forma eklenen **label**'larda gösterir:
servis fişinin altına bir panel + iki label ("Seçili ..." / "Toplam ...") + toolbar'da bir buton.
Butona basınca: seçili satırın değeri + fişteki tüm satırların toplamı label'lara yazılır.

Varsayılan değer = **stok maliyeti** (STOK_FIYAT alış fiyatı × miktar). Örnek olarak sabit;
başka değer için genel_script'teki SELECT'i değiştir.

CANLIDA DOĞRULANAN KONTROL-EKLEME KURALLARI (TK_ServisF, 2026-10):
  - `TPanel.Create(form)` ve `TLabel.Create(form)` ÇALIŞIR: `.Parent := TWinControl(x)`,
    `.Align := alBottom`, `.Left/.Top/.Height`, `.Caption`, ve `.Name` (isim atama) hepsi OK.
  - **`TEdit.Create` NIL döndürüp AV (00000000) verir** → textbox eklenemez; değer GÖSTERMEK için TLabel yeterli.
  - **GENELSCRIPT'te sayısal (Extended) DÖNÜŞLÜ fonksiyon AV verir** → string-dönüşlü fonksiyon kullan
    ya da sorguyu handler'a inline et (burada inline). (Extended LOKAL değişken sorunsuz.)
  - Buton: `ToolButtonAdd` (toolbar). Kontroller OnActivate after-script'inde oluşturulur; guard:
    panel adıyla (`FindComponent('pnlMaliyet')`) tekrar eklemeyi engelle.
  - Label güncelleme = butonla (satır-değişiminde otomatik olmaz; per-satır olay kancalanmıyor — §3c).
"""
from __future__ import annotations

# Değer sorgusu: stok maliyeti (alış fiyatı). Başka değer istenirse bu SELECT değişir.
_MALIYET_SQL = ("'SELECT COALESCE(FIYATI,0) MLY FROM STOK_FIYAT WHERE BLSTKODU=' + %s + "
                "' AND ALIS_SATIS=2 AND FIYAT_NO=1 AND KPB_MI=1'")

_AFTER = (
"var pnl: TObject; lblS: TObject; lblT: TObject; tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  if TComponent(Sender).FindComponent('pnlMaliyet') = nil then\r\n"
"  begin\r\n"
"    pnl := TPanel.Create(TComponent(Sender));\r\n"
"    TControl(pnl).Parent := TWinControl(Sender);\r\n"
"    TControl(pnl).Align := alBottom;\r\n"
"    TControl(pnl).Height := 26;\r\n"
"    TComponent(pnl).Name := 'pnlMaliyet';\r\n"
"    lblS := TLabel.Create(TComponent(Sender));\r\n"
"    TControl(lblS).Parent := TWinControl(pnl);\r\n"
"    TControl(lblS).Left := 12; TControl(lblS).Top := 6;\r\n"
"    TLabel(lblS).Caption := 'Secili Maliyet: -';\r\n"
"    TComponent(lblS).Name := 'lblSecMaliyet';\r\n"
"    lblT := TLabel.Create(TComponent(Sender));\r\n"
"    TControl(lblT).Parent := TWinControl(pnl);\r\n"
"    TControl(lblT).Left := 240; TControl(lblT).Top := 6;\r\n"
"    TLabel(lblT).Caption := 'Toplam Maliyet: -';\r\n"
"    TComponent(lblT).Name := 'lblTopMaliyet';\r\n"
"  end;\r\n"
# --- Stil (idempotent, mesajsiz): panel yazisi kalk, panel sari, yazilar renkli ---
# TColor tamsayi (0x00BBGGRR): 13434879=acik sari, 255=kirmizi, 16711680=mavi.
# Panel Color icin ParentBackground:=False sart (tema rengi ezmesin) [CANLI OK].
"  pnl := TComponent(Sender).FindComponent('pnlMaliyet');\r\n"
"  if pnl <> nil then\r\n"
"  begin\r\n"
"    TPanel(pnl).Caption := '';\r\n"
"    TPanel(pnl).ParentBackground := False;\r\n"
"    TPanel(pnl).Color := 13434879;\r\n"
"  end;\r\n"
"  lblS := TComponent(Sender).FindComponent('lblSecMaliyet');\r\n"
"  if lblS <> nil then TLabel(lblS).Font.Color := 255;\r\n"
"  lblT := TComponent(Sender).FindComponent('lblTopMaliyet');\r\n"
"  if lblT <> nil then TLabel(lblT).Font.Color := 16711680;\r\n"
"  tb := TComponent(Sender).FindComponent('ToolBar1');\r\n"
"  if tb <> nil then\r\n"
"  begin\r\n"
"    b := TComponent(tb).FindComponent('btnMaliyet');\r\n"
"    if b = nil then\r\n"
"    begin\r\n"
"      b := ToolButtonAdd(tb, 'Maliyet_Hesapla', 'Maliyet');\r\n"
"      if b <> nil then TComponent(b).Name := 'btnMaliyet';\r\n"
"    end;\r\n"
"    if b <> nil then TToolButton(b).ImageIndex := 68;\r\n"  # 68 = Cari bakiye/para ikonu; buton varsa da uygulanir (idempotent)
"  end;\r\n"
)

_GENEL = (
"procedure Maliyet_Hesapla(Sender: TObject);\r\n"
"var frm: TObject; det: TDataSet; q: TDataSet; lblS: TObject; lblT: TObject;\r\n"
"    sec, top, c, m: Extended; blst: string;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (det = nil) or det.IsEmpty then begin MesajBilgi('Fiste urun yok.', nil); Exit; end;\r\n"
"  blst := det.FieldByName('BLSTKODU').AsString;\r\n"
"  m := det.FieldByName('MIKTARI').AsFloat;\r\n"
"  c := 0;\r\n"
"  if blst <> '' then\r\n"
"  begin\r\n"
"    q := QueryCreate(Wolvox_DB, 'SELECT COALESCE(FIYATI,0) MLY FROM STOK_FIYAT WHERE BLSTKODU=' + blst + ' AND ALIS_SATIS=2 AND FIYAT_NO=1 AND KPB_MI=1');\r\n"
"    if (q <> nil) and (not q.IsEmpty) then c := q.FieldByName('MLY').AsFloat;\r\n"
"  end;\r\n"
"  sec := c * m;\r\n"
"  top := 0;\r\n"
"  det.First;\r\n"
"  while not det.Eof do\r\n"
"  begin\r\n"
"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"    begin\r\n"
"      q := QueryCreate(Wolvox_DB, 'SELECT COALESCE(FIYATI,0) MLY FROM STOK_FIYAT WHERE BLSTKODU=' + det.FieldByName('BLSTKODU').AsString + ' AND ALIS_SATIS=2 AND FIYAT_NO=1 AND KPB_MI=1');\r\n"
"      if (q <> nil) and (not q.IsEmpty) then top := top + q.FieldByName('MLY').AsFloat * det.FieldByName('MIKTARI').AsFloat;\r\n"
"    end;\r\n"
"    det.Next;\r\n"
"  end;\r\n"
"  det.First;\r\n"
"  lblS := TComponent(frm).FindComponent('lblSecMaliyet');\r\n"
"  if lblS <> nil then TLabel(lblS).Caption := 'Secili Maliyet: ' + FormatFloat('0.00', sec);\r\n"
"  lblT := TComponent(frm).FindComponent('lblTopMaliyet');\r\n"
"  if lblT <> nil then TLabel(lblT).Caption := 'Toplam Maliyet: ' + FormatFloat('0.00', top);\r\n"
"end;"
)


def generate(form_cls: str = "TK_ServisF") -> dict:
    """Servis fişine stok-maliyet label paneli + "Maliyet" butonu için {genel_script, after_script}."""
    return {"genel_script": _GENEL, "after_script": _AFTER,
            "form_cls": form_cls, "button": "btnMaliyet", "caption": "Maliyet"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = "", pcuser_b64: str = "") -> str:
    """generate() çıktısından .asspack üretir. VARSAYILAN LİSANSSIZ (boş) — her Wolvox'a kurulsun."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis stok maliyet (label+buton)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
