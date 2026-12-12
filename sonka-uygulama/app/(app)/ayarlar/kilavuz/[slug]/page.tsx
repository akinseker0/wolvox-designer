import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, can } from "@/lib/auth";
import { PageHead, Card } from "@/components/ui";
import { visibleTopics, safeReturnPath, type GuideSection } from "@/lib/kilavuz";

type Block = { kind: "p" | "ul" | "ol"; items: string[] };

function Body({ s }: { s: GuideSection }) {
  const blocks: Block[] = [];
  for (const line of s.text) {
    const m = line.match(/^- (.*)$/) ?? line.match(/^\d+\. (.*)$/);
    const kind: Block["kind"] = !m ? "p" : line.startsWith("- ") ? "ul" : "ol";
    const last = blocks[blocks.length - 1];
    if (kind !== "p" && last?.kind === kind) last.items.push(m![1]);
    else blocks.push({ kind, items: [m ? m[1] : line] });
  }
  return <>{blocks.map((b, k) => b.kind === "p" ? <p key={k}>{b.items[0]}</p> : b.kind === "ul"
    ? <ul key={k}>{b.items.map((i, j) => <li key={j}>{i}</li>)}</ul>
    : <ol key={k}>{b.items.map((i, j) => <li key={j}>{i}</li>)}</ol>)}</>;
}

export default async function KilavuzKonu({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ sayfa?: string }> }) {
  const u = await requireUser();
  const { slug } = await params;
  const back = safeReturnPath((await searchParams).sayfa);
  const topics = visibleTopics((p) => can(u, ...p));
  const i = topics.findIndex((t) => t.slug === slug);
  if (i < 0) notFound();
  const t = topics[i], prev = topics[i - 1], next = topics[i + 1];
  return (
    <>
      <PageHead title={t.title} sub={t.summary}>
        {back ? <Link href={back} className="btn sm">Sayfaya dön</Link> : null}
        <Link href="/ayarlar/kilavuz" className="btn sm">Tüm konular</Link>
      </PageHead>
      <div className="guide-layout">
        <div className="guide-main">
          {t.sections.map((s) => (
            <Card key={s.id} id={s.id} title={s.title}><div className="guide-text"><Body s={s} /></div></Card>
          ))}
          <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
            {prev ? <Link href={`/ayarlar/kilavuz/${prev.slug}`}>‹ {prev.title}</Link> : <span />}
            {next ? <Link href={`/ayarlar/kilavuz/${next.slug}`}>{next.title} ›</Link> : <span />}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>Aradığınızı bulamadınız mı? <Link href="/ayarlar/kilavuz?sor=1#sor">Sisteme sorun</Link>.</p>
        </div>
        <aside className="guide-toc">
          <b>Bu bölümde</b>
          <ul>{t.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ul>
        </aside>
      </div>
    </>
  );
}
