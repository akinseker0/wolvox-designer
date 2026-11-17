---
name: asspack-lisanssiz-varsayilan
description: "Kullanıcı: üretilen her .asspack LİSANSSIZ (boş LISANS/PCUSER) olsun — dağıtım için"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-10-30T08:21:46.015Z
---

Kullanıcı talebi (kalıcı): **Ürettiğim her Wolvox `.asspack` paketi LİSANSSIZ olsun** —
`build_package(..., lisans_b64="", pcuser_b64="")` ile LISANS ve PCUSER boş.

**Why:** Paketi herhangi bir müşterinin Wolvox'una gönderip "İçe Aktar" dedirtmek istiyor;
dolu lisans başka kuruluma kurulmuyor (import "bu lisans numarası için değildir" diyor).
Boş LISANS kontrolü atlatıyor (hipotez, kullanıcı test ediyor — bkz. [[wolvox-designer-automation]]
ve skill `references/paket-lisans-dagitim.md`). Ayrıca lisans kimlik bilgisi, repoda/paylaşımda istenmiyor.

**How to apply:** `recetegen`/`faturagen`/doğrudan `wolvox_paket.build_asspack2` çağrılarında
`lisans_b64="", pcuser_b64=""` geç (template_buton.asspack zaten KORUMA=0, SIFRESIZ=True, LISANS boş).
Belirli bir lisansa KİLİTLEMEK özellikle istenmedikçe asla dolu lisans gömme.
