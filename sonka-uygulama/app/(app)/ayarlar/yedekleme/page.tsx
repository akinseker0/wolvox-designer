import { can, requirePerm } from "@/lib/auth";
import { backupDir, serverBackups } from "@/lib/backup";
import { PageHead, Card, Table, Stub } from "@/components/ui";
import { Submit } from "@/components/client";

const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default async function Yedekleme({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const u = await requirePerm("backup.create", "backup.restore");
  const sp = await searchParams;
  const list = await serverBackups();
  const last = list[0];
  const stale = !last || Date.now() - +last.at > 36 * 3600_000;
  return (
    <>
      <PageHead title="Yedekleme" sub="Yedek alma ve geri yükleme ayrı yetkilerdir." />
      {sp.hata ? <div className="flash err">{sp.hata}</div> : null}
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
      <Card title="Sunucudaki gece yedekleri">
        {stale ? <div className="warnbox">{last ? "Son gece yedeği 36 saatten eski." : "Sunucuda gece yedeği bulunamadı."} cPanel → Cron Jobs'a README'deki yedek satırını ekleyin.</div> : null}
        {list.length ? (
          <Table head={["Dosya", "Tarih", <span key="b" className="r">Boyut</span>]}>
            {list.map((f) => <tr key={f.name}><td>{f.name}</td><td>{f.at.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td><td className="r">{size(f.size)}</td></tr>)}
          </Table>
        ) : null}
        <p className="small muted">Klasör: {backupDir()} · varsayılan olarak 14 günden eski yedekler silinir. Yedekleri ara sıra kendi bilgisayarınıza da indirin.</p>
      </Card>
      <Card title="Yedekten geri yükle">
        <Stub>Geri yükleme tüm veriyi sildiği için uygulamaya düğme olarak konmadı. Sunucuda yapılır: indirilen dosya scripts/yedek-ac.mjs ile açılır, pg_restore ile yüklenir (README → Yedek).</Stub>
      </Card>
    </>
  );
}
