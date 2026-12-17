// Personel kartı seçenekleri (istemci ve sunucu birlikte kullanır)
export const EMPLOYMENT_TYPES: Record<string, string> = { TAM: "Tam zamanlı", YARI: "Yarı zamanlı", SOZLESMELI: "Sözleşmeli / dönemsel", STAJ: "Stajyer" };
export const EDUCATION_LEVELS: Record<string, string> = { ILK: "İlkokul", ORTA: "Ortaokul", LISE: "Lise / meslek lisesi", ONLISANS: "Ön lisans", LISANS: "Lisans", YUKSEK: "Yüksek lisans ve üstü" };
export const BLOOD_TYPES = ["0 Rh+", "0 Rh-", "A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-"];

/** T.C. kimlik numarası denetimi (11 hane, ilk hane 0 değil, 10. ve 11. hane algoritması) */
export function tcValid(v: string): boolean {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  const d = v.split("").map(Number);
  const d10 = ((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10;
  const d11 = d.slice(0, 10).reduce((a, b) => a + b, 0) % 10;
  return (d10 + 10) % 10 === d[9] && d11 === d[10];
}
