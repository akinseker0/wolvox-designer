# -*- coding: utf-8 -*-
"""
uret.py — Tek komutla Wolvox .asspack paketi üret (kendi kendine yeten; bu klasörde çalışır).

Kullanım:
  python uret.py <tur> [--out DOSYA.asspack] [--lisans-kaynak CALISAN.asspack]

<tur>:
  buton          : basit "merhaba" butonu (örnek/şablon)
  recete         : servis fişi → Üretim Reçetesi butonu
  parcalama      : servis fişi → Üretim (Parçalama) butonu
  fatura         : servis fişi → Satış Faturası (taslak; cari/stok İŞLENMEZ)
  fatura-entegre : servis fişi → Satış Faturası (ENTEGRE; CARIHR+STOKHR işlenir)
  maliyet        : servis fişine alt maliyet paneli (ikon+renk, mesajsız)
  grid-maliyet   : servis ürün grid'ine CANLI hesaplanmış "Maliyet" kolonu (OnDrawColumnCell)
  uretimtum      : servis fişi → tek buton "Receteyle Uret" (reçete + native üretim + STOKHR;
                   onay sormaz, yalnızca mükerrer üretimde uyarır)

Varsayılan: LİSANSSIZ (boş LISANS/PCUSER). Başka Wolvox'a kurmak için genelde böyle yeter.
--lisans-kaynak verilirse o çalışan paketten LISANS/PCUSER alınır (repoya lisanslı paket koyma).
"""
import os, sys, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import wolvox_paket as wp  # noqa: E402

TPL = os.path.join(HERE, "template_buton.asspack")


def _build(tur, out, lisans_b64, pcuser_b64):
    if tur == "buton":
        import buttongen as g
        res = g.generate()
        adi = "Ornek buton"
    elif tur in ("recete", "parcalama"):
        import recetegen as g
        res = g.generate("uretim" if tur == "recete" else "parcalama")
        adi = "Servis -> " + ("Uretim Recetesi" if tur == "recete" else "Parcalama")
    elif tur in ("fatura", "fatura-entegre"):
        import faturagen as g
        res = g.generate(mode="entegre" if tur == "fatura-entegre" else "taslak")
        adi = "Servis -> Satis Faturasi" + (" (ENTEGRE)" if tur == "fatura-entegre" else "")
    elif tur == "maliyet":
        import maliyetgen as g
        res = g.generate()
        adi = "Servis maliyet paneli"
    elif tur == "grid-maliyet":
        import gridmaliyetgen as g
        res = g.generate()
        adi = "Servis grid maliyet kolonu"
    elif tur == "uretimtum":
        import uretimtumgen as g
        res = g.generate()
        adi = "Servis -> Receteyle Uret (tek buton)"
    else:
        raise SystemExit("bilinmeyen tur: %s (buton/recete/parcalama/fatura/fatura-entegre/maliyet/grid-maliyet/uretimtum)" % tur)
    return g.build_package(res, out, template_path=TPL, paket_adi=adi,
                           lisans_b64=lisans_b64, pcuser_b64=pcuser_b64)


def main():
    ap = argparse.ArgumentParser(description="Wolvox .asspack uretici")
    ap.add_argument("tur", help="buton|recete|parcalama|fatura|fatura-entegre|maliyet|grid-maliyet|uretimtum")
    ap.add_argument("--out", help="cikti dosyasi (varsayilan ./<tur>.asspack)")
    ap.add_argument("--lisans-kaynak", help="LISANS/PCUSER'in alinacagi calisan .asspack")
    a = ap.parse_args()
    out = a.out or os.path.join(os.getcwd(), a.tur + ".asspack")
    lb, pb = "", ""   # varsayilan LISANSSIZ
    if a.lisans_kaynak:
        lb, pb = wp.extract_license(a.lisans_kaynak)
        if not lb:
            print("UYARI: kaynakta LISANS bulunamadi, LISANSSIZ uretiliyor.", file=sys.stderr)
    _build(a.tur, out, lb, pb)
    lis, _ = wp.extract_license(out)
    print("yazildi:", out, "| LISANS:", "VAR" if lis else "bos (lisanssiz)")


if __name__ == "__main__":
    main()
