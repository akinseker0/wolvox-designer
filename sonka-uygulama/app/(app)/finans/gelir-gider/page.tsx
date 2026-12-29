import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, tl } from "@/lib/format";
import { dayStart, finTabs, monthBounds, monthKey, monthLabel, payoutSources, validMonth } from "@/lib/finance";
import { profit } from "@/lib/profit";
import { itemCost, itemIncome } from "@/lib/project";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { TagSelects } from "@/components/fis-form";
import { copyRecurringItems, deleteLedgerItem, saveLedgerItem, toggleLedgerPaid } from "@/app/actions/finance";
import { findDuplicates, ledgerCategories, ledgerEntries } from "@/lib/incomeExpense";
import { NumInput } from "@/components/num-input";

const EXP_SUGGEST = ["İşyeri kirası", "Elektrik", "Su", "Doğalgaz", "İnternet", "Telefon", "Bağ-Kur", "SGK primi", "Muhasebe", "Yakıt", "Araç kirası", "Ek maaş", "Vergi"];
const INC_SUGGEST = ["Kira geliri", "Teşvik", "Faiz geliri", "Diğer gelir"];

type Item = Awaited<ReturnType<typeof db.ledgerItem.findMany>>[number] & { costCenter?: { name: string } | null; ledgerCategory?: { name: string } | null; vehicle?: { plate: string } | null; _count?: { allocations: number } };

export default async function GelirGider({ searchParams }: { searchParams: Promise<{ ay?: string; mm?: string }> }) {
  const u = await requirePerm("finance.incomeExpense");
  const sp = await searchParams;
  const month = validMonth(sp.ay);
  const b = monthBounds(month);
  const now = new Date();
  const ongoing = month === monthKey();
  const [items, prevRecurring, sources, p, projItems, cats, vehicles, entries] = await Promise.all([
    db.ledgerItem.findMany({ where: { period: month, ...(sp.mm ? { costCenterId: sp.mm } : {}) }, include: { costCenter: { select: { name: true } }, ledgerCategory: { select: { name: true } }, vehicle: { select: { plate: true } }, _count: { select: { allocations: true } } }, orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }] }),
    db.ledgerItem.findMany({ where: { period: b.prev, recurring: true }, select: { kind: true, title: true } }),
    payoutSources(),
    profit(b.from, ongoing ? now : b.to),
    // Bu ayın proje kalemleri (tarihine göre); iptal edilen projeler sayılmaz
    db.projectItem.findMany({ where: { date: { gte: b.from, lt: b.to }, project: { status: { not: "IPTAL" } } }, select: { projectId: true, kind: true, quantity: true, unitPrice: true, unitCost: true } }),
    ledgerCategories(undefined, false),
    db.vehicle.findMany({ where: { isActive: true }, select: { id: true, plate: true, name: true }, orderBy: { plate: "asc" } }),
    ledgerEntries(month, month),
  ]);
  const masraf = entries.filter((e) => e.source === "MASRAF");
  const masrafSum = Math.round(masraf.reduce((s, e) => s + e.amount, 0) * 100) / 100;
  const staffSum = Math.round(entries.filter((e) => e.source === "PERSONEL").reduce((s, e) => s + e.amount, 0) * 100) / 100;
  const bankSum = Math.round(entries.filter((e) => e.source === "BANKA").reduce((s, e) => s + (e.kind === "EXPENSE" ? e.amount : -e.amount), 0) * 100) / 100;
  const dups = findDuplicates(entries);
  const have = new Set(items.map((x) => `${x.kind}|${x.title}`));
  const toCopy = prevRecurring.filter((x) => !have.has(`${x.kind}|${x.title}`)).length;
  const exp = items.filter((x) => x.kind === "EXPENSE"), inc = items.filter((x) => x.kind === "INCOME");
  const sum = (a: Item[]) => a.reduce((s, x) => s + n(x.amount), 0);
  const unpaid = (a: Item[]) => a.filter((x) => !x.paid).reduce((s, x) => s + n(x.amount), 0);
  // [MÜŞTERİ 2026-12-25] projeye bağlı servisler (bittiği tarihe göre) proje kârına eklenir; Kâr / Zarar'daki servis kârında yoklar
  const projectProfit = Math.round((projItems.reduce((a, i) => a + itemIncome(i) - itemCost(i), 0) + p.projectWoNet) * 100) / 100;
  const projectCount = new Set([...projItems.map((i) => i.projectId), ...p.projectWoProjects]).size;
  const left = p.net + projectProfit + sum(inc) - sum(exp);
  const today = dayStart(now);

  const ItemForm = ({ kind, item }: { kind: "EXPENSE" | "INCOME"; item?: Item }) => (
    <form action={saveLedgerItem} className="form-grid" style={{ marginTop: 10 }}>
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <input type="hidden" name="kind" value={kind} />
      <label className="f">Kalem<input name="title" list={`sug-${kind}`} required defaultValue={item?.title} placeholder={kind === "EXPENSE" ? "Örn. İşyeri kirası" : "Örn. Kira geliri"} /></label>
      <label className="f">Tutar (₺)<NumInput kind="money" name="amount" min="0.01" required defaultValue={item ? n(item.amount) : undefined} /></label>
      <label className="f">Kategori<select name="categoryId" defaultValue={item?.categoryId ?? ""}><option value="">Kalem adından tahmin et</option>{cats.filter((c) => c.kind === kind && (c.active || c.id === item?.categoryId)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="f">Açıklama<input name="category" defaultValue={item?.category ?? ""} /></label>
      <label className="f">{kind === "EXPENSE" ? "Harcama tarihi" : "Tarih"}<input name="date" type="date" defaultValue={isoDate(item ? item.date : now)} /></label>
      <label className="f">Ay<input name="period" type="month" defaultValue={item?.period ?? month} required /></label>
      <label className="f">{kind === "EXPENSE" ? "Son ödeme tarihi" : "Beklenen tarih"}<input name="dueDate" type="date" defaultValue={isoDate(item?.dueDate)} /></label>
      <label className="f">Not<input name="note" defaultValue={item?.note ?? ""} /></label>
      <TagSelects v={item} />
      {kind === "EXPENSE" && vehicles.length ? <label className="f">Araç<select name="vehicleId" defaultValue={item?.vehicleId ?? ""}><option value="">—</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate}{v.name ? ` · ${v.name}` : ""}</option>)}</select></label> : null}
      {!item ? (
        <>
          <label className="chk"><input type="checkbox" name="paid" /> {kind === "EXPENSE" ? "Ödendi" : "Tahsil edildi"}</label>
          <label className="f">{kind === "EXPENSE" ? "Nereden ödendi?" : "Nereye girdi?"}<select name="source" defaultValue="MARK"><option value="MARK">Kasaya / bankaya işleme, yalnızca işaretle</option>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}</select></label>
        </>
      ) : null}
      <label className="chk wide"><input type="checkbox" name="recurring" defaultChecked={item?.recurring} /> Her ay tekrarlanır (sonraki aya tek tıkla aktarılır)</label>
      {kind === "EXPENSE" ? <label className="chk wide"><input type="checkbox" name="notDuplicate" /> Ayrı bir gider, yine de kaydet <span className="small muted">(aynı tutarda masraf faturası, banka fişi ya da personel maaşı varsa önce uyarılır)</span></label> : null}
      <div className="wide"><Submit className="primary">Kaydet</Submit></div>
    </form>
  );

  const ItemTable = ({ list, kind }: { list: Item[]; kind: "EXPENSE" | "INCOME" }) => list.length === 0 ? <Empty>Bu ay kalem yok.</Empty> : (
    <Table head={["Kalem", kind === "EXPENSE" ? "Son ödeme" : "Beklenen", <span key="t" className="r">Tutar</span>, "Durum", ""]}>
      {list.map((x) => {
        const late = !x.paid && x.dueDate && x.dueDate < today;
        return (
          <tr key={x.id}>
            <td><Link href={`/finans/gelir-gider/${x.id}`}><b>{x.title}</b></Link>{x.recurring ? <span className="small muted"> · her ay</span> : null}<div className="small muted">{[x.ledgerCategory?.name ?? "Kategorisiz", x.date ? d(x.date) : null, x.costCenter?.name, x.vehicle?.plate, x._count?.allocations ? `${x._count.allocations} projeye dağıtıldı` : null, x.category, x.note].filter(Boolean).join(" · ")}</div></td>
            <td className={late ? "neg" : ""}>{x.dueDate ? d(x.dueDate) : "—"}{late ? " · gecikti" : ""}</td>
            <td className="r">{tl(x.amount)}</td>
            <td>
              {x.source?.startsWith("card:") ? (
                <span className="small"><Link href={`/finans/kredi-kartlari/${x.source.slice(5)}`}>Kredi kartından ödendi</Link>{x.settledAt ? <span className="muted"> · {d(x.settledAt)}</span> : null}</span>
              ) : x.paid ? (
                <form action={toggleLedgerPaid} className="inline"><input type="hidden" name="id" value={x.id} /><Submit className="sm" confirm={x.source ? "Ödeme geri alınsın, tutar kasaya dönsün mü?" : "İşaret kaldırılsın mı?"}>{kind === "EXPENSE" ? "Ödendi" : "Tahsil edildi"} ✓</Submit>{x.settledAt ? <span className="small muted">{d(x.settledAt)}{x.source ? "" : " · yalnız işaret"}</span> : null}</form>
              ) : (
                <details><summary className={`small ${late ? "neg" : "warn"}`}>{kind === "EXPENSE" ? "Ödenmedi" : "Bekliyor"}</summary>
                  <form action={toggleLedgerPaid} className="inline" style={{ marginTop: 6 }}>
                    <input type="hidden" name="id" value={x.id} />
                    <select name="source" defaultValue="MARK"><option value="MARK">Kasaya / bankaya işleme, yalnızca işaretle</option>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}</select>
                    <Submit className="sm">{kind === "EXPENSE" ? "Ödendi" : "Tahsil edildi"}</Submit>
                  </form>
                </details>
              )}
            </td>
            <td><div className="actions">
              <details><summary className="small">Düzenle</summary><ItemForm kind={kind} item={x} /></details>
              {x.source?.startsWith("card:") ? null : <form action={deleteLedgerItem}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm={x.source ? "Kalem silinsin mi? Kasa hareketi geri alınır." : "Kalem silinsin mi?"}>Sil</Submit></form>}
            </div></td>
          </tr>
        );
      })}
    </Table>
  );

  return (
    <>
      <PageHead title="Gelir / Gider" sub="İşlerden ve satışlardan net kâra bu ayın proje kârı ve iş dışı gelirler eklenir; kira, elektrik, su, Bağ-Kur, fatura, ek maaş gibi giderler düşülür. Ödenmemiş gider borç, tahsil edilmemiş gelir alacak görünür." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gelir-gider" />
      <datalist id="sug-EXPENSE">{EXP_SUGGEST.map((s) => <option key={s} value={s} />)}</datalist>
      <datalist id="sug-INCOME">{INC_SUGGEST.map((s) => <option key={s} value={s} />)}</datalist>
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Link className="btn sm" href={`/finans/gelir-gider?ay=${b.prev}`}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={`/finans/gelir-gider?ay=${b.next}`}>›</Link>
        <Link className="btn sm" href={`/finans/gelir-gider/rapor?donem=gun&ay=${month}`}>Rapor</Link>
        <Link className="btn sm" href={`/finans/gelir-gider/butce?ay=${month}`}>Bütçe</Link>
        <Link className="btn sm" href="/finans/gelir-gider/kategoriler">Kategoriler</Link>
      </div>
      {toCopy ? (
        <div className="warnbox inline">Önceki ayın {toCopy} tekrarlanan kalemi bu aya aktarılmadı.
          <form action={copyRecurringItems}><input type="hidden" name="month" value={month} /><Submit className="sm primary">Bu aya aktar</Submit></form>
        </div>
      ) : null}
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="blue" label={`Servislerden kâr · ${p.woCount + p.saleCount} servis / satış${ongoing ? " · bugüne kadar" : ""}`} value={tl(p.net)} />
        <Stat color="aqua" label={`+ Projelerden kâr · ${projectCount} proje`} value={tl(projectProfit)} />
        <Stat color="green" label="+ Diğer gelirler" value={tl(sum(inc))} />
        <Stat color="red" label="− Giderler" value={tl(sum(exp))} />
        <Stat color={left < 0 ? "orange" : "purple"} label="= Ay sonu bize kalan" value={tl(left)} />
      </div>
      {dups.length ? <div className="warnbox"><b>Olası çift kayıt ({dups.length}):</b> {dups.slice(0, 5).map((x, i) => <span key={i}>{i ? " · " : " "}<Link href={x.a.href}>{x.a.title}</Link> {tl(x.a.amount)}{x.b ? <> ↔ <Link href={x.b.href}>{x.b.title}</Link></> : null} ({x.reason.toLocaleLowerCase("tr-TR")})</span>)}{dups.length > 5 ? " …" : ""}. Aynı gider ise birini silin; ayrı giderse bu uyarıyı yok sayın.</div> : null}
      <Card title="Giderler / borçlar" right={<span className="small">Toplam {tl(sum(exp))} · ödenmemiş {tl(unpaid(exp))}</span>}>
        <ItemTable list={exp} kind="EXPENSE" />
        <details style={{ marginTop: 10 }}><summary>Gider / borç ekle</summary><ItemForm kind="EXPENSE" /></details>
      </Card>
      {masraf.length ? <p className="small muted">Bu ay {masraf.length} masraf faturası işlendi ({tl(masrafSum)}, KDV dahil); bunlar carinin alacağına yazıldığı için yukarıdaki kalana katılmaz, gelir / gider raporunda giderlere dahildir. <Link href="/fatura/alis?tur=MASRAF">Masraf faturaları</Link></p> : null}
      {staffSum ? <p className="small muted">Bu ay personel kartlarına {tl(staffSum)} maaş, prim, mesai, masraf ve SGK yazıldı; gelir / gider raporunda Personel giderine dahildir. <Link href={`/personel/rapor?ay=${month}`}>Personel raporu</Link></p> : null}
      {bankSum ? <p className="small muted">Bu ay banka / kasa fişiyle {tl(bankSum)} net masraf, komisyon ve faiz girildi (POS komisyonu, kredi faizi dahil); kasadan zaten düştüğü için yukarıya katılmaz, gelir / gider raporunda giderlere dahildir. <Link href={`/finans/banka-masraf`}>Banka masrafları</Link></p> : null}
      <Card title="Diğer gelirler / alacaklar" right={<span className="small">Toplam {tl(sum(inc))} · bekleyen {tl(unpaid(inc))}</span>}>
        <ItemTable list={inc} kind="INCOME" />
        <details style={{ marginTop: 10 }}><summary>Gelir / alacak ekle</summary><ItemForm kind="INCOME" /></details>
      </Card>
    </>
  );
}
