# -*- coding: utf-8 -*-
"""
tekkalemfisgen.py — Servis kartina "Tek Kalem Fis" butonu.

faturagen'in TASLAK (mode="taslak") tek-satir mantigini kullanir: servisteki stok
kalemlerinden fatura olusturur; satir kimligi ILK stok urunu, tutar ise TUM stok
kalemlerinin genel toplami (miktar=1, fiyat=Sum(ara), KDV=Sum(kdv)). Boylece fise
"sadece ilk stok" gider ama tutar tamamini kapsar. Taslak oldugu icin cari/stok
hareketi ISLENMEZ (CARIHRK_ISLE=0, STOKHRK_ISLE=0) — stok, servisin KENDI STOKHRK_ISLE
ayariyla native duser; biz ona dokunmayiz (kullanici talebi).

faturagen'den tek farki: buton adi/yazisi 'Tek Kalem Fis' (btnTekKalemFis) ve
onay/basari mesajlari netlestirildi. Teslim+Fatura butonuyla cakismaz (ayri ad).

Ekran ACMAZ: native 'Fis Faturalandirma' (TF_ServisFaturalandirF) formu script'ten
acilamiyor (AsFormCreateMDI sadece AKINSOFT tasarim formlarini acar -> 'form tasarimi
bulunamadi'; GetFindForm sadece ACIK formu bulur). Bkz [[wolvox-faturalandir-native-hook]].
Olusan fatura Satis Faturalari (TF_FaturalarF) listesinde gorunur.
"""
from __future__ import annotations
import faturagen

# --- faturagen taslak ciktisina uygulanan kozmetik degisiklikler ---
_CONFIRM_OLD = ("'Servis fisindeki ' + IntToStr(adet) + ' urun TEK faturaya aktarilsin mi? "
                "(satir: ' + stad + ' | genel toplam: ' + NumF(topGenel) + ' | cari: ' + unvan + adsoy + ')'")
_CONFIRM_NEW = ("'Servis fisindeki ' + IntToStr(adet) + ' urun TEK KALEM fise aktarilsin mi?' + Chr(13) + Chr(10) + "
                "'(fise sadece ILK urun gider, tutar TUMUNUN toplami; stok servisin kendi ayariyla duser)' + Chr(13) + Chr(10) + "
                "'Ilk urun: ' + stad + ' | genel toplam: ' + NumF(topGenel) + ' | cari: ' + unvan + adsoy")
_OK_OLD = "MesajBilgi('Satis faturasi olusturuldu. No: '"
_OK_NEW = "MesajBilgi('Tek kalem fis (fatura) olusturuldu. No: '"
_TAIL_OLD = "(Satis Faturalari ekraninda; cari/stok hareketi ISLENMEDI - gerekirse Wolvox''ta isleyin.)"
_TAIL_NEW = ("Satis Faturalari ekraninda; tek satir = ilk urun, tutar = tum urunlerin toplami. "
             "Cari/stok ISLENMEDI (stok servisin STOKHRK_ISLE ayariyla duser).")


def generate(form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1") -> dict:
    """Tek Kalem Fis butonu icin {genel_script, after_script} dondurur (faturagen taslak + kozmetik)."""
    res = faturagen.generate(form_cls=form_cls, toolbar=toolbar, mode="taslak")
    after = res["after_script"].replace("'Faturaya Aktar'", "'Tek Kalem Fis'").replace("'btnFatura'", "'btnTekKalemFis'")
    genel = res["genel_script"].replace(_CONFIRM_OLD, _CONFIRM_NEW).replace(_OK_OLD, _OK_NEW).replace(_TAIL_OLD, _TAIL_NEW)
    assert after != res["after_script"] and genel != res["genel_script"], "kozmetik degisiklik uygulanmadi (faturagen metni degismis olabilir)"
    return {"genel_script": genel, "after_script": after, "mode": "taslak",
            "form_cls": form_cls, "handler": "Btn_Fatura_Click", "button": "btnTekKalemFis",
            "caption": "Tek Kalem Fis"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() ciktisindan .asspack uretir. LISANS/PCUSER verilmezse sablonunki (bos) kullanilir."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Tek Kalem Fis: servisten tek satirlik taslak fatura (ilk urun, tutar=tumu); stoga dokunmaz",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
