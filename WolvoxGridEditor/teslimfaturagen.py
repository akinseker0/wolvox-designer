# -*- coding: utf-8 -*-
"""
teslimfaturagen.py — Servis "Faturaya Aktar" (Item 3, NİHAİ): içi dolu TASLAK fatura oluştur + Teslim Edildi.

Tek buton: (1) servisten SATIŞ FATURASI (içi dolu, tek-satır genel-toplam, ENTEGRE: CARIHR cari borç +
STOKHR stok çıkışı İŞLENİR — CANLI doğrulandı) oluşturur; (2) servisi SERVIS_DURUMU=4 (Teslim Edildi) +
TESLIM_TARIHI yapar. Fatura, Satış Faturaları raporunda görünür + cari/stok bakiyesi işlenmiş olur; personel
gerekirse oradan açıp e-fatura/düzenleme yapar. Geri alma: faturayı sil (CARIHR/STOKHR de gider).

NEDEN form açmıyoruz: native 'Faturalandir' action'ı script'ten tetiklenemiyor (ExecNotifyEvent=FALSE) ve
script API'de "sınıf adıyla form aç" fonksiyonu yok (GetFindForm sadece AÇIK formu bulur → NIL). Bu yüzden
faturayı doğrudan oluşturup teslim işaretliyoruz; ekranı personel listeden açar. SERVIS_DURUMU=4='Teslim
Edildi' (MERT'ten doğrulandı). Eski direkt-fatura paketini kaldırıp bunu yükle.
"""
from __future__ import annotations
import faturagen

# faturagen'in tek-satir ENTEGRE fatura kodu: CARIHR (cari borc) + STOKHR (stok cikisi) islenir (CANLI OK).
_FAT = faturagen.generate(mode="entegre")["genel_script"]

_WRAP = (
"procedure Btn_TeslimFatura_Click(Sender: TObject);\r\n"
"var frm: TObject; srv: TDataSet;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"  if (srv = nil) or srv.IsEmpty then begin MesajBilgi('Servis fisi bulunamadi.', nil); Exit; end;\r\n"
# MUKERRER FATURA KONTROLU: servis zaten TESLIM EDILDI (SERVIS_DURUMU=4) ise uyar (tekrar fatura olusmasin).
"  if srv.FieldByName('SERVIS_DURUMU').AsInteger = 4 then\r\n"
"    if MessageBox('Bu servis ZATEN TESLIM EDILDI / faturalandi.' + Chr(13) + Chr(10) + Chr(13) + Chr(10) + 'Yeniden (MUKERRER) faturalandirmak istediginize emin misiniz?', 'DIKKAT - MUKERRER FATURA', 276) <> 6 then Exit;\r\n"
# 1) faturayi olustur (faturagen: onay + tek-satir taslak kayit + 'olusturuldu' mesaji)
"  Btn_Fatura_Click(Sender);\r\n"
# 2) servisi Teslim Edildi yap (SERVIS_DURUMU=4, MERT dogrulandi) + teslim tarihi
"  srv.Edit;\r\n"
"  srv.FieldByName('SERVIS_DURUMU').AsInteger := 4;\r\n"
"  if srv.FieldByName('TESLIM_TARIHI').IsNull then srv.FieldByName('TESLIM_TARIHI').AsDateTime := GetServerDate(Wolvox_DB);\r\n"
"  srv.Post;\r\n"
"end;"
)

_GENEL = _FAT + "\r\n\r\n" + _WRAP


def _after(toolbar: str = "ToolBar1", button: str = "btnFatura", caption: str = "Faturaya Aktar", img: int = 249) -> str:
    return (
        f"var tb: TObject; b: TObject;\r\n"
        f"begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        f"  if tb = nil then Exit;\r\n"
        f"  b := TComponent(tb).FindComponent('{button}');\r\n"
        f"  if b = nil then b := TComponent(Sender).FindComponent('{button}');\r\n"
        f"  if b = nil then\r\n"
        f"  begin\r\n"
        f"    b := ToolButtonAdd(tb, 'Btn_TeslimFatura_Click', '{caption}');\r\n"
        f"    if b <> nil then TComponent(b).Name := '{button}';\r\n"
        f"  end;\r\n"
        f"  if b <> nil then TToolButton(b).ImageIndex := {img};\r\n"
    )


def generate(form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1") -> dict:
    """Servis 'Faturaya Aktar': içi dolu taslak fatura oluştur + Teslim Edildi (SERVIS_DURUMU=4).
    Eski faturagen (direkt FATURA) paketinin yerine geçer — onu kaldırıp bunu yükle."""
    return {"genel_script": _GENEL, "after_script": _after(),
            "form_cls": form_cls, "handler": "Btn_TeslimFatura_Click", "button": "btnFatura"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis Fatura (taslak) olustur + Teslim Edildi",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
