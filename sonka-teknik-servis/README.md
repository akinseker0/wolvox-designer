# Sonka teknik servis eklentisi (`sonka-teknik-servis`)

Sonka teknik servis yazılımının (iş emri, saha teknisyeni, periyodik bakım, stok, kasa, hakediş, partner, e-fatura, santral, SMS) yapısını öğrenen ve kopyasını geliştirmeye yardım eden Claude Code eklentisi.

```
/plugin marketplace add akinseker0/wolvox-designer
/plugin install sonka-teknik-servis@wolvox-designer
```

## İçerik
```
.claude/
├── agents/sonka-gelistirici.md        # kopyayı geliştiren agent
└── skills/sonka/
    ├── SKILL.md                        # dizin ve kurallar
    └── references/
        ├── 00-…18-*.md                 # modül modül ekran ve iş kuralı notları
        ├── 19-yetki-matrisi.md         # 72 yetki, varsayılan roller
        ├── 20-ekran-haritasi.md        # rota → ekran → yetki
        ├── 21-dogrulama-durumu.md      # neyin doğrulandığı / neye erişilmediği
        ├── 23-arayuz-kodu-bulgulari.md # koddan doğrulanan işlemler/alanlar
        └── schema.prisma               # veri modeli ([KOD] = koddan doğrulandı)
```

Kaynak: müşterinin kendi kurulumu, müşterinin izniyle yalnızca görüntülenerek incelendi (2026-12-10). Kayıt verisi içermez.
