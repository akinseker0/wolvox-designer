import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { d, tl } from "@/lib/format";
import { DOC_TYPE } from "@/lib/cheque";
import { chequeReport, type ChequeReportFilter } from "@/lib/chequeReport";
import { PageHead, Card, Stat, Table, Empty, Badge } from "@/components/ui";
import { CekSenetNav } from "../nav";

/** [Müşteri isteği, 2026-12-21] Çek / senet raporu: durum özeti, vade dağılımı, cari bazında açık evrak; Excel */
export default async function CekSenetRapor({ searchParams }: { searchParams: Promise<ChequeReportFilter> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const f = await searchParams;
  const r = await chequeReport(f);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  // Evrak listesine geçerken aynı tür ve vade süzgeci taşınır
  const list = (extra: Record<string, string>) => `/finans/cek-senet?${new URLSearchParams({ ...(f.tur ? { tur: f.tur } : {}), ...(f.vade1 ? { vade1: f.vade1 } : {}), ...(f.vade2 ? { vade2: f.vade2 } : {}), ...(f.teminat ? { teminat: f.teminat } : {}), ...extra })}`;
  return (
    <>
      <PageHead title="Çek / senet raporu" sub="Durumlara göre özet, açık evrakın vade dağılımı ve cari bazında alınacak / ödenecek evrak.">
        {can(u, "ceksenet.view", "ceksenet.manage") ? <a className="btn" href={`/finans/cek-senet/rapor/excel${qs ? "?" + qs : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <CekSenetNav u={u} active="/finans/cek-senet/rapor" />
      <form className="card inline" action="/finans/cek-senet/rapor">
        <label className="f">Evrak türü<select name="tur" defaultValue={f.tur ?? ""}><option value="">Hepsi</option><option value="musteri">Müşteri evrakı (alınacak)</option><option value="kendi">Kendi evrakımız (ödenecek)</option>{Object.entries(DOC_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="f">Vade başı<input type="date" name="vade1" defaultValue={f.vade1 ?? ""} /></label>
        <label className="f">Vade sonu<input type="date" name="vade2" defaultValue={f.vade2 ?? ""} /></label>
        <label className="f">Düzenleme başı<input type="date" name="giris1" defaultValue={f.giris1 ?? ""} /></label>
        <label className="f">Düzenleme sonu<input type="date" name="giris2" defaultValue={f.giris2 ?? ""} /></label>
        <label className="f">Teminat<select name="teminat" defaultValue={f.teminat ?? ""}><option value="">Dahil</option><option value="1">Yalnız teminat</option><option value="0">Hariç</option></select></label>
        <label className="f">Cari / evrak<input name="q" defaultValue={f.q ?? ""} placeholder="Cari, borçlu, evrak no" /></label>
        <button>Filtrele</button>
        {qs ? <Link className="btn" href="/finans/cek-senet/rapor">Temizle</Link> : null}
      </form>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="blue" label="Portföydeki müşteri evrakı" value={tl(r.tot.portfoy)} href={list({ durum: "PORTFOY", tur: f.tur || "musteri" })} />
        <Stat color="purple" label="Bankadaki müşteri evrakı (takas, teminat)" value={tl(r.tot.banka)} />
        <Stat color="red" label="Vadesi geçmiş alınacak evrak" value={tl(r.tot.gecmis)} />
        <Stat color="orange" label="Ödenecek kendi evrakımız" value={tl(r.tot.odenecek)} href={list({ durum: "acik", tur: "kendi" })} />
      </div>
      {r.tot.count === 0 ? <Card><Empty>Bu süzgeçle evrak yok.</Empty></Card> : (
        <>
          <Card title="Durumlara göre">
              <Table head={["Durum", "Alınacak adet", "Alınacak tutar", "Ödenecek adet", "Ödenecek tutar"]}>
                {r.status.map((x) => (
                  <tr key={x.key}>
                    <td><Link href={list({ durum: x.key })}>{x.label}</Link>{x.open ? <> <Badge kind="warn">Açık</Badge></> : null}</td>
                    <td className="r">{x.inCnt || ""}</td><td className="r">{x.inCnt ? tl(x.inSum) : ""}</td><td className="r">{x.outCnt || ""}</td><td className="r">{x.outCnt ? tl(x.outSum) : ""}</td>
                  </tr>
                ))}
              </Table>
              <p className="small muted">Açık durumlarda kalan tutar, kapanmış durumlarda evrak tutarı yazar.</p>
            </Card>
            <Card title="Açık evrakın vade dağılımı">
              <Table head={["Vade", "Alınacak adet", "Alınacak kalan", "Ödenecek adet", "Ödenecek kalan"]}>
                {r.vade.map((x) => (
                  <tr key={x.key}><td>{x.key === "gecmis" && x.inCnt + x.outCnt ? <b className="neg">{x.label}</b> : x.label}</td><td className="r">{x.inCnt || ""}</td><td className="r">{x.inCnt ? tl(x.inSum) : ""}</td><td className="r">{x.outCnt || ""}</td><td className="r">{x.outCnt ? tl(x.outSum) : ""}</td></tr>
                ))}
              </Table>
            </Card>
          <Card title={`Cari bazında açık evrak · ${r.cari.length} cari`}>
            {r.cari.length === 0 ? <Empty>Açık evrak yok.</Empty> : (
              <Table head={["Cari", "Alınacak adet", "Alınacak kalan", "Ödenecek adet", "Ödenecek kalan", "Vadesi geçmiş", "En yakın vade"]}>
                {r.cari.map((x) => (
                  <tr key={x.id}>
                    <td><Link href={list({ durum: "acik", q: x.name })}>{x.name}</Link></td>
                    <td className="r">{x.inCnt || ""}</td><td className="r">{x.inCnt ? tl(x.inSum) : ""}</td><td className="r">{x.outCnt || ""}</td><td className="r">{x.outCnt ? tl(x.outSum) : ""}</td>
                    <td className="r">{x.overdue > 0 ? <span className="neg">{tl(x.overdue)}</span> : ""}</td><td>{x.next ? d(x.next) : "—"}</td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
