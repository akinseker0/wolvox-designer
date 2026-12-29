import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookNo } from "@/lib/cheque";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveChequeBook } from "@/app/actions/cheque";
import { CekSenetNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Kendi çek defterlerimiz (BANKA_CEKSENET: TANIMI, BASLANGIC_NO, BITIS_NO, HAZIR_NO, BASINA_EKLE, BASAMAK_SAYISI, BAGLI_HESAPNO). */
export default async function Defterler() {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const [books, banks] = await Promise.all([
    db.chequeBook.findMany({ orderBy: [{ active: "desc" }, { createdAt: "asc" }], include: { bankAccount: { select: { name: true } }, _count: { select: { cheques: true } } } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  const manage = can(u, "ceksenet.manage");
  return (
    <>
      <PageHead title="Çek defterleri" sub="Kendi çekimizi keserken sıradaki yaprak numarası defterden gelir." />
      <CekSenetNav u={u} active="/finans/cek-senet/defterler" />
      <Card title="Defterler">
        {books.length === 0 ? <Empty>Tanımlı çek defteri yok.</Empty> : (
          <Table head={["Defter", "Banka hesabı", "Aralık", "Sıradaki", "Kesilen", "Durum", ""]}>
            {books.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.bankAccount.name}</td>
                <td>{b.prefix}{b.startNo} – {b.prefix}{b.endNo}</td>
                <td>{bookNo(b) ?? <Badge kind="bad">Bitti</Badge>}</td>
                <td>{b._count.cheques}</td>
                <td>{b.active ? <Badge kind="ok">Kullanımda</Badge> : <Badge>Kapalı</Badge>}</td>
                <td>{manage ? (
                  <details><summary className="btn sm">Düzelt</summary>
                    <KeepForm action={saveChequeBook} className="form-grid" style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={b.id} />
                      <label className="f">Ad<input name="name" defaultValue={b.name} required /></label>
                      <label className="f">Banka<select name="bankAccountId" defaultValue={b.bankAccountId}>{banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                      <label className="f">Başına ekle<input name="prefix" defaultValue={b.prefix} /></label>
                      <label className="f">Basamak<input name="digits" type="number" min={1} max={12} defaultValue={b.digits} /></label>
                      <label className="f">Başlangıç no<input name="startNo" type="number" min={0} defaultValue={b.startNo} required /></label>
                      <label className="f">Bitiş no<input name="endNo" type="number" min={0} defaultValue={b.endNo} required /></label>
                      <label className="f">Sıradaki no<input name="nextNo" type="number" min={0} defaultValue={b.nextNo} required /></label>
                      <label className="chk"><input type="checkbox" name="active" defaultChecked={b.active} /> Kullanımda</label>
                      <div className="f wide"><Submit>Kaydet</Submit></div>
                    </KeepForm>
                  </details>
                ) : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {manage ? (
        <Card title="Yeni çek defteri">
          {banks.length === 0 ? <Empty>Önce Muhasebe &gt; Bankalar'dan banka hesabı ekleyin.</Empty> : (
            <KeepForm action={saveChequeBook} className="form-grid">
              <label className="f">Ad<input name="name" placeholder="ör. 2027 vadesiz defter" required /></label>
              <label className="f">Banka hesabı<select name="bankAccountId" required>{banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
              <label className="f">Başına ekle<input name="prefix" placeholder="ör. A" /></label>
              <label className="f">Basamak<input name="digits" type="number" min={1} max={12} defaultValue={7} /></label>
              <label className="f">Başlangıç no<input name="startNo" type="number" min={0} required /></label>
              <label className="f">Bitiş no<input name="endNo" type="number" min={0} required /></label>
              <label className="f">Sıradaki no<input name="nextNo" type="number" min={0} placeholder="başlangıç" /></label>
              <div className="f wide"><Submit>Defteri ekle</Submit></div>
            </KeepForm>
          )}
        </Card>
      ) : null}
    </>
  );
}
