import type { InvoiceView } from "@/lib/invoiceView";

/** Faturanın yazdırılabilir HTML görünümü; PDF ile aynı modelden (lib/invoiceView) ve aynı tasarımla. */
export function InvoicePrint({ v }: { v: InvoiceView }) {
  const acc = v.look.accent;
  const s = v.scale;
  const [lw, lh] = v.logoBox;
  const logo = v.company.logo ? <img src={v.company.logo} alt="" className="qpdf-logo" /> : null;
  const right = v.look.logo === "sag";
  return (
    <div className={`qpdf t-${v.template}`}>
      {v.banner ? <div className="qpdf-test">{v.banner}</div> : null}
      <header className="qpdf-head">
        <div className="qpdf-co">
          {!right ? logo : null}
          <div>
            <b className="qpdf-coname">{v.company.name}</b>
            {v.company.lines.map((l, i) => <div key={i}>{l}</div>)}
            {v.headerNote ? <div className="qpdf-hnote">{v.headerNote}</div> : null}
          </div>
        </div>
        <div className="qpdf-meta">
          {right ? logo : null}
          <h1>{v.title}</h1>
          {v.meta.map(([k, val]) => <div key={k} className={k === "ETTN" ? "small" : undefined}>{k}: <b>{val}</b></div>)}
        </div>
      </header>
      <section className="qpdf-to"><b>Sayın {v.to.name}</b>{v.to.lines.map((l, i) => <div key={i}>{l}</div>)}</section>
      <table className="qpdf-table">
        <thead><tr>{v.cols.map((c) => <th key={c.key} className={c.align === "right" ? "r" : undefined}>{c.h}</th>)}</tr></thead>
        <tbody>{v.rows.map((r, i) => (
          <tr key={i}>{r.cells.map((t, j) => (
            <td key={j} className={v.cols[j].align === "right" ? "r" : undefined}>{t}{v.cols[j].key === "ad" && r.sub ? <div className="qpdf-desc">{r.sub}</div> : null}</td>
          ))}</tr>
        ))}</tbody>
      </table>
      <div className="qpdf-totals">
        {v.totals.map(([k, val, strong]) => <div key={k} className={strong ? "grand" : undefined}><span>{k}</span><b>{val}</b></div>)}
      </div>
      {v.words ? <div className="qpdf-words">{v.words}</div> : null}
      {v.notes ? <section className="qpdf-notes"><div className="qpdf-label">Not</div>{v.notes}</section> : null}
      {v.sections.map((x) => <section key={x.label} className="qpdf-notes"><div className="qpdf-label">{x.label}</div>{x.text}</section>)}
      {v.banks.length ? <section className="qpdf-notes"><div className="qpdf-label">Ödeme</div>{v.banks.join("\n")}</section> : null}
      {v.signatures.length ? <div className="qpdf-sign">{v.signatures.map((x) => <div key={x}><b>{x}</b><span>Ad soyad / imza</span></div>)}</div> : null}
      <p className="qpdf-desc" style={{ marginTop: 18, textAlign: "center", whiteSpace: "pre-line" }}>{v.footer}</p>
      <style>{`
        .qpdf-test { text-align: center; font-weight: 700; color: #c0392b; border: 2px dashed #c0392b; padding: 4px; margin-bottom: 12px; letter-spacing: 1px; }
        body { background: #f2f2f2; }
        .qpdf { max-width: 794px; margin: 16px auto; background: #fff; color: #222; padding: 40px 44px; font-size: ${(13 * s).toFixed(1)}px; line-height: 1.45; box-shadow: 0 1px 4px rgba(0,0,0,.12); }
        .qpdf-head { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid ${acc}; padding-bottom: 14px; }
        .qpdf-co { display: flex; gap: 12px; align-items: flex-start; }
        .qpdf-logo { max-height: ${lh * 1.2}px; max-width: ${lw * 1.45}px; object-fit: contain; }
        .qpdf-meta .qpdf-logo { display: block; margin: 0 0 8px auto; }
        .qpdf-coname { font-size: 1.23em; }
        .qpdf-hnote { color: ${acc}; margin-top: 4px; }
        .qpdf-meta { text-align: right; }
        .qpdf-meta h1 { margin: 0 0 6px; font-size: 1.38em; color: ${acc}; letter-spacing: .5px; }
        .qpdf-to { margin: 18px 0 8px; }
        .qpdf-label { color: #777; font-size: .88em; text-transform: uppercase; letter-spacing: .4px; margin-bottom: 2px; }
        .qpdf-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .qpdf-table th, .qpdf-table td { border-bottom: 1px solid #e3e3e3; padding: 7px 6px; text-align: left; vertical-align: top; }
        .qpdf-table th { background: #f4f8fb; font-size: .92em; }
        .t-cizgili .qpdf-table th { background: ${acc}; color: #fff; }
        .t-cizgili .qpdf-table td, .t-cizgili .qpdf-table th { border: 1px solid #e3e3e3; }
        .t-cizgili .qpdf-table tbody tr:nth-child(even) td { background: #f5f6f8; }
        .t-sade .qpdf-table th { background: none; border-bottom: 1px solid #222; }
        .t-sade .qpdf-table td { border-bottom: none; }
        .t-sade .qpdf-table tbody tr:last-child td { border-bottom: 1px solid #222; }
        .qpdf-table .r { text-align: right; white-space: nowrap; }
        .qpdf-desc { color: #666; font-size: .92em; }
        .qpdf-totals { margin: 12px 0 0 auto; width: 300px; }
        .qpdf-totals > div { display: flex; justify-content: space-between; padding: 3px 0; }
        .qpdf-totals .grand { border-top: 2px solid ${acc}; margin-top: 4px; padding-top: 6px; font-size: 1.15em; }
        .qpdf-words { text-align: right; margin-top: 6px; font-size: .92em; }
        .qpdf-notes { margin-top: 26px; white-space: pre-wrap; border-top: 1px solid #e3e3e3; padding-top: 10px; }
        .qpdf-sign { display: flex; gap: 16px; margin-top: 24px; }
        .qpdf-sign > div { flex: 1; border: 1px solid #999; height: 70px; padding: 6px 8px; display: flex; flex-direction: column; justify-content: space-between; }
        .qpdf-sign span { color: #777; font-size: .85em; }
        @media print { body { background: #fff; } .qpdf { box-shadow: none; margin: 0; max-width: none; padding: 0; } @page { size: A4; margin: 14mm; } }
      `}</style>
    </div>
  );
}
