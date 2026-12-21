# -*- coding: utf-8 -*-
"""leventteklif_bg_renkli.arp özet/toplam band'ını (rbSummary 'SummaryLV') satır
sayısından BAĞIMSIZ, SABİT konuma al. fix_deltaagro_summda_sabit.py ile AYNI mantık
(rbSummary -> rbPageFooter, AlignToBottom=False, KeepOnOnePage=False, Options'ta
LastPageFooter) + bu dosyaya ÖZEL fark: raporda ZATEN bir rbPageFooter ('FooterLV',
BOŞ, 0 çocuk) var. İki rbPageFooter QuickReport'ta DESTEKLENMEYEN bir desen
(571 fabrika raporunun hiçbirinde yok) -> boş FooterLV KALDIRILIR, tek pagefooter
kalır (kanıtlanmış deltaagro deseniyle birebir). FooterLV boş olduğu için görsel kayıp yok.

⚠️ TUZAK: AlignToBottom=True ELLE SET EDİLMEZ (werp Tasarla'da çökertir — bkz README).

Kullanım: python fix_leventteklif_footer_sabit.py <girdi.arp> <cikti.arp>
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
from arp_dfm import Ident
from arp_rw import serialize, parse_bytes


def _bt(b):
    return str(b.props.get("BandType"))


def fix(src_path, dst_path):
    with open(src_path, "rb") as f:
        raw = f.read()
    reps = parse_bytes(raw)
    assert serialize(reps) == raw, "taban round-trip bozuk — devam etme!"
    rep = reps[0]

    opts = str(rep.props.get("Options") or "")
    if "LastPageFooter" not in opts:
        print("UYARI: Options'ta LastPageFooter YOK — footer her sayfada basılır.")
    else:
        print("OK: Options'ta LastPageFooter var (footer yalnız son sayfada).")

    # Özet band'ı (rbSummary) bul
    summ = [c for c in rep.children if _bt(c) == "rbSummary"]
    if not summ:
        sys.exit("rbSummary band bulunamadı.")
    band = summ[0]

    # Mevcut rbPageFooter band(lar)ı
    footers = [c for c in rep.children if _bt(c) == "rbPageFooter"]
    removed = []
    for f in footers:
        if len(f.children) == 0:   # yalnız BOŞ footer'ı kaldır (içerik kaybı yok)
            rep.children.remove(f)
            removed.append(f.name)
    if footers and not removed:
        print("UYARI: dolu bir rbPageFooter zaten var; kaldırılmadı -> iki footer riski! Elle incele.")

    old = (band.name, _bt(band), band.props.get("AlignToBottom"), band.props.get("KeepOnOnePage"))
    band.props["BandType"] = Ident("rbPageFooter")
    band.props["AlignToBottom"] = False   # ASLA True (Tasarla'da çökertir)
    band.props["KeepOnOnePage"] = False
    new = (_bt(band), band.props.get("AlignToBottom"), band.props.get("KeepOnOnePage"))

    out = serialize(reps)
    with open(dst_path, "wb") as f:
        f.write(out)

    reps2 = parse_bytes(out)
    identik = serialize(reps2) == out
    n = min(len(raw), len(out)); i = 0
    while i < n and raw[i] == out[i]:
        i += 1
    print("kaldırılan boş footer:", removed)
    print("band  : %r (BandType=%s, AlignToBottom=%r, KeepOnOnePage=%r)" % old)
    print("      -> (BandType=%s, AlignToBottom=%r, KeepOnOnePage=%r)" % new)
    print("çıktı : %s  boyut=%d (%+d bayt)" % (dst_path, len(out), len(out) - len(raw)))
    print("doğrula: round-trip identik=%s, ilk fark@%d, kuyruk00=%s" % (identik, i, out[-1] == 0))
    print("bantlar: %s" % [(c.name, _bt(c)) for c in reps2[0].children if c.props.get("BandType")])
    if not identik or out[-1] != 0:
        sys.exit("DOĞRULAMA BAŞARISIZ — dosyayı kullanma.")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("Kullanım: python fix_leventteklif_footer_sabit.py <girdi.arp> <cikti.arp>")
    fix(sys.argv[1], sys.argv[2])
