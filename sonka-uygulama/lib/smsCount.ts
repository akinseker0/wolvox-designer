// SMS karakter / parça sayacı (istemcide de çalışır). GSM-7 + Türkçe tek kaydırma tablosu; olmazsa UCS-2.
const GSM = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const EXT = "^{}\\[~]|€";
const TR_SHIFT = "ŞşĞğçİı";

export function smsCount(text: string): { chars: number; parts: number } {
  let units = 0;
  let gsm = true;
  for (const ch of text) {
    if (GSM.includes(ch)) units += 1;
    else if (EXT.includes(ch) || TR_SHIFT.includes(ch)) units += 2;
    else { gsm = false; break; }
  }
  const chars = [...text].length;
  if (!gsm) return { chars, parts: chars === 0 ? 0 : chars <= 70 ? 1 : Math.ceil(chars / 67) };
  // Türkçe tek kaydırma başlığı tek SMS'te 3, uzun mesajda parça başı 3 birim yer kaplar (yaklaşık; canlıda 155 = 1 SMS)
  const tr = [...text].some((c) => TR_SHIFT.includes(c));
  const single = tr ? 155 : 160;
  const multi = tr ? 149 : 153;
  const len = tr ? units - [...text].filter((c) => TR_SHIFT.includes(c)).length : units;
  return { chars, parts: len === 0 ? 0 : len <= single ? 1 : Math.ceil(len / multi) };
}
