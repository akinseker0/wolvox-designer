# -*- coding: utf-8 -*-
# SATISA IZIN VERME - NATIVE BeforePost kancasi (SetEventMethod YOK).
# Aselsan FATURA paketinin kanitlanmis native yapisini sablon alir:
#   CompBaseName=TK_FaturaF, EventName=[BeforePost, OnStart], GENELSCRIPT=global var blogu.
# Yalnizca script govdelerini (GENELSCRIPT var / OnStart / BeforePost) kendi mantigimizla degistirir,
# KORUMA=0 + lisanssiz yapar. DB'ye dokunmaz.
#
# Checkbox: cari kartindaki onay kutusu SCRIPT GEREKTIRMEZ -> Cari modulunde Evet/Hayir Ozel Alan
#   ('SATISA IZIN YOK') tanimla; Wolvox kutuyu kendi gosterir. Alan basligi parametreyle okunur
#   (GetParamsValue('SATIS_IZIN_ALANI', 'SATISA IZIN YOK')) -> guncellemeye/alan-adina dayanikli.
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

# --- script govdeleri (motor sonlara 'End;' ekler -> dis 'end' KOYMA) ---

GENELSCRIPT = (
    "var\r\n"
    "  gSatisIzinBaslik: string;\r\n"
    "  gKolon: string;\r\n"
    "  gCariId: Integer;\r\n"
    "  gEngelle: Boolean;\r\n"
    "  gQ: TDataSet;\r\n"
)

# OnStart govdesi (BeforeScript alani): alan basligini parametreden oku
ONSTART = (
    "begin\r\n"
    "  gSatisIzinBaslik := GetParamsValue('SATIS_IZIN_ALANI', 'SATISA IZIN YOK');"
)

# BeforePost govdesi (AfterScript alani): cari isaretliyse kaydi durdur
BEFOREPOST = (
    "begin\r\n"
    "  gEngelle := False;\r\n"
    "  if gSatisIzinBaslik = '' then gSatisIzinBaslik := 'SATISA IZIN YOK';\r\n"
    "  try\r\n"
    "    gCariId := Fatura_Ds.FieldByName('BLCRKODU').AsInteger;\r\n"
    "    if gCariId > 0 then\r\n"
    "    begin\r\n"
    "      gQ := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE BASLIK = ''' + gSatisIzinBaslik + '''');\r\n"
    "      if (gQ <> nil) and (not gQ.IsEmpty) then\r\n"
    "      begin\r\n"
    "        gKolon := 'OZELALANTANIM_' + gQ.FieldByName('BLKODU').AsString;\r\n"
    "        gQ := QueryCreate(Wolvox_DB, 'SELECT ' + gKolon + ' FROM CARI WHERE BLKODU = ' + IntToStr(gCariId));\r\n"
    "        if (gQ <> nil) and (not gQ.IsEmpty) then\r\n"
    "          if gQ.Fields[0].AsInteger = 1 then gEngelle := True;\r\n"
    "      end;\r\n"
    "    end;\r\n"
    "  except\r\n"
    "    gEngelle := False;\r\n"
    "  end;\r\n"
    "  if gEngelle then\r\n"
    "  begin\r\n"
    "    MesajBilgi('Bu cariye satis faturasi duzenlenemez! Yetkilinizle gorusun.', nil);\r\n"
    "    Abort;\r\n"
    "  end;"
)


def _replace_after_anchor(tpf: bytes, anchor: bytes, new: bytes) -> bytes:
    """anchor'dan hemen sonraki tip-6(kisa) ya da tip-12(uzun) string alanini
    HER ZAMAN tip-12 (uzun) olarak yeni degerle degistirir."""
    i = tpf.find(anchor)
    if i < 0:
        raise ValueError("anchor yok: %r" % anchor)
    j = i + len(anchor)
    t = tpf[j]
    if t == 0x06:
        ln = tpf[j+1]; end = j + 2 + ln
    elif t == 0x0c:
        ln = struct.unpack_from("<i", tpf, j+1)[0]; end = j + 5 + ln
    else:
        raise ValueError("beklenmeyen tip 0x%02x (anchor %r)" % (t, anchor))
    newf = b"\x0c" + struct.pack("<i", len(new)) + new
    return tpf[:j] + newf + tpf[end:]


def _replace_genelscript_var(tpf: bytes, new: bytes) -> bytes:
    """GENELSCRIPT Data degeri (icerigi 'var\\r\\n...' ile baslayan kisa string) -> yeni (uzun)."""
    k = tpf.find(b"var\r\n")
    if k < 0:
        raise ValueError("GENELSCRIPT var blogu bulunamadi")
    # tip bayti k-2, uzunluk k-1 (kisa string varsayimi)
    if tpf[k-2] != 0x06:
        raise ValueError("GENELSCRIPT var blogu kisa string degil (0x%02x)" % tpf[k-2])
    old_len = tpf[k-1]
    newf = b"\x0c" + struct.pack("<i", len(new)) + new
    return tpf[:k-2] + newf + tpf[k-1+1+old_len:]


def build(template_path: str, out_path: str, paket_adi="Satisa Izin Verme (native BeforePost)") -> str:
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    tpf = wp.paket_data_decode(m.group(1))            # Aselsan govde GUID ile acilir (KORUMA_KODU yok)

    # govdeleri degistir (CompBaseName=TK_FaturaF, EventName'lere DOKUNMA)
    tpf = _replace_genelscript_var(tpf, GENELSCRIPT.encode("cp1254"))
    tpf = _replace_after_anchor(tpf, b"BeforeScript", ONSTART.encode("cp1254"))   # OnStart
    tpf = _replace_after_anchor(tpf, b"AfterScript",  BEFOREPOST.encode("cp1254"))  # BeforePost

    new_hex = wp.paket_data_encode(tpf)               # GUID ile tekrar sifrele (korumasiz)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]

    # PAKET_ADI + yeni PAKET_KODU
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1)+paket_adi+mm.group(2), xml, count=1)
    newkod = "{" + str(uuid.uuid4()).upper() + "}"
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1)+newkod+mm.group(2), xml, count=1)
    # KORUMA=0 + KORUMA_KODU bosalt (korumasiz)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)

    # lisanssiz (bos LISANS/PCUSER)
    data = wp._encode_asspack(xml, "", "")
    open(out_path, "wb").write(data)
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(os.path.expanduser("~"), "Downloads", "fatura1767095146.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "satisa_izin_verme_native.asspack")
    build(TPL, out)

    # --- dogrula ---
    full = wp.decode_asspack_full(out)
    sc = full["scripts"]
    allscr = ""
    for k, lst in (sc.get("scripts") or {}).items():
        allscr += "\n".join(lst)
    print("CIKTI       :", out)
    print("boyut       :", os.path.getsize(out), "byte")
    print("KORUMA      :", full["koruma"], "(0 olmali)")
    print("KORUMA_KODU :", repr(full["koruma_kodu"]))
    print("lisanssiz   :", (not wp.extract_license(out)[0]))
    print("CompBaseName:", sc.get("CompBaseName"))
    print("EventName   :", sc.get("EventName"), "(BeforePost + OnStart olmali)")
    assert full["koruma"] in ("0", 0), "KORUMA 0 degil"
    assert not wp.extract_license(out)[0], "lisanssiz degil"
    assert sc.get("CompBaseName") == ["TK_FaturaF"], "form TK_FaturaF degil"
    assert set(sc.get("EventName") or []) == {"BeforePost", "OnStart"}, "iki native olay yok"
    assert "SetEventMethod" not in allscr, "SetEventMethod KALMAMALI (native olmali)"
    assert "Abort" in allscr and "OZELALANTANIM" in allscr and "Fatura_Ds" in allscr, "mantik eksik"
    assert "GetParamsValue('SATIS_IZIN_ALANI'" in allscr, "parametreli alan adi yok"
    print("\nTUM DOGRULAMALAR GECTI.")
    print("\n--- gomulu scriptler ---")
    for k, lst in (sc.get("scripts") or {}).items():
        for s in lst:
            print("[%s]\n%s\n" % (k, s))
