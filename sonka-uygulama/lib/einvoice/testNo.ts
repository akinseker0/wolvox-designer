// [2026-12-29] Entegratörün test hesabını başka firmalar da kullanıyor: ARS / EFT / IRT ile 1'den başlayan test numaraları
// orada dolu çıktı ("Daha önce gönderdiğiniz bir faturayı tekrar göndermeye çalıştınız"). Test numarası GİB biçiminde
// (3 karakter seri + yıl + 9 hane) ama yılın saniyesinden üretilir: 5xxxxxxxx aralığı, 1'den sayan sayaçlarla çakışmaz.
// Yalnız entegratör TEST ortamında kullanılır; canlı numara sayaçlarına dokunmaz.

/** Test ortamı numarası: önek + yıl + 9 hane (5 ile başlar). taken, Sonka'da aynı numara varsa true döner. */
export async function uniqueTestNo(prefix: string, year: number, taken: (no: string) => Promise<boolean>, now = Date.now()): Promise<string> {
  const start = Date.UTC(year, 0, 1) - 3 * 3600_000; // Türkiye saatiyle yılbaşı
  const sec = Math.max(0, Math.floor((now - start) / 1000));
  let n = 500_000_000 + sec * 10 + Math.floor(Math.random() * 10);
  for (let i = 0; i < 50; i++, n++) {
    const no = `${prefix}${year}${String(n % 1_000_000_000).padStart(9, "0")}`;
    if (!(await taken(no))) return no;
  }
  throw new Error("Test numarası üretilemedi");
}

/** Entegratörün "bu numara/fatura daha önce gönderildi" yanıtı (EDM test hesabında başkasının numarası). */
export const isDuplicateNo = (msg: string) => /daha önce gönderdiğiniz|tekrar göndermeye|mükerrer|already (been )?sent|duplicate/i.test(msg);
