import Link from "next/link";
import { isoDate } from "@/lib/format";
import type { Period } from "@/lib/finance";

const KINDS: [string, string][] = [["bugun", "Günlük"], ["hafta", "Haftalık"], ["ay", "Aylık"], ["ozel", "Tarih aralığı"], ["tumu", "Tümü"]];

/** Kasa dönem seçimi: Günlük | Haftalık | Aylık | Tarih aralığı | Tümü + önceki/sonraki */
export function PeriodNav({ path, p, extra = "" }: { path: string; p: Period; extra?: string }) {
  const x = extra ? `&${extra}` : "";
  return (
    <div className="inline" style={{ marginBottom: 10, flexWrap: "wrap" }}>
      <span className="pills">
        {KINDS.map(([k, l]) => <Link key={k} href={`${path}?donem=${k}${x}`} className={p.kind === k ? "on" : ""}>{l}</Link>)}
      </span>
      {p.prevQs ? <Link className="btn sm" href={`${path}?${p.prevQs}${x}`}>‹ Önceki dönem</Link> : null}
      <b>{p.label}</b>
      {p.nextQs ? <Link className="btn sm" href={`${path}?${p.nextQs}${x}`}>Sonraki dönem ›</Link> : null}
      {p.kind === "ozel" ? (
        <form className="inline" action={path}>
          <input type="hidden" name="donem" value="ozel" />
          {extra.split("&").filter(Boolean).map((kv) => { const [k, v] = kv.split("="); return <input key={k} type="hidden" name={k} value={decodeURIComponent(v ?? "")} />; })}
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={p.from ? isoDate(p.from) : ""} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={p.to ? isoDate(new Date(p.to.getTime() - 86400000)) : ""} /></label>
          <button>Filtrele</button>
        </form>
      ) : null}
    </div>
  );
}
