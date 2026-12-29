import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, isoDate, n, tl } from "@/lib/format";
import { CARI_KIND } from "@/lib/cari-core";
import { ACTIONS, DOC_TYPE, MOVE_KIND, NEEDS, STATUS, isOwn, remaining, type ChequeStatus, type MoveKind } from "@/lib/cheque";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteChequeAction, editChequeAction, moveChequeAction, undoChequeMove } from "@/app/actions/cheque";
import { Attachments } from "@/components/attachments";
import { CekSenetNav, statusBadge } from "../nav";
import { NumInput } from "@/components/num-input";
import { CekIslemForm, type IslemSecenek } from "./islem-form";
import { KeepForm } from "@/components/keep-form";

const HINT: Partial<Record<MoveKind, string>> = {
  TAHSIL_KASA: "Kalan tutar kasaya giriş olarak yazılır.",
  TAKAS: "Para hareketi yazılmaz; tahsil edilince bankaya giriş yazılır.",
  KREDI: "Banka kullandırdığı krediye karşılık evrakı teminat olarak tutar; para hareketi yazılmaz. Vadesinde banka tahsil eder ya da evrakı iade eder. Kredinin kendisi Muhasebe > Krediler'de izlenir.",
  CIRO: "Evrak satıcıya verilir; satıcının carisine borç yazılır (satıcının alacağı düşer).",
  MUSTERIYE_IADE: "Evrak müşteriye geri verilir; müşterinin carisine borç yazılır. Karşılıksız çekte de bu kullanılır.",
  KISMI: "Kısmi ödeme kasaya / bankaya yazılır; kalan sıfırlanınca evrak kapanır.",
  PROTESTO: "Evrak karşılıksız / protestolu işaretlenir. Masraf yazılırsa evrakı verenin carisine borç olur.", // masrafın cariye yazılışı Wolvox'ta doğrulanmadı
  TAHSIL_BANKA: "Kalan tutar evrakın verildiği bankaya giriş olarak yazılır.",
  BANKADAN_IADE: "Bankadan tahsil edilemeden geri alındı; portföye döner.",
  CIRO_IADE: "Satıcı evrakı geri verdi; satıcının carisine alacak yazılır, evrak portföye döner.",
  ODENDI_BANKA: "Kalan tutar seçilen bankadan çıkış olarak yazılır.",
  ODENDI_KASA: "Kalan tutar seçilen kasadan çıkış olarak yazılır.",
  SATICIDAN_IADE: "Verdiğimiz evrak satıcıdan geri alındı; satıcının carisine alacak yazılır.",
};

/** [WOLVOX] Çek / senet kartı ve hareketleri (CEK_SENET + CEK_SENET_DT; D_CekSenU durum değiştirme). */
export default async function CekSenetKart({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const { id } = await params;
  const c = await db.cheque.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true } }, endorsee: { select: { id: true, name: true } }, bankAccount: { select: { name: true } }, chequeBook: { select: { name: true } }, bordro: { select: { id: true, bordroNo: true } },
      movements: { orderBy: [{ date: "asc" }, { createdAt: "asc" }], include: { customer: { select: { name: true } }, bankAccount: { select: { name: true } }, cashbox: { select: { name: true } }, bordro: { select: { id: true, bordroNo: true } } } },
    },
  });
  if (!c) notFound();
  const manage = can(u, "ceksenet.manage");
  const own = isOwn(c.docType);
  const status = c.status as ChequeStatus;
  // evrakın şimdiki hâlinde yapılabilenler: kısmi ödemesi olan evrak ciro / takas / krediye, teminat evrakı ciroya gitmez (lib/cheque.ts moveCheque)
  const acts = (ACTIONS[status] ?? []).filter((k) => !(n(c.paidAmount) > 0 && (k === "CIRO" || k === "TAKAS" || k === "KREDI")) && !(c.isCollateral && k === "CIRO"));
  const [cari, cash, boxes, banks, suppliers] = await Promise.all([
    db.accountMovement.findMany({ where: { refType: "Cheque", refId: id }, orderBy: { date: "asc" }, include: { customer: { select: { id: true, name: true } } } }),
    db.cashMovement.findMany({ where: { refType: "Cheque", refId: id }, orderBy: { createdAt: "asc" }, include: { cashbox: { select: { name: true } }, bankAccount: { select: { name: true } } } }),
    manage ? db.cashbox.findMany({ where: { type: "CENTER" }, select: { id: true, name: true } }) : [],
    manage ? db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } }) : [],
    manage && acts.includes("CIRO") ? db.customer.findMany({ where: { deletedAt: null, isSupplier: true, id: { not: c.customerId } }, orderBy: { name: "asc" }, take: 500, select: { id: true, name: true } }) : [],
  ]);
  const rest = remaining(c);
  const editable = (status === "PORTFOY" || status === "ODENMEDI") && c.movements.length === 1;
  const today = isoDate(new Date());
  const choices: IslemSecenek[] = acts.map((k) => ({ kind: k, label: MOVE_KIND[k], hint: HINT[k], need: NEEDS[k], danger: k === "PROTESTO" || k === "MUSTERIYE_IADE" }));
  return (
    <>
      <PageHead
        title={<>{DOC_TYPE[c.docType as keyof typeof DOC_TYPE]} {c.serialNo} <Badge kind={statusBadge(status)}>{STATUS[status] ?? status}</Badge>{c.protested ? <> <Badge kind="bad">Protestolu</Badge></> : null}{c.isCollateral ? <> <Badge kind="info">Teminat evrakı</Badge></> : null}{c.isOpening ? <> <Badge kind="info">Açılış</Badge></> : null}</>}
        sub={<>{c.customer.name} · vade {d(c.dueDate)} · {tl(c.amount)}{n(c.paidAmount) ? ` · kalan ${tl(rest)}` : ""}</>}
      />
      <CekSenetNav u={u} active="/finans/cek-senet" />
      <div className="grid g2">
        <Card title="Evrak">
          <div className="kv">
            <span>Portföy no</span><b>{c.portfolioNo}</b>
            <span>{own ? "Verilen satıcı" : "Alınan cari"}</span><b><Link href={`/musteriler/${c.customer.id}/cari`}>{c.customer.name}</Link></b>
            {c.endorsee ? <><span>Ciro edilen</span><b><Link href={`/musteriler/${c.endorsee.id}/cari`}>{c.endorsee.name}</Link></b></> : null}
            <span>Evrak no</span><b>{c.serialNo}</b>
            <span>Tarih / vade</span><span>{d(c.issueDate)} / <b>{d(c.dueDate)}</b></span>
            <span>Tutar</span><b>{tl(c.amount)}</b>
            <span>Ödenen / kalan</span><span>{tl(c.paidAmount)} / <b>{tl(rest)}</b></span>
            {own ? <><span>Banka hesabımız</span><span>{c.bankAccount?.name ?? "—"}{c.chequeBook && FEATURES.cekDefteri ? ` · defter ${c.chequeBook.name}` : ""}</span></> : (
              <>
                <span>Çekin bankası</span><span>{[c.drawerBank, c.drawerBranch, c.drawerAccount].filter(Boolean).join(" · ") || "—"}</span>
                <span>Verildiği banka</span><span>{c.bankAccount?.name ?? "—"}</span>
              </>
            )}
            <span>Asıl borçlu</span><span>{c.debtorName ?? "—"}</span>
            <span>Keşide yeri</span><span>{c.placeOfIssue ?? "—"}</span>
            <span>Kefil</span><span>{c.guarantor ?? "—"}</span>
            {c.protested ? <><span>Protesto masrafı</span><span>{c.protestCost ? tl(c.protestCost) : "—"}</span></> : null}
            <span>Açıklama</span><span>{c.note ?? "—"}</span>
            {c.isCollateral ? <><span>Teminat</span><span>Teminat evrakı: cari bakiyesine yazılmaz, tahsil / ödeme edildikçe borçtan düşer.</span></> : null}
            {c.isOpening ? <><span>Açılış</span><span>Önceki programdan devreden evrak: girişi cariye yazılmadı (tutarı açılış bakiyesinde); ciro, iade ve protesto cariye yazılır.</span></> : null}
            <span>Bordro</span><span>{c.bordro ? <Link href={`/finans/cek-senet/bordro/${c.bordro.id}`}>{c.bordro.bordroNo}</Link> : "—"}</span>
          </div>
        </Card>
        <Card title="Cari etkisi">
          {cari.length === 0 ? <p className="small muted">Cariye yazılmış satır yok.</p> : (
            <Table head={["Tarih", "Cari", "Tür", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>]}>
              {cari.map((m) => (
                <tr key={m.id}>
                  <td>{d(m.date)}</td>
                  <td><Link href={`/musteriler/${m.customer.id}/cari`}>{m.customer.name}</Link></td>
                  <td>{CARI_KIND[m.kind] ?? m.kind}</td>
                  <td className="r">{n(m.debit) ? tl(m.debit) : ""}</td>
                  <td className="r">{n(m.credit) ? tl(m.credit) : ""}</td>
                </tr>
              ))}
            </Table>
          )}
          {cash.length ? (
            <>
              <h4 style={{ margin: "12px 0 6px" }}>Kasa / banka hareketleri</h4>
              <Table head={["Kayıt", "Kasa / banka", "Tür", <span key="t" className="r">Tutar</span>]}>
                {cash.map((m) => (
                  <tr key={m.id}>
                    <td>{dt(m.createdAt)}</td>
                    <td>{m.cashbox?.name ?? m.bankAccount?.name ?? "—"}</td>
                    <td>{m.kind === "IADE" ? "Geri alındı" : m.kind === "CEK_TAHSIL" ? "Tahsil" : m.kind === "CEK_ODEME" ? "Ödeme" : m.kind}</td>
                    <td className={`r ${n(m.amount) < 0 ? "neg" : "pos"}`}>{n(m.amount) > 0 ? "+" : ""}{tl(m.amount)}</td>
                  </tr>
                ))}
              </Table>
            </>
          ) : null}
        </Card>
      </div>
      <Card title="Hareketler">
        <Table head={["Tarih", "İşlem", "Durum", "Cari / kasa / banka", <span key="t" className="r">Tutar</span>, "Bordro", "Açıklama"]}>
          {c.movements.map((m) => (
            <tr key={m.id}>
              <td>{d(m.date)}</td>
              <td>{MOVE_KIND[m.kind as MoveKind] ?? m.kind}</td>
              <td className="small">{m.fromStatus ? `${STATUS[m.fromStatus as ChequeStatus] ?? m.fromStatus} → ` : ""}{STATUS[m.toStatus as ChequeStatus] ?? m.toStatus}</td>
              <td className="small">{[m.customer?.name, m.cashbox?.name, m.bankAccount?.name].filter(Boolean).join(" · ") || "—"}</td>
              <td className="r">{m.amount == null ? "—" : tl(m.amount)}</td>
              <td>{m.bordro ? <Link href={`/finans/cek-senet/bordro/${m.bordro.id}`}>{m.bordro.bordroNo}</Link> : "—"}</td>
              <td className="small">{m.note ?? ""}</td>
            </tr>
          ))}
        </Table>
        {manage ? (
          <div className="actions">
            {c.movements.length > 1 ? (
              <KeepForm action={undoChequeMove}><input type="hidden" name="id" value={c.id} /><Submit confirm="Son yapılan işlem silinsin mi? Kasa / banka hareketi varsa ters kayıtla geri alınır.">Son işlemi geri al</Submit></KeepForm>
            ) : (
              <KeepForm action={deleteChequeAction}><input type="hidden" name="id" value={c.id} /><Submit className="danger" confirm="Evrak silinsin mi? Carideki giriş satırı da silinir.">Evrakı sil</Submit></KeepForm>
            )}
          </div>
        ) : null}
      </Card>
      {manage && choices.length ? (
        <Card title="İşlem yap">
          {/* [2026-12-29 ekran incelemesi 34] işlem başına ayrı form yerine tek form; başarılı kayıttan sonra (durum değişince) yeniden kurulur */}
          <CekIslemForm key={`${status}-${c.movements.length}`} chequeId={c.id} acts={choices} boxes={boxes} banks={banks} suppliers={suppliers} rest={rest} defaultBankId={own ? c.bankAccountId ?? "" : ""} today={today} />
        </Card>
      ) : null}
      {manage && editable ? (
        <Card title="Evrak bilgilerini düzelt">
          <KeepForm action={editChequeAction} className="form-grid">
            <input type="hidden" name="id" value={c.id} />
            <label className="f">Evrak no<input name="serialNo" defaultValue={c.serialNo} /></label>
            <label className="f">Tarih<input type="date" name="issueDate" defaultValue={isoDate(c.issueDate)} /></label>
            <label className="f">Vade<input type="date" name="dueDate" defaultValue={isoDate(c.dueDate)} required /></label>
            <label className="f">Tutar<NumInput kind="money" name="amount" defaultValue={n(c.amount).toFixed(2).replace(".", ",")} required /></label>
            {!own ? (
              <>
                <label className="f">Çekin bankası<input name="drawerBank" defaultValue={c.drawerBank ?? ""} /></label>
                <label className="f">Şube<input name="drawerBranch" defaultValue={c.drawerBranch ?? ""} /></label>
                <label className="f">Hesap no<input name="drawerAccount" defaultValue={c.drawerAccount ?? ""} /></label>
              </>
            ) : null}
            <label className="f">Asıl borçlu<input name="debtorName" defaultValue={c.debtorName ?? ""} /></label>
            <label className="f">Keşide yeri<input name="placeOfIssue" defaultValue={c.placeOfIssue ?? ""} /></label>
            <label className="f">Kefil<input name="guarantor" defaultValue={c.guarantor ?? ""} /></label>
            <label className="f">Özel kod<input name="specialCode" defaultValue={c.specialCode ?? ""} /></label>
            <label className="f wide">Açıklama<input name="note" defaultValue={c.note ?? ""} maxLength={200} /></label>
            <label className="f wide"><span><input type="checkbox" name="collateral" defaultChecked={c.isCollateral} /> Teminat evrakı (cari bakiyesine yazılmaz)</span></label>
            <label className="f wide"><span><input type="checkbox" name="opening" defaultChecked={c.isOpening} /> Açılış evrakı (önceki programdan devreden; cariye tekrar yazılmaz)</span></label>
            <div className="f wide"><Submit>Kaydet</Submit></div>
          </KeepForm>
          <p className="small muted">Wolvox'taki gibi yalnız işlem görmemiş, {own ? "ödenmemiş" : "portföydeki"} evrak düzeltilir.</p>
        </Card>
      ) : null}
      <Attachments type="Cheque" id={c.id} user={u} title="Evrak görselleri (ön / arka yüz)" />
    </>
  );
}
