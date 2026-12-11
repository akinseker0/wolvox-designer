import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser, can } from "@/lib/auth";
import { PageHead, Card, Empty } from "@/components/ui";
import { visibleTopics, searchGuide, topicForPath, safeReturnPath } from "@/lib/kilavuz";
import { AskBox } from "./ask-box";
import { aiStatus } from "@/lib/ai";

export default async function Kilavuz({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string; sor?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const topics = visibleTopics((p) => can(u, ...p));
  const back = safeReturnPath(sp.sayfa);
  if (back) {
    const t = topicForPath(topics, back.split("?")[0]);
    if (t) redirect(`/ayarlar/kilavuz/${t.slug}?sayfa=${encodeURIComponent(back)}`);
  }
  const q = (sp.q ?? "").trim().slice(0, 100);
  const hits = q ? searchGuide(topics, q) : [];
  const ai = await aiStatus();
  return (
    <>
      <PageHead title="Kılavuz" sub="Yetkili olduğunuz ekranların kullanım kılavuzu">
        {back ? <Link href={back} className="btn sm">Sayfaya dön</Link> : null}
      </PageHead>
      {back ? <p className="muted small">Açık sayfanın kılavuzda ayrı bir bölümü yok; aşağıdan konuyu seçebilir ya da arayabilirsiniz.</p> : null}
      <form method="get" className="row" style={{ gap: 8, marginBottom: 12 }}>
        <input name="q" defaultValue={q} placeholder="Kılavuzda ara..." aria-label="Kılavuzda ara" style={{ flex: 1, maxWidth: 420 }} />
        <button>Ara</button>
        {q ? <Link href="/ayarlar/kilavuz" className="btn sm">Temizle</Link> : null}
      </form>
      {q ? (
        <Card title={`"${q}" için ${hits.length} sonuç`}>
          {hits.length ? (
            <ul className="guide-hits">
              {hits.map((h) => (
                <li key={h.topic.slug + h.section.id}>
                  <Link href={`/ayarlar/kilavuz/${h.topic.slug}#${h.section.id}`}><b>{h.topic.title}</b> › {h.section.title}</Link>
                  <div className="muted small">{h.snippet}</div>
                </li>
              ))}
            </ul>
          ) : <Empty>Sonuç yok. Başka bir kelimeyle deneyin ya da aşağıdaki &quot;Sisteme sor&quot; kutusuna sorun.</Empty>}
        </Card>
      ) : null}
      <div className="cards">
        {topics.map((t) => (
          <Link key={t.slug} href={`/ayarlar/kilavuz/${t.slug}`} className="card"><b>{t.title}</b><span className="muted small">{t.summary}</span></Link>
        ))}
      </div>
      <Card title="Sisteme sor" id="sor">
        <AskBox enabled={ai.enabled} reason={ai.reason} />
      </Card>
    </>
  );
}
