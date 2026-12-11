import { can, requirePerm } from "@/lib/auth";
import { backupDir, serverBackups } from "@/lib/backup";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { deletePasswordInfo } from "@/lib/deletePassword";
import { RestoreBox } from "./restore-box";
import { Submit } from "@/components/client";

const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default async function Yedekleme() {
  const u = await requirePerm("backup.create", "backup.restore");
  const [list, delPw, ops] = await Promise.all([
    serverBackups(), deletePasswordInfo(),
    db.auditLog.findMany({ where: { entityType: { in: ["Backup", "BulkDelete"] } }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, createdAt: true, entityLabel: true, isSystem: true, user: { select: { name: true } } } }),
  ]);
  const last = list[0];
  const stale = !last || Date.now() - +last.at > 36 * 3600_000;
  return (
    <>
      <PageHead title="Yedekleme" sub="Yedek alma ve geri yükleme ayrı yetkilerdir." />
      {can(u, "backup.create") ? (
        <Card title="Yedek al">
          <p className="small muted">Tüm veri (fotoğraf ve logo hariç) tek dosya olarak indirilir. Dosya yazdığınız yedek şifresiyle şifrelenir; şifreyi unutursanız yedek açılamaz.</p>
          <form action="/api/yedek" method="post" className="form-grid">
            <label className="f">Yedek şifresi (en az 8)<input type="password" name="password" minLength={8} required autoComplete="new-password" /></label>
            <label className="f">Yedek şifresi (tekrar)<input type="password" name="passwordConfirm" minLength={8} required autoComplete="new-password" /></label>
            <div className="wide"><Submit className="primary">Yedeği indir</Submit></div>
          </form>
        </Card>
      ) : null}
      <Card title="Sunucudaki yedekler">
        {stale ? <div className="warnbox">{last ? "Son gece yedeği 36 saatten eski." : "Sunucuda gece yedeği bulunamadı."} cPanel → Cron Jobs'a README'deki yedek satırını ekleyin.</div> : null}
        {list.length ? (
          <Table head={["Dosya", "Tarih", <span key="b" className="r">Boyut</span>]}>
            {list.map((f) => <tr key={f.name}><td>{f.name}</td><td>{f.at.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td><td className="r">{size(f.size)}</td></tr>)}
          </Table>
        ) : null}
        <p className="small muted">Klasör: {backupDir()} · varsayılan olarak 14 günden eski yedekler silinir. "silme-oncesi" ve "geri-yukleme-oncesi" dosyaları uygulamanın kendi aldığı yedeklerdir ve veri silme şifresiyle açılır. Yedekleri ara sıra kendi bilgisayarınıza da indirin.</p>
      </Card>
      <Card title="Son yedek işlemleri">
        {ops.length ? (
          <Table head={["Tarih", "Kim", "İşlem"]}>
            {ops.map((o) => <tr key={o.id}><td>{o.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td><td>{o.user?.name ?? (o.isSystem ? "Sistem" : "—")}</td><td className="small">{o.entityLabel}</td></tr>)}
          </Table>
        ) : <p className="small muted">Henüz yedek işlemi yok.</p>}
      </Card>
      {can(u, "backup.restore") ? (
        <Card title="Yedekten geri yükle">
          <RestoreBox hasDeletePassword={!!delPw} />
        </Card>
      ) : null}
    </>
  );
}
