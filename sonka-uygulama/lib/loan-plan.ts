// [MÜŞTERİ 2026-12-24] Kredi taksit planı (Wolvox BANKA_KREDI_KUL / _DETAY gibi). Tarayıcıda ön izleme ve sunucuda kayıt aynı
// hesabı kullanır; bu dosya veritabanına dokunmaz.
// - Oranla: aylık faiz, BSMV ve KKDF (faizin yüzdesi) ile eşit taksit. Her taksitte faiz = kalan anapara × aylık faiz,
//   vergi = faiz × (BSMV + KKDF); anapara = taksit − faiz − vergi; kuruş farkı son taksitte.
// - Tutarla: toplam faiz ve vergi taksitlere eşit bölünür (eski kayıtlar böyle açıldı).
// - Bankanın planı: Excel'den alınan satırlar olduğu gibi.
export type PlanRow = { no: number; dueDate: Date; principal: number; interest: number; tax: number; total: number };

const r2 = (x: number) => Math.round(x * 100) / 100;

/** İstanbul gününe göre ilk taksitten i × ay sonrası; 31'i olmayan ayda ayın son günü. */
export function dueAt(first: Date, i: number, months: number): Date {
  const tr = new Date(+first + 3 * 3600_000);
  const y = tr.getUTCFullYear(), mo = tr.getUTCMonth() + i * months, d = tr.getUTCDate();
  const lastDay = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const tod = tr.getUTCHours() * 3600_000 + tr.getUTCMinutes() * 60_000 + tr.getUTCSeconds() * 1000;
  return new Date(Date.UTC(y, mo, Math.min(d, lastDay)) + tod - 3 * 3600_000);
}

/** Taksit planı: anapara, faiz ve vergi taksitlere eşit bölünür; kuruş farkı son taksitte. */
export function loanPlan(o: { principal: number; interest: number; tax: number; count: number; first: Date; months: number }): PlanRow[] {
  const out: PlanRow[] = [];
  const pEach = r2(o.principal / o.count), iEach = r2(o.interest / o.count), tEach = r2(o.tax / o.count);
  for (let i = 0; i < o.count; i++) {
    const last = i === o.count - 1;
    const principal = last ? r2(o.principal - pEach * (o.count - 1)) : pEach;
    const interest = last ? r2(o.interest - iEach * (o.count - 1)) : iEach;
    const tax = last ? r2(o.tax - tEach * (o.count - 1)) : tEach;
    out.push({ no: i + 1, dueDate: dueAt(o.first, i, o.months), principal, interest, tax, total: r2(principal + interest + tax) });
  }
  return out;
}

/** Oranla eşit taksit planı (aylık faiz %, BSMV % ve KKDF % faizin üzerinden). */
export function ratePlan(o: { principal: number; count: number; monthlyRate: number; bsmv: number; kkdf: number; first: Date; months: number }): PlanRow[] {
  const r = (o.monthlyRate / 100) * o.months, t = (o.bsmv + o.kkdf) / 100;
  const g = r * (1 + t); // brüt oran (Wolvox ORAN_BRUT)
  const pay = g > 0 ? r2((o.principal * g) / (1 - Math.pow(1 + g, -o.count))) : r2(o.principal / o.count);
  const out: PlanRow[] = [];
  let left = o.principal;
  for (let i = 0; i < o.count; i++) {
    const interest = r2(left * r), tax = r2(interest * t);
    const last = i === o.count - 1;
    const principal = last ? r2(left) : r2(Math.min(left, pay - interest - tax));
    left = r2(left - principal);
    out.push({ no: i + 1, dueDate: dueAt(o.first, i, o.months), principal, interest, tax, total: r2(principal + interest + tax) });
  }
  return out;
}

/** Plan satırlarında kalan anapara (her taksitten sonra). */
export const leftAfter = (rows: { principal: number }[], start: number) => { let l = start; return rows.map((x) => (l = r2(l - x.principal))); };

const norm = (s: string) => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
function num(s: string | undefined): number {
  let t = String(s ?? "").trim().replace(/\s|₺|TL/gi, "");
  if (!t) return 0;
  const dot = t.lastIndexOf("."), comma = t.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) t = comma > dot ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  else if (comma >= 0) t = t.replace(",", ".");
  else if (dot >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const v = Number(t);
  return Number.isFinite(v) ? v : NaN;
}
function day(s: string): Date | null {
  const t = s.trim();
  let m = t.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) return new Date(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T12:00:00+03:00`);
  m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00+03:00`);
  return null;
}

/** Bankanın ödeme planı (Excel'den okunan ya da yapıştırılan satırlar). Başlık satırındaki adlara göre sütun bulunur:
 *  vade / tarih, anapara (kalan anapara değil), faiz, BSMV, KKDF, vergi, taksit tutarı. Başlık yoksa sıra: vade, taksit, anapara, faiz, vergi. */
export function parseBankPlan(cells: string[][]): { rows: PlanRow[]; error?: string } {
  const lines = cells.filter((r) => r.some((c) => String(c ?? "").trim()));
  if (!lines.length) return { rows: [], error: "Planda satır yok" };
  const hi = lines.findIndex((r) => r.some((c) => /vade|tarih/.test(norm(c))) && r.some((c) => /anapara|ana para|faiz|taksit/.test(norm(c))));
  const col = { due: 0, total: 1, principal: 2, interest: 3, tax: [4] as number[] };
  if (hi >= 0) {
    const h = lines[hi].map(norm);
    const f = (re: RegExp, not?: RegExp) => h.findIndex((c) => re.test(c) && !(not && not.test(c)));
    col.due = f(/vade|tarih/);
    col.principal = f(/ana ?para/, /kalan/);
    col.interest = f(/faiz/, /oran|%/);
    col.tax = h.map((c, i) => (/bsmv|kkdf|vergi/.test(c) && !/oran|%/.test(c) ? i : -1)).filter((i) => i >= 0);
    col.total = f(/taksit|tutar|toplam|ödeme/, /no|sayı|sıra|kalan|tarih/);
  }
  const body = hi >= 0 ? lines.slice(hi + 1) : lines;
  const rows: PlanRow[] = [];
  for (const [k, r] of body.entries()) {
    const due = col.due >= 0 ? day(String(r[col.due] ?? "")) : null;
    if (!due) { if (rows.length && !String(r[col.due] ?? "").trim()) continue; return { rows: [], error: `${k + 1}. satırda vade tarihi okunamadı (gg.aa.yyyy yazın)` }; }
    const interest = col.interest >= 0 ? num(r[col.interest]) : 0;
    const tax = col.tax.reduce((s, i) => s + num(r[i]), 0);
    const total = col.total >= 0 ? num(r[col.total]) : NaN;
    let principal = col.principal >= 0 ? num(r[col.principal]) : NaN;
    if (!Number.isFinite(principal) && Number.isFinite(total)) principal = total - interest - tax;
    if (![principal, interest, tax].every((x) => Number.isFinite(x) && x >= 0)) return { rows: [], error: `${k + 1}. satırda tutarlar okunamadı` };
    rows.push({ no: rows.length + 1, dueDate: due, principal: r2(principal), interest: r2(interest), tax: r2(tax), total: r2(principal + interest + tax) });
  }
  if (!rows.length) return { rows: [], error: "Planda taksit satırı yok" };
  if (rows.length > 360) return { rows: [], error: "En çok 360 taksit" };
  return { rows };
}

/** Erken kapatma: kapatma gününde ödenecek tutar. Kalan anaparanın tamamı, vadesi gelmiş taksitlerin faizi ve vergisi,
 *  sıradaki taksitin faiz ve vergisinin önceki vadeden (ilk taksitte kullanım gününden) bu yana geçen güne düşen payı. */
export function earlyClose(o: { startDate: Date; installments: { no: number; dueDate: Date; principal: number; interest: number; tax: number; open: boolean }[]; at: Date }) {
  const all = [...o.installments].sort((a, b) => a.no - b.no);
  const open = all.filter((i) => i.open);
  let principal = open.reduce((x, i) => x + i.principal, 0), interest = 0, tax = 0, days = 0;
  for (const i of open) {
    if (i.dueDate.getTime() <= o.at.getTime()) { interest += i.interest; tax += i.tax; continue; }
    const prev = all.filter((x) => x.no < i.no).pop()?.dueDate ?? o.startDate;
    if (prev.getTime() >= o.at.getTime()) continue;
    const span = Math.max(1, (i.dueDate.getTime() - prev.getTime()) / 86400_000);
    days = Math.max(0, Math.round((o.at.getTime() - prev.getTime()) / 86400_000));
    const part = Math.min(1, days / span);
    interest += i.interest * part; tax += i.tax * part;
    break;
  }
  // sonraki taksitlerin faizi ödenmez; anaparaları kalan anaparanın içinde
  principal = r2(principal); interest = r2(interest); tax = r2(tax);
  return { principal, interest, tax, total: r2(principal + interest + tax), days };
}
