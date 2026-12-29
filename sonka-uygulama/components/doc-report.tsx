// [MÜŞTERİ 2026-12-25] Belge raporlarının ortak görünümü: üstte süzgeç (tarih, arama, rapora özel seçimler), tek Excel düğmesi,
// tablo ve süzülen bütün satırların toplamı. Satıra basınca belge açılır. Raporlar sol menüde kendi bölümlerinin "Raporlar" başlığında.
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl } from "@/lib/format";
import { baseFilter, type Report, type Sp, type Cell } from "@/lib/docReports";

export type Pick = { name: string; label: string; options: [string, string][] };

export function DocReport({ title, sub, path, sp, rep, picks = [], excel = true, children }: { title: string; sub: string; path: string; sp: Sp; rep: Report; picks?: Pick[]; excel?: boolean; children?: ReactNode }) {
  const f = baseFilter(sp);
  const qs = new URLSearchParams({ bas: f.bas, bit: f.bit, ...(f.q ? { q: f.q } : {}) });
  for (const p of picks) if (sp[p.name]) qs.set(p.name, sp[p.name]!);
  const money = new Set(rep.money);
  const cell = (v: Cell, i: number) => (money.has(i) ? (v == null ? "" : tl(Number(v))) : v ?? "");
  const first = rep.money.length ? Math.min(...rep.money) : rep.head.length;
  return (
    <>
      <PageHead title={title} sub={sub}>{excel && rep.rows.length ? <a className="btn" href={`${path}/disa-aktar?${qs}`}>Excel&apos;e aktar</a> : null}</PageHead>
      {children}
      <Card>
        <form className="inline" method="get" action={path}>
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={f.bas} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={f.bit} /></label>
          <input type="search" name="q" defaultValue={f.q} placeholder="Cari ya da belge no" style={{ width: 200 }} aria-label="Cari ya da belge no" />
          {picks.map((p) => <select key={p.name} name={p.name} defaultValue={sp[p.name] ?? ""} aria-label={p.label}><option value="">{p.label}</option>{p.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>)}
          <button>Filtrele</button>
        </form>
      </Card>
      <Card>
        {!rep.rows.length ? <Empty>Bu süzgece uyan belge yok.</Empty> : (
          <Table head={rep.head.map((h, i) => (money.has(i) ? <span key={h} className="r">{h}</span> : h))} foot={<>{rep.foot.map((t) => (
            <tr key={t.label}><th colSpan={first}>{t.label}</th>{t.cells.map((v, i) => <th key={i} className={money.has(first + i) ? "r" : undefined}>{cell(v, first + i)}</th>)}{rep.head.length - first - t.cells.length > 0 ? <th colSpan={rep.head.length - first - t.cells.length} /> : null}</tr>
          ))}</>}>
            {rep.rows.map((r, k) => (
              <tr key={k} className={r.off ? "muted" : undefined}>
                {r.cells.map((v, i) => <td key={i} className={money.has(i) ? "r" : undefined}>{i === 1 && r.href ? <Link href={r.href}>{cell(v, i)}</Link> : cell(v, i)}</td>)}
              </tr>
            ))}
          </Table>
        )}
        {rep.note ? <p className="small muted">{rep.note}</p> : null}
      </Card>
    </>
  );
}

/** Excel: aynı süzgeçle bütün satırlar ve toplamlar. */
export function reportSheetRows(rep: Report) {
  const first = rep.money.length ? Math.min(...rep.money) : rep.head.length;
  return [...rep.rows.map((r) => r.cells), ...rep.foot.map((t) => [`Toplam · ${t.label}`, ...Array(first - 1).fill(null), ...t.cells])];
}
