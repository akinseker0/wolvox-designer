import { dt } from "@/lib/format";
import { Submit } from "@/components/client";
import { deleteCustomerNote, updateCustomerNote } from "@/app/actions/customers";
import { KeepForm } from "@/components/keep-form";

/** Müşteri notu satırı: herkes okur; yalnız sistem yöneticisi düzeltir ve siler (01-musteriler.md satır 41). */
export function CustomerNoteRow({ nt, canManage, small }: { nt: { id: string; text: string; createdAt: Date; author: { name: string } }; canManage: boolean; small?: boolean }) {
  return (
    <div className={`inline note-row${small ? " small" : ""}`}>
      <span style={{ flex: 1 }}>{nt.text} <span className="small muted">· {nt.author.name} · {dt(nt.createdAt)}</span></span>
      {canManage ? (
        <>
          <details className="note-edit">
            <summary className="btn sm">Düzelt</summary>
            <KeepForm action={updateCustomerNote} className="inline">
              <input type="hidden" name="id" value={nt.id} />
              <input name="text" defaultValue={nt.text} required style={{ minWidth: 260 }} />
              <Submit className="sm primary">Kaydet</Submit>
            </KeepForm>
          </details>
          <KeepForm action={deleteCustomerNote}><input type="hidden" name="id" value={nt.id} /><Submit className="sm danger" confirm="Not silinsin mi?">Sil</Submit></KeepForm>
        </>
      ) : null}
    </div>
  );
}
