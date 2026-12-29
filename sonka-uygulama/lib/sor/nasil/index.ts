// "Nasıl yapılır" sorularının bütün işleri. Adımlar burada yazılmaz: lib/kilavuz.ts içindeki bölümden okunur (konu: "sayfa#bölüm").
import type { NasilTanim } from "../cekirdek";
import { NASIL_MUHASEBE } from "./muhasebe";
import { NASIL_SATIS } from "./satis";
import { NASIL_SERVIS } from "./servis";

export const NASIL: NasilTanim[] = [...NASIL_SERVIS, ...NASIL_SATIS, ...NASIL_MUHASEBE];
