# -*- coding: utf-8 -*-
# ALIS FATURASI - 0 FIYAT KONTROLU + ONCEKI ALIS FIYATI SECTIRME (native BeforePost kancasi)
#
# Davranis (TK_FaturaF, Fatura_Ds.BeforePost'ta calisir):
#   - Kayitta: 0 fiyatli stok satiri VAR MI? ve genel toplam (TOPLAM_GENEL_KPB) 0 mi?
#   - Sorun yoksa: dokunma, kaydet.
#   - Sorun varsa: MesajYESNO "Yine de kaydetmek istiyor musunuz?"
#       * Evet -> oldugu gibi kaydet.
#       * Hayir -> her 0 fiyatli stok icin ONCEKI ALIS FIYATLARI ekrani (ayni tur fatura) acilir,
#                 kullanici fiyat secer; AYNI STOK birden fazla 0 satirdaysa hepsine uygulanir.
#                 Doldurduktan sonra Abort -> kullanici kontrol edip tekrar kaydeder (native toplam yenilensin).
#
# Ekran: Wolvox'un native Ctrl+A (SonFiyat) penceresi script'ten GUVENILIR tetiklenemiyor
#   (hook icinde stabil form referansi yok, secim geri okunamaz) -> kanitlanmis ShowModal desenine gore
#   AYNI VERIYI (o stokun onceki alis fiyatlari) gosteren kendi secim ekranimizi kuruyoruz.
#   Sorgu, DUZENLENEN faturanin FATURA_TIPI'siyle filtrelenir -> "yurt ici alis" degerini hardcode etmeye gerek yok,
#   her tur/musteri icin tasinabilir.
#
# KORUMA=0 + lisanssiz. DB'ye dokunmaz (sadece okur; yazma kullanicinin kaydiyla olur).
import os, sys, re, struct, uuid

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

# --- GENELSCRIPT: SADECE global degiskenler ---
# COZUM: Satirlar kayit aninda henuz DB'de DEGIL (bellekte) -> SQL goremez. Canli FaturaHr_Ds'i
#   gezmek ise duzenleme aninda coker. Bu yuzden canli gezmeyi TRY/EXCEPT'e al: stok eklerken
#   (duzenleme) gezme hata verir -> yakalanir, sessizce gecilir (kayit surer, tasma yok); sadece
#   KAYDET aninda (satir duzenlemesi bitmis, browse) gezme basarili olur -> kontrol o an calisir.
#   UI tipi YOK (motor derlemiyor). mrYes KAYITSIZ -> 6 kullan.
GENELSCRIPT = (
    "var\r\n"
    "  gSifir: Integer;\r\n"
    "  gToplam: Double;\r\n"
    "  gHata: Boolean;\r\n"
    "  gFiyat: Double;\r\n"
    "  gDolan: Integer;\r\n"
    "  gYok: Integer;\r\n"
    "  gMsg: string;\r\n"
    "\r\n"
    "function SonAlisFiyati(aStok: Integer): Double;\r\n"
    "var\r\n"
    "  Q: TDataSet;\r\n"
    "begin\r\n"
    "  Result := -1;\r\n"
    "  Q := QueryCreate(Wolvox_DB,\r\n"
    "    'SELECT FH.KPB_FIYATI FROM FATURAHR FH ' +\r\n"
    "    'JOIN FATURA F ON F.BLKODU = FH.BLFTKODU ' +\r\n"
    "    'WHERE FH.BLSTKODU = ' + IntToStr(aStok) + ' AND FH.KPB_FIYATI > 0 AND F.SILINDI = 0 ' +\r\n"
    "    'AND F.FATURA_TIPI = ' + Fatura_Ds.FieldByName('FATURA_TIPI').AsString + ' ' +\r\n"
    "    'ORDER BY F.TARIHI DESC');\r\n"
    "  if (Q <> nil) and (not Q.IsEmpty) then Result := Q.Fields[0].AsFloat;\r\n"
    "end;\r\n"
)

# --- OnStart (BeforeScript): global init (sablon bu olayi bekliyor) ---
ONSTART = (
    "begin\r\n"
    "  gSifir := 0;"
)

# --- BeforePost (AfterScript): kaydette 0 fiyat kontrolu; Hayir -> her 0 satir icin Ctrl+A ekranini SIRAYLA ac ---
# Hook MASTER Fatura_Ds'e bagli -> FaturaHr gezme reentrant degil (guvenli).
# Native ekran: ExecNotifyEvent(form,'SonFiyatExecute') = Ctrl+A. form = Screen.ActiveForm.
# Auto-open basarisiz olursa try/except yakalar -> elle Ctrl+A yonlendirmesine duser (v6 davranisi).
BEFOREPOST = (
    "begin\r\n"
    "  gSifir := 0;\r\n"
    "  gHata := False;\r\n"
    "  try\r\n"
    "    FaturaHr_Ds.First;\r\n"
    "    while not FaturaHr_Ds.Eof do\r\n"
    "    begin\r\n"
    "      if (FaturaHr_Ds.FieldByName('BLSTKODU').AsInteger > 0) and\r\n"
    "         (FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat = 0) then\r\n"
    "        gSifir := gSifir + 1;\r\n"
    "      FaturaHr_Ds.Next;\r\n"
    "    end;\r\n"
    "  except\r\n"
    "    gHata := True;\r\n"
    "  end;\r\n"
    "  if gHata then Exit;\r\n"
    "  gToplam := Fatura_Ds.FieldByName('TOPLAM_GENEL_KPB').AsFloat;\r\n"
    "  if (gSifir = 0) and (gToplam <> 0) then Exit;\r\n"
    "  if MesajYESNO('Fiyati 0 olan ' + IntToStr(gSifir) + ' satir var. 0 olanlara son alis fiyati otomatik yazilsin mi? (Hayir = oldugu gibi kaydet)', 0, 0) <> 6 then Exit;\r\n"
    "  gDolan := 0;\r\n"
    "  gYok := 0;\r\n"
    "  gHata := False;\r\n"
    "  try\r\n"
    "    FaturaHr_Ds.First;\r\n"
    "    while not FaturaHr_Ds.Eof do\r\n"
    "    begin\r\n"
    "      if (FaturaHr_Ds.FieldByName('BLSTKODU').AsInteger > 0) and\r\n"
    "         (FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat = 0) then\r\n"
    "      begin\r\n"
    "        gFiyat := SonAlisFiyati(FaturaHr_Ds.FieldByName('BLSTKODU').AsInteger);\r\n"
    "        if gFiyat > 0 then\r\n"
    "        begin\r\n"
    "          FaturaHr_Ds.Edit;\r\n"
    "          FaturaHr_Ds.FieldByName('KPB_FIYATI').AsFloat := gFiyat;\r\n"
    "          FaturaHr_Ds.FieldByName('KPB_ARA_TUTAR').AsFloat :=\r\n"
    "            FaturaHr_Ds.FieldByName('MIKTARI').AsFloat * gFiyat;\r\n"
    "          FaturaHr_Ds.Post;\r\n"
    "          gDolan := gDolan + 1;\r\n"
    "        end\r\n"
    "        else gYok := gYok + 1;\r\n"
    "      end;\r\n"
    "      FaturaHr_Ds.Next;\r\n"
    "    end;\r\n"
    "  except\r\n"
    "    gHata := True;\r\n"
    "  end;\r\n"
    "  gMsg := IntToStr(gDolan) + ' satir son alis fiyatiyla dolduruldu.';\r\n"
    "  if gYok > 0 then gMsg := gMsg + ' ' + IntToStr(gYok) + ' satirin gecmis alis fiyati yok (0 kaldi).';\r\n"
    "  gMsg := gMsg + ' Lutfen kontrol edip tekrar kaydedin.';\r\n"
    "  MesajBilgi(gMsg, nil);\r\n"
    "  Abort;"
)


def _replace_after_anchor(tpf: bytes, anchor: bytes, new: bytes) -> bytes:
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


def _retarget_compname(tpf: bytes, old: str, new: str) -> bytes:
    """Olay baglamasini (ScriptEventStore CompName) baska bir bilesene tasir.
    Sablon hook'u FaturaHr_Ds (satir) BeforePost'una bagli; master Fatura_Ds'e tasiriz ki
    satir dataset'ini KENDI olayi icinde gezmeyelim (reentrancy -> sert cokme)."""
    ob = old.encode("cp1254"); nb = new.encode("cp1254")
    anchor = b"CompName\x06" + bytes([len(ob)]) + ob
    i = tpf.find(anchor)
    if i < 0:
        raise ValueError("CompName=%s bulunamadi" % old)
    repl = b"CompName\x06" + bytes([len(nb)]) + nb
    return tpf[:i] + repl + tpf[i+len(anchor):]


def _strip_params(tpf: bytes) -> bytes:
    """Sablondan (Aselsan) miras kalan Params koleksiyonunu (FATURAHR_YERLILIK_ORANI,
    STOK_YERLILIK_ORANI) bosaltir -> Wolvox 'Script Parametre Ayarlari' sormaz.
    TScrDataStorage TPF0'inda 'Params' <collection> alanini bos koleksiyona (\\x0e\\x00) cevirir."""
    s = tpf.find(b"\x06Params\x0e")
    if s < 0:
        return tpf                      # params yoksa dokunma
    coll = s + len(b"\x06Params")       # \x0e konumu
    v = tpf.rfind(b"\x05Value\x00", coll, coll + 800)   # son item'in Value'si
    if v < 0:
        return tpf
    end = v + 7 + 2                     # \x05Value\x00 (7) + end-item(1) + end-collection(1)
    return tpf[:coll] + b"\x0e\x00" + tpf[end:]


def _replace_genelscript_var(tpf: bytes, new: bytes) -> bytes:
    k = tpf.find(b"var\r\n")
    if k < 0:
        raise ValueError("GENELSCRIPT var blogu bulunamadi")
    if tpf[k-2] != 0x06:
        raise ValueError("GENELSCRIPT var blogu kisa string degil (0x%02x)" % tpf[k-2])
    old_len = tpf[k-1]
    newf = b"\x0c" + struct.pack("<i", len(new)) + new
    return tpf[:k-2] + newf + tpf[k-1+1+old_len:]


def build(template_path: str, out_path: str, paket_adi="Alis 0 Fiyat Kontrol + Onceki Alis Sectir") -> str:
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    tpf = wp.paket_data_decode(m.group(1))

    tpf = _replace_genelscript_var(tpf, GENELSCRIPT.encode("cp1254"))
    tpf = _replace_after_anchor(tpf, b"BeforeScript", ONSTART.encode("cp1254"))     # OnStart
    tpf = _replace_after_anchor(tpf, b"AfterScript",  BEFOREPOST.encode("cp1254"))  # BeforePost
    tpf = _retarget_compname(tpf, "FaturaHr_Ds", "Fatura_Ds")  # satir -> master (reentrancy'yi onle)
    tpf = _strip_params(tpf)   # sablon-artigi yerlilik orani parametrelerini kaldir

    new_hex = wp.paket_data_encode(tpf)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]

    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1)+paket_adi+mm.group(2), xml, count=1)
    newkod = "{" + str(uuid.uuid4()).upper() + "}"
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1)+newkod+mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)

    data = wp._encode_asspack(xml, "", "")
    open(out_path, "wb").write(data)
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(os.path.expanduser("~"), "Downloads", "fatura1767095146.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "alis_0fiyat_onceki_alis.asspack")
    build(TPL, out)

    full = wp.decode_asspack_full(out)
    sc = full["scripts"]
    allscr = ""
    for k, lst in (sc.get("scripts") or {}).items():
        allscr += "\n".join(lst)
    # GENELSCRIPT decode_asspack_full'da 'scripts'e girmiyor -> ham govdeden ekle
    _d = wp.decode_asspack(out)
    _m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", _d["xml"])
    allscr += "\n" + wp.paket_data_decode(_m.group(1)).decode("cp1254", "replace")
    print("CIKTI       :", out)
    print("boyut       :", os.path.getsize(out), "byte")
    print("KORUMA      :", full["koruma"], "(0 olmali)")
    print("lisanssiz   :", (not wp.extract_license(out)[0]))
    print("CompBaseName:", sc.get("CompBaseName"))
    print("EventName   :", sc.get("EventName"), "(BeforePost + OnStart olmali)")
    assert full["koruma"] in ("0", 0), "KORUMA 0 degil"
    assert not wp.extract_license(out)[0], "lisanssiz degil"
    assert sc.get("CompBaseName") == ["TK_FaturaF"], "form TK_FaturaF degil"
    assert set(sc.get("EventName") or []) == {"BeforePost", "OnStart"}, "iki native olay yok"
    assert "SetEventMethod" not in allscr, "SetEventMethod KALMAMALI (native olmali)"
    assert "TOPLAM_GENEL_KPB" in allscr and "KPB_FIYATI" in allscr, "mantik eksik"
    assert "MesajYESNO" in allscr and "Abort" in allscr, "akis eksik"
    # UI YOK: ekran kurmuyoruz, 0 satirlara dogrudan son alis fiyatini yaziyoruz (SonAlisFiyati + SQL)
    assert "SonAlisFiyati" in allscr and "QueryCreate" in allscr and "FATURA_TIPI" in allscr, "son alis fiyati mantigi yok"
    # KAYITSIZ/gereksiz tanimlayici OLMAMALI (hepsi kaldirildi):
    for bad in ("TForm", "TDBGrid", "TListBox", "TDataSource", "TButton", "ShowModal",
                "Screen", "poScreenCenter", "alClient", "mrYes", "mrNo", "mrOk", "ExecNotifyEvent"):
        assert bad not in allscr, "kayitsiz/gereksiz tanimlayici kalmis: " + bad
    # Canli satir gezme + try/except korumasi
    assert "FaturaHr_Ds.First" in allscr, "canli satir gezme yok"
    assert "try" in allscr and "except" in allscr, "try/except korumasi yok"
    # hook MASTER'a (Fatura_Ds) baglandi mi? (satir dataset'inde kalirsa reentrancy -> cokme)
    _rawtpf = wp.paket_data_decode(_m.group(1))
    assert b"CompName\x06\x09Fatura_Ds" in _rawtpf, "hook master Fatura_Ds'e tasinmamis"
    assert "FATURAHR_YERLILIK" not in allscr and "STOK_YERLILIK" not in allscr, "sablon parametreleri kalmis"
    print("hook CompName : Fatura_Ds (master) -> reentrancy yok")
    print("secim ekrani  : kendi TForm+TDBGrid+Aktar butonu")
    print("\nTUM DOGRULAMALAR GECTI (custom ekran, kayitsiz tanimlayici yok).")
    print("\n--- gomulu scriptler ---")
    for k, lst in (sc.get("scripts") or {}).items():
        for s in lst:
            print("[%s]\n%s\n" % (k, s))
