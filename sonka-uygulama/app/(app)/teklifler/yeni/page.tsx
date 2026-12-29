import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { Submit } from "@/components/client";
import { showPhone } from "@/lib/format";
import { saveQuote, deleteQuoteTemplate } from "@/app/actions/quotes";
import { pickItems, quoteDefaults, docFormRefs, quoteInclude, quoteToInit } from "@/lib/quoteData";
import type { QLine } from "@/lib/quoteCalc";
import { QuoteForm, type DocInit } from "../quote-form";
import { projectChoices } from "@/lib/project";
import { KeepForm } from "@/components/keep-form";

export default async function YeniTeklif({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const sp = await searchParams;
  const [def, refs, templates, tpl, src] = await Promise.all([
    quoteDefaults(), docFormRefs(),
    db.quoteTemplate.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    sp.sablon ? db.quoteTemplate.findUnique({ where: { id: sp.sablon } }) : null,
    sp.kopya ? db.quote.findUnique({ where: { id: sp.kopya }, include: quoteInclude }) : null,
  ]);
  const custId = sp.customerId ?? (sp.elle ? undefined : src?.customerId ?? undefined);
  const c = custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null } }) : null;
  const [items, projects] = await Promise.all([pickItems(c?.id), projectChoices(c?.id, sp.proje)]);
  const keep: Record<string, string> = { ...(sp.sablon ? { sablon: sp.sablon } : {}), ...(sp.kopya ? { kopya: sp.kopya } : {}), ...(sp.proje ? { proje: sp.proje } : {}) };
  const path = `/teklifler/yeni${Object.keys(keep).length ? "?" + new URLSearchParams(keep) : ""}`;
  const base: DocInit = { subject: "", validUntil: def.validUntil, incl: true, status: "DRAFT", notes: def.notes, generalDiscount: 0, manual: null, lines: [],
    currency: "TRY", fxRate: null, paymentTerms: def.paymentTerms, deliveryTerms: def.deliveryTerms, warrantyTerms: def.warrantyTerms, showImages: false };
  const init: DocInit = src ? { ...quoteToInit(src, true), validUntil: def.validUntil }
    : tpl ? { ...base, subject: tpl.subject ?? "", currency: tpl.currency, incl: tpl.pricesIncludeVat, notes: tpl.notes ?? def.notes,
      paymentTerms: tpl.paymentTerms ?? def.paymentTerms, deliveryTerms: tpl.deliveryTerms ?? def.deliveryTerms, warrantyTerms: tpl.warrantyTerms ?? def.warrantyTerms,
      fxRate: tpl.currency !== "TRY" ? refs.rates[tpl.currency] ?? null : null,
      lines: ((tpl.lines as QLine[] | null) ?? []).map((l) => ({ ...l, label: l.productId ? "Şablondan" : "Özel satır" })) }
    : base;
  return (
    <>
      <PageHead title={src ? `Teklif #${src.quoteNo} kopyası` : tpl ? `Şablondan teklif: ${tpl.name}` : "Teklif oluştur"} sub="Müşteri seçin, kayıtlı ürün ya da özel satır ekleyin, fiyatı değiştirin; kaydedince logolu PDF hazırlanır.">
        <Link className="btn" href="/teklifler">Tekliflere dön</Link>
      </PageHead>
      {templates.length && !src ? (
        <Card title="Şablondan başla">
          <div className="actions">
            {templates.map((t) => (
              <span key={t.id} className="inline">
                <Link className={`btn sm${tpl?.id === t.id ? " primary" : ""}`} href={`/teklifler/yeni?sablon=${t.id}${c ? `&customerId=${c.id}` : ""}`}>{t.name}</Link>
                <KeepForm action={deleteQuoteTemplate}><input type="hidden" name="id" value={t.id} /><Submit className="sm" confirm={`"${t.name}" şablonu silinsin mi?`}>×</Submit></KeepForm>
              </span>
            ))}
          </div>
        </Card>
      ) : null}
      <QuoteForm
        key={`${tpl?.id ?? ""}${src?.id ?? ""}${c?.id ?? ""}`}
        action={saveQuote} items={items} vatRates={refs.vatRates} rates={refs.rates}
        customer={c ? { id: c.id, name: c.name, info: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ") } : null}
        picker={c ? <Link className="btn sm" href={`${path}${path.includes("?") ? "&" : "?"}elle=1`}>Müşteriyi değiştir</Link> : <CustomerPick path="/teklifler/yeni" q={sp.mq} keep={{ ...keep, elle: "1" }} />}
        init={{ ...init, projectId: sp.proje ?? init.projectId ?? null }} projects={projects}
      />
    </>
  );
}
