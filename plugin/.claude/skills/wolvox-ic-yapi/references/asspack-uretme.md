# .asspack üretme — hazır üreteçlerle içe-aktarılabilir paketler

Bu skill, Wolvox'a **Tanımlar → Script Paket İşlemleri → İçe Aktar** ile yüklenen `.asspack`
paketlerini elle script yapıştırmadan **tek komutla** üretir. Üreteçler + codec + şablon
`scripts/uretec/` altında **kendi kendine yeter** (başka dosya gerekmez).

## Tek komutla üret (CLI)
```
cd scripts/uretec
python uret.py <tur> [--out DOSYA.asspack] [--lisans-kaynak CALISAN.asspack]
```
`<tur>`:
| tur | ne yapar | hedef form |
|---|---|---|
| `buton` | örnek "merhaba" butonu (şablon) | TK_ServisF |
| `recete` | servis fişi → **Üretim Reçetesi** (BASIT_URETIM/HR, DURUMU=1) | TK_ServisF |
| `parcalama` | servis fişi → **Üretim (Parçalama)** (BASIT_URETIM_PRC, RECETE_TIPI=2) | TK_ServisF |
| `fatura` | servis fişi → **Satış Faturası (taslak)** — cari/stok İŞLENMEZ, bakiye bozulmaz | TK_ServisF |
| `fatura-entegre` | servis fişi → **Satış Faturası (ENTEGRE)** — CARIHR+STOKHR işlenir | TK_ServisF |
| `maliyet` | servis fişine alt **maliyet paneli** (ikon+renk, mesajsız) | TK_ServisF |
| `grid-maliyet` | servis ürün grid'ine **canlı hesaplanmış "Maliyet" kolonu** | TK_ServisF / DBGridHR |

**Varsayılan LİSANSSIZ** (boş LISANS/PCUSER) — başka Wolvox'a kurmak için genelde yeter.
Lisans gerekirse `--lisans-kaynak` ile çalışan bir paketten alınır. **Repoya asla lisanslı paket koyma.**

## Python'dan (Claude için)
```python
import sys; sys.path.insert(0, "<...>/scripts/uretec")
import gridmaliyetgen, wolvox_paket as wp
res = gridmaliyetgen.generate()                  # {genel_script, after_script, form_cls}
gridmaliyetgen.build_package(res, "cikti.asspack",
    template_path="<...>/scripts/uretec/template_buton.asspack",
    paket_adi="Servis grid maliyet", lisans_b64="", pcuser_b64="")  # lisanssiz
```
Üreteçler: `buttongen.py`, `recetegen.py`, `faturagen.py`, `maliyetgen.py`, `gridmaliyetgen.py`.
Codec: `wolvox_paket.py` (`build_asspack2`, `decode_asspack`, `extract_license`; `mc_P.bin`/`mc_S.bin` yanında).

## Üretirken UYULACAK script kuralları (hepsi CANLI doğrulandı — detay `ekran-ozellestirme.md`)
- **After-script = olay gövdesi** `begin <ifadeler>`; kapanış `End;`'i werp ekler → **sona `end` KOYMA**.
- **After-script'e `MesajBilgi` KOYMA** → OnActivate her odaklanışta tetiklenir, sürekli kutu çıkar.
  Mesajı sadece buton handler'ına koy.
- **GENELSCRIPT'te Extended(sayısal)-DÖNÜŞLÜ `function` → AV** → string-dönüşlü yap ya da inline et
  (Extended LOKAL değişken OK). `function` dönüşü `Result :=` ile (fonksiyon adına atama AV verir).
- **İdempotent ol:** buton/kolon/panel önceki import'tan kalmış olabilir → **bul-ya-da-oluştur**,
  özelliği (ikon/renk) HER DURUMDA uygula (guard'la Exit edersen mevcut kontrole uygulanmaz).
- **TEdit.Create → AV**; değer göstermek için `TLabel` kullan.
- **Buton ikonu:** `TToolButton(b).ImageIndex := N` (ToolBar1 global ImageList; 249=belge, 211=işlem, 68=para).
- **Stil:** `TPanel.Caption:=''` (yazı kalkar), panel rengi `ParentBackground:=False` + `Color:=<tamsayı>`,
  yazı rengi `TLabel.Font.Color:=<tamsayı>` (TColor=`$00BBGGRR`).
- **Grid hesaplanmış kolon:** `GridColumnAdd` + `SetEventMethod(grid,'OnDrawColumnCell',...)` + hücreye
  `Canvas.TextOut` ile çiz (dataset olayları crash eder, grid olayları ETMEZ). Handler SADECE
  `Column.Title.Caption='<başlık>'` kolonuna çizsin → native sütun/renkler korunur. Sağa hizalama `Canvas.TextWidth`.
- TR locale: `AsString` virgüllü → SQL öncesi `,`→`.`; para karşılaştırmasını DB'de `CAST(ROUND(x*100) AS INTEGER)` ile cents yap.

## Veri modelleri (değer üreten paketler için)
- Üretim reçetesi/parçalama: `references/basit-uretim-recete-modeli.md`
- Satış faturası (taslak/entegre, sayaç no, CARIHR/STOKHR): `references/servis-fatura-modeli.md`
- Script ortam kuralları: `references/script-ortam-kurallari.md`
- Ekran özelleştirme (buton/grid/stil/olay, tüm CANLI bulgular): `references/ekran-ozellestirme.md`
