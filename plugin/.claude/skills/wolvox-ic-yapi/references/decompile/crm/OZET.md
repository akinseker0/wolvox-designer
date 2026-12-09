# CRM (müşteri ilişkileri) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 24 fonksiyon. `K_CrmU` + `K_AktiviteU` + `K_FirsatU`. Aktivite, fırsat, randevu,
çağrı, müşteri grupları. Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `FirsatBulExecute` | Fırsat (opportunity) bul |
| `ProjeSatisBelgeFaturaToplam` / `KampanyaBelgeFaturaToplam` | Projeye/kampanyaya bağlı fatura toplamı |
| `BelgeOzelAlanAyarla` | Belge özel alanlarını ayarla (CRM↔belge bağı) |
| `BuildCariGroups` | Cari grupları oluştur (segmentasyon) |
| `karaListeLimitMesajAc` | **Kara liste / limit** uyarısı (riskli cari) |
| `CagriDinleExecute` | Çağrı dinleme (Caller ID entegrasyonu) |
| Cari/Bayi/Kampanya/ProjeSatisDestek `DatasetAc` | İlgili veri kümelerini açma |

## Çıkarım
CRM, belgelerle (ProjeSatis/Kampanya fatura toplamı) ve cari ile (grup, kara liste, limit) entegre;
aktivite/fırsat/randevu kayıtları `CRM_*` tablolarında. Caller ID ile gelen çağrıda cari eşleştirme.

## Pratik
"Müşteri aktivite/fırsat takibi" → `K_AktiviteU`/`K_FirsatU`; "riskli cari uyarısı" → `karaListeLimitMesaj`;
"proje/kampanya satış toplamı" → `ProjeSatisBelgeFaturaToplam`.

## Salt-okunur satış/müşteri-ürün analizi (SQL)
CRM'in müşteri/ürün analiz **raporlarını** (karlılık, en çok satılan, çapraz satış, bölge,
pazarlamacı, müşteri↔ürün) FATURAHR×FATURA×STOK×CARI join'iyle salt-okunur üretme bilgisi
(join, alan haritası, FATURA_TIPI süzgeci, maliyet taşınabilirliği) ayrı belgede:
`../../notlar/crm-satis-analiz-sorgulari.md`.
