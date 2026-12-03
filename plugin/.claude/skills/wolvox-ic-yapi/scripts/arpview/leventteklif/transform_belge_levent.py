# -*- coding: utf-8 -*-
"""leventteklif_bg_renkli (1).arp  ->  irsaliye / fatura  (BAYT-SADIK transform).
Taban = kullanicinin elle duzenledigi, Wolvox'ta ACILAN Levent teklifi (gomulu BMP arka plan,
rbColumnHeader, rbSummary, rbPageFooter, HSD markasi + cift kolon basligi - HEPSI KORUNUR).
TEKLIF/TEKLIFHR alanlari IRSALIYE/IRSALIYEHR ve FATURA/FATURAHR ile BIREBIR eslesir (KPB alanlar).
Sadece: (1) her DBText'in DataField+Hint veri kaynagi, (2) belge-no alani TEKLIF_NO->IRSALIYE_NO/FATURA_NO,
(3) baslik 'TEKLIF FORMU'->belge adi, (4) 'Teklif No :' etiketi degisir. Diger her sey (summary
sartlari, intro paragrafi, bg gorsel, bandlar) BIREBIR AYNI kalir.
Kullanim: python transform_belge_levent.py [irsaliye|fatura|all]  (varsayilan all)"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
AP = r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview"
sys.path.insert(0, AP)
from arp_rw import parse_arp, serialize, parse_bytes
from arp_dfm import DStr

BASE = r"C:\Users\Akın\Downloads\leventteklif_bg_renkli (1).arp"
DESK = r"C:\Users\Akın\Desktop"

CFG = {
 "irsaliye": dict(M="IRSALIYE", title="SEVK İRSALİYESİ", belge="İrsaliye", out="leventirsaliye.arp"),
 "fatura":   dict(M="FATURA",   title="FATURA",          belge="Fatura",   out="leventfatura.arp"),
}

def swap_ds(s, M):
    """veri kaynagi metnini (DataField / Hint) TEKLIF->M olacak sekilde cevir."""
    D = M + "HR"
    s = s.replace("TEKLIFHR", D)          # once detay dataset/prefix
    s = s.replace("TEKLIF_NO", M + "_NO") # belge-no alani
    s = s.replace("TEKLIF", M)            # kalan master (DATASET=/GRUPADI=/prefix)
    return s

def newstr(old, val):
    """orijinal DStr'nin .vt tipini koruyarak yeni deger uret (bayt-sadik tip)."""
    vt = getattr(old, "vt", 6) if isinstance(old, DStr) else (20 if not val.isascii() else 6)
    return DStr(val, vt)

def build(kind):
    c = CFG[kind]; M = c["M"]
    r = parse_arp(BASE)[0]
    # not: tek rapor; serialize icin parse_arp sonucunu (ReportList) kullanmaliyiz -> tekrar al
    reps = parse_arp(BASE); r = reps[0]
    cap_map = {
        "TEKLİF FORMU": c["title"],
        "Teklif No :":  c["belge"] + " No :",
    }
    nds=ncap=0
    def walk(o):
        nonlocal nds, ncap
        if o.cls == "TQRDBText":
            df = o.props.get("DataField")
            if isinstance(df, DStr):
                o.props["DataField"] = newstr(df, swap_ds(str(df), M)); nds += 1
            hn = o.props.get("Hint")
            if isinstance(hn, DStr):
                o.props["Hint"] = newstr(hn, swap_ds(str(hn), M))
        elif o.cls == "TQRLabel":
            cap = o.props.get("Caption")
            if isinstance(cap, DStr) and str(cap) in cap_map:
                o.props["Caption"] = newstr(cap, cap_map[str(cap)]); ncap += 1
        for ch in o.children: walk(ch)
    walk(r)

    out = DESK + "\\" + c["out"]
    data = serialize(reps); open(out, "wb").write(data)
    n = sum(1 for _ in parse_bytes(data)[0].walk())
    print("OK [%s] %s | %d bayt | kuyruk00=%s | DBText=%d caption=%d | parseOK nesne=%d"
          % (kind, c["out"], len(data), data[-1] == 0, nds, ncap, n))

if __name__ == "__main__":
    arg = (sys.argv[1] if len(sys.argv) > 1 else "all").lower()
    for k in (["irsaliye", "fatura"] if arg == "all" else [arg]):
        build(k)
