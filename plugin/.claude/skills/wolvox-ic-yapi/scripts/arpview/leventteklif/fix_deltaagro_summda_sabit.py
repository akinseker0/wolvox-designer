# -*- coding: utf-8 -*-
"""Bir .arp'de özet/toplam band'ını (ör. deltaagro teklif 'SummDA') satır sayısından
BAĞIMSIZ, SABİT konuma al: rbSummary (son detaydan sonra AKAR → ürün sayısına göre kayar)
yerine rbPageFooter (her zaman sayfa dibinde, sabit). Raporun kök Options'ında 'LastPageFooter'
varsa footer yalnız SON sayfada basılır → 1 üründe de 20 üründe de summary aynı yerde.

⚠️ KRİTİK TUZAK (2026-12-04, CANLI OK): `AlignToBottom=True`'yu ELLE SET ETME!
   werp "Tasarla"da tasarım-zamanı streaming sırasında SetAlignToBottom(True) -> AlignBands
   yan-etkisini TQuickRep tam kurulmadan tetikler -> tasarımcı ÇÖKER. Native çalışan raporların
   HEPSİNDE AlignToBottom=False'tur; rbPageFooter zaten otomatik sayfa dibine oturur, bu property
   GEREKSİZ. Kanıt: fabrika DefDesign\taksitsozlesme.arp PageFooterBand1 = 43 çocuk/Height=484
   (büyük/dolu footer) ve shipped→kesin açılır; sorun band tipi/büyüklük DEĞİL, yalnız AlignToBottom.
   KeepOnOnePage=False (native footer deseni; büyük band için zaten anlamsız).

Kullanım: python fix_deltaagro_summda_sabit.py <girdi.arp> <cikti.arp> [band_adi]
  band_adi verilmezse ilk rbSummary band'ı kullanılır (yoksa 'SummDA' adıyla aranır).
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
from arp_dfm import parse_arp, Ident
from arp_rw import serialize, parse_bytes


def _bt(b):
    return str(b.props.get("BandType"))


def fix(src_path, dst_path, band_adi=None):
    with open(src_path, "rb") as f:
        raw = f.read()
    reps = parse_arp(src_path)
    assert serialize(reps) == raw, "taban round-trip bozuk — motor sorunu, devam etme!"
    rep = reps[0]

    # Opsiyon kontrolü: LastPageFooter yoksa footer HER sayfada basılır (toplam/imza için istenmez)
    opts = rep.props.get("Options")
    opts_s = str(opts) if opts is not None else ""
    if "LastPageFooter" not in opts_s:
        print("UYARI: kök Options'ta 'LastPageFooter' YOK -> page footer HER sayfada basılır. "
              "Çok-sayfalı raporda summary'nin yalnız son sayfada çıkması için Options'a eklemen gerekir.")

    # Band'ı bul
    band = None
    if band_adi:
        hits = [c for c in rep.children if c.name == band_adi]
        band = hits[0] if hits else None
    if band is None:
        summ = [c for c in rep.children if _bt(c) == "rbSummary"]
        band = summ[0] if summ else None
    if band is None:
        hits = [c for c in rep.children if c.name == "SummDA"]
        band = hits[0] if hits else None
    if band is None:
        sys.exit("Sabitlenecek band bulunamadı (band_adi / rbSummary / 'SummDA' yok).")

    old = (band.name, _bt(band), band.props.get("AlignToBottom"), band.props.get("KeepOnOnePage"))
    # GÜVENLİ dönüşüm
    band.props["BandType"] = Ident("rbPageFooter")
    band.props["AlignToBottom"] = False   # TUZAK: ASLA True yapma (Tasarla'da çökertir)
    band.props["KeepOnOnePage"] = False
    new = (band.name, _bt(band), band.props.get("AlignToBottom"), band.props.get("KeepOnOnePage"))

    out = serialize(reps)
    with open(dst_path, "wb") as f:
        f.write(out)

    # Doğrulama
    reps2 = parse_bytes(out)
    identik = serialize(reps2) == out
    n = min(len(raw), len(out))
    i = 0
    while i < n and raw[i] == out[i]:
        i += 1
    print("band  : %r (BandType=%s, AlignToBottom=%r, KeepOnOnePage=%r)" % old)
    print("      -> (BandType=%s, AlignToBottom=%r, KeepOnOnePage=%r)" % new[1:])
    print("çıktı : %s  boyut=%d (%+d bayt)" % (dst_path, len(out), len(out) - len(raw)))
    print("doğrula: round-trip identik=%s, ilk fark@%d, kuyruk00=%s" % (identik, i, out[-1] == 0))
    print("bantlar: %s" % [(c.name, _bt(c)) for c in reps2[0].children if c.props.get("BandType")])
    if not identik or out[-1] != 0:
        sys.exit("DOĞRULAMA BAŞARISIZ — dosyayı kullanma.")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("Kullanım: python fix_deltaagro_summda_sabit.py <girdi.arp> <cikti.arp> [band_adi]")
    fix(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
