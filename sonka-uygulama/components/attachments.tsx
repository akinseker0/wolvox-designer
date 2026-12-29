import { db } from "@/lib/db";
import { can, type CurrentUser } from "@/lib/auth";
import { d } from "@/lib/format";
import { ATTACH, fileSize, isImage } from "@/lib/attachments";
import { Card, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { addAttachment, deleteAttachment } from "@/app/actions/attachments";
import { KeepForm } from "@/components/keep-form";

/** Bir kaydın dosya ekleri: liste (görseller küçük resim) + yükleme formu. */
export async function Attachments({ type, id, user, title = "Dosyalar ve görseller", kinds }: { type: string; id: string; user: CurrentUser; title?: string; kinds?: [string, string][] }) {
  const cfg = ATTACH[type];
  if (!cfg || !can(user, ...cfg.view)) return null;
  const items = await db.attachment.findMany({ where: { entityType: type, entityId: id }, orderBy: { createdAt: "desc" } });
  const edit = can(user, ...cfg.edit);
  const kl = kinds ?? cfg.kinds ?? [];
  const kindLabel = Object.fromEntries(kl);
  return (
    <Card title={`${title} (${items.length})`}>
      {items.length === 0 ? <Empty>Henüz dosya eklenmedi.</Empty> : (
        <div className="att-list">
          {items.map((a) => (
            <div key={a.id} className="att">
              <a href={a.url} target="_blank" rel="noreferrer">
                {isImage(a.mime) ? <img src={a.url} alt={a.name} /> : <span className="att-ico">{a.url.split(".").pop()?.toUpperCase()}</span>}
              </a>
              <div className="att-meta">
                <a href={a.url} target="_blank" rel="noreferrer"><b>{a.name}</b></a>
                <div className="small muted">{a.kind ? `${kindLabel[a.kind] ?? a.kind} · ` : ""}{fileSize(a.size)} · {d(a.createdAt)}</div>
                {a.note ? <div className="small">{a.note}</div> : null}
              </div>
              {edit ? <KeepForm action={deleteAttachment}><input type="hidden" name="id" value={a.id} /><Submit className="sm danger" confirm="Dosya silinsin mi?">Sil</Submit></KeepForm> : null}
            </div>
          ))}
        </div>
      )}
      {edit ? (
        <KeepForm action={addAttachment} className="inline" style={{ marginTop: 10, flexWrap: "wrap" }}>
          <input type="hidden" name="entityType" value={type} />
          <input type="hidden" name="entityId" value={id} />
          <input type="file" name="file" multiple required accept="image/*,application/pdf,.docx,.xlsx" />
          {kl.length ? <select name="kind" defaultValue={kl[0][0]}>{kl.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> : null}
          <input name="name" placeholder="Ad (isteğe bağlı)" />
          <input name="note" placeholder="Not" />
          <Submit className="sm primary">Yükle</Submit>
          <span className="small muted">Görsel, PDF, Word ya da Excel · en çok 8 MB</span>
        </KeepForm>
      ) : null}
    </Card>
  );
}
