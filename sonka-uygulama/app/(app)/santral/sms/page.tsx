import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { customerWhere } from "@/lib/customerQuery";
import { loadGroupOptions } from "@/lib/customerGroups";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { showPhone } from "@/lib/format";
import { BASIC_VARS, smsProvider } from "@/lib/pbx";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { SmsText } from "@/components/sms-text";
import { sendSms } from "@/app/actions/pbx";
import { FEATURES } from "@/lib/features";
import { SmsNav, SmsOff } from "../nav";

type SP = { mod?: string; mq?: string; customerId?: string; sablon?: string; grup?: string; il?: string; ilce?: string; liste?: string; mgrup?: string; ok1?: string; ok2?: string; ok3?: string };

export default async function SmsGonder({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("sms.send");
  const sp = await searchParams;
  const provider = await smsProvider();
  const mode = sp.mod === "BULK" || sp.mod === "ALL" ? sp.mod : "MANUAL";
  const [templates, partners, picked] = await Promise.all([
    db.smsTemplate.findMany({ orderBy: { title: "asc" } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    sp.customerId ? db.customer.findUnique({ where: { id: sp.customerId }, select: { id: true, name: true, phone: true } }) : null,
  ]);
  const tpl = templates.find((t) => t.id === sp.sablon);
  // Toplu: yalnız geçerli cep (5 ile başlayan 10 hane), numara başına bir kez
  const where: Prisma.CustomerWhereInput = {
    deletedAt: null, phone: { startsWith: "5" },
    // Partner modülü kapalıyken müşteri grubu süzgeci yok
    ...(mode === "BULK" ? { ...(FEATURES.partner ? { partnerId: sp.grup && sp.grup !== "COMPANY" ? sp.grup : null } : {}), ...(sp.il || sp.ilce ? { addresses: { some: { deletedAt: null, ...(sp.il ? { city: sp.il } : {}), ...(sp.ilce ? { district: sp.ilce } : {}) } } } : {}) } : {}),
    // [WOLVOX] müşteri grubu ve özel kodla toplu SMS
    ...(mode === "BULK" ? { AND: [customerWhere({ mgrup: sp.mgrup, ok1: sp.ok1, ok2: sp.ok2, ok3: sp.ok3 })] } : {}),
  };
  const groupOpts = mode === "BULK" ? await loadGroupOptions(db) : [];
  const listed = mode !== "MANUAL" && (sp.liste || mode === "ALL") ? await db.customer.findMany({ where, distinct: ["phone"], select: { name: true, phone: true }, orderBy: { name: "asc" } }) : null;
  const cities = mode === "BULK" ? await db.customerAddress.findMany({ where: { deletedAt: null }, distinct: ["city", "district"], select: { city: true, district: true }, orderBy: [{ city: "asc" }, { district: "asc" }] }) : [];
  const tabs: [string, string][] = [["MANUAL", "Tek kişiye"], ["BULK", "Toplu (seçerek)"], ["ALL", "Tüm müşterilere"]];
  return (
    <>
      <PageHead title="SMS gönder" sub={provider ? `Gönderen: ${provider.label} (firmanın gönderici başlığıyla)` : undefined} />
      <SmsNav active="/santral/sms" />
      {!provider ? <SmsOff admin={can(u, "settings.integrations")} />  : null}
      {provider ? (
        <>
          <div className="tabs">{tabs.map(([k, l]) => <Link key={k} href={`?mod=${k}`} className={mode === k ? "on" : ""}>{l}</Link>)}</div>
          {mode === "MANUAL" ? (
            <Card title="Müşteri (isteğe bağlı)">
              {picked ? <p>{picked.name} · {showPhone(picked.phone)} <Link className="small" href="?mod=MANUAL">Değiştir</Link></p> : <CustomerPick path="/santral/sms" q={sp.mq} keep={{ mod: "MANUAL", sablon: sp.sablon }} />}
            </Card>
          ) : null}
          {mode === "BULK" ? (
            <Card title="Alıcılar">
              <form className="form-grid">
                <input type="hidden" name="mod" value="BULK" /><input type="hidden" name="liste" value="1" />
                {FEATURES.partner ? <F label="Müşteri grubu"><select name="grup" defaultValue={sp.grup ?? "COMPANY"}><option value="COMPANY">Kendi müşterilerimiz</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></F> : null}
                {groupOpts.length ? <F label="Müşteri grubu"><select name="mgrup" defaultValue={sp.mgrup ?? ""}><option value="">Tümü</option><option value="-">Grupsuz</option>{groupOpts.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></F> : null}
                <F label="Özel kod 1"><input name="ok1" defaultValue={sp.ok1 ?? ""} maxLength={20} /></F>
                <F label="İl"><select name="il" defaultValue={sp.il ?? ""}><option value="">Tümü</option>{[...new Set(cities.map((c) => c.city))].map((c) => <option key={c} value={c}>{c}</option>)}</select></F>
                <F label="İlçe"><select name="ilce" defaultValue={sp.ilce ?? ""}><option value="">Tümü</option>{cities.filter((c) => !sp.il || c.city === sp.il).map((c) => <option key={c.city + c.district} value={c.district}>{c.district}</option>)}</select></F>
                <div className="wide"><button className="btn">Alıcıları listele</button></div>
              </form>
            </Card>
          ) : null}
          {listed ? <p className="small"><b>{listed.length} alıcı</b>{listed.length ? `: ${listed.slice(0, 5).map((x) => x.name).join(", ")}${listed.length > 5 ? "…" : ""}` : ""}</p> : null}
          <Card title="Mesaj">
            <form className="inline" style={{ marginBottom: 8 }}>
              <input type="hidden" name="mod" value={mode} />{sp.customerId ? <input type="hidden" name="customerId" value={sp.customerId} /> : null}
              {mode === "BULK" ? <><input type="hidden" name="liste" value={sp.liste ?? ""} /><input type="hidden" name="grup" value={sp.grup ?? ""} /><input type="hidden" name="il" value={sp.il ?? ""} /><input type="hidden" name="ilce" value={sp.ilce ?? ""} /><input type="hidden" name="mgrup" value={sp.mgrup ?? ""} /><input type="hidden" name="ok1" value={sp.ok1 ?? ""} /><input type="hidden" name="ok2" value={sp.ok2 ?? ""} /><input type="hidden" name="ok3" value={sp.ok3 ?? ""} /></> : null}
              <select name="sablon" defaultValue={sp.sablon ?? ""}><option value="">Boş mesaj (kendim yazacağım)</option>{templates.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select>
              <button className="btn sm">Hazır metni getir</button>
            </form>
            <form action={sendSms} className="form-grid">
              <input type="hidden" name="mode" value={mode} />
              {mode !== "MANUAL" ? <><input type="hidden" name="grup" value={sp.grup ?? ""} /><input type="hidden" name="il" value={sp.il ?? ""} /><input type="hidden" name="ilce" value={sp.ilce ?? ""} /><input type="hidden" name="mgrup" value={sp.mgrup ?? ""} /><input type="hidden" name="ok1" value={sp.ok1 ?? ""} /><input type="hidden" name="ok2" value={sp.ok2 ?? ""} /><input type="hidden" name="ok3" value={sp.ok3 ?? ""} /><input type="hidden" name="count" value={listed?.length ?? 0} /></> : null}
              {mode === "MANUAL" ? <><input type="hidden" name="customerId" value={picked?.id ?? ""} /><F label={picked ? "Farklı numara (boşsa müşterinin cebi)" : "Cep telefonu"}><input name="phone" placeholder="05xxxxxxxxx" /></F></> : null}
              <F label="Mesaj" wide><SmsText name="message" key={tpl?.id ?? "bos"} defaultValue={tpl?.body ?? ""} vars={BASIC_VARS} required /></F>
              {mode !== "MANUAL" ? <><p className="wide small muted">Ticari ileti içeren toplu mesajlar için alıcıların İYS onayı gerekir.</p><label className="wide inline"><input type="checkbox" name="confirm" /> {listed?.length ?? 0} kişiye gönderileceğini onaylıyorum</label></> : null}
              <div className="wide"><Submit className="primary">{mode === "MANUAL" ? "SMS gönder" : `${listed?.length ?? 0} kişiye gönder`}</Submit></div>
            </form>
          </Card>
        </>
      ) : null}
    </>
  );
}
