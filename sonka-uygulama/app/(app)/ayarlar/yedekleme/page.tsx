import { can, requirePerm } from "@/lib/auth";
import { backupDir, serverBackups } from "@/lib/backup";
import { envPassword, getOffsite, getSchedule, lastRun } from "@/lib/backupJob";
import { offsiteLabel } from "@/lib/offsite";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, Table } from "@/components/ui";
import { deletePasswordInfo } from "@/lib/deletePassword";
import { RestoreBox } from "./restore-box";
import { Submit, PasswordInput } from "@/components/client";
import { runBackupNow, saveBackupOffsite, saveBackupSchedule, testBackupOffsite } from "@/app/actions/backup";
import { nbsp } from "@/lib/format";

const size = (b: number) => (b > 1073741824 ? `${(b / 1073741824).toFixed(1)} GB` : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const when = (d: Date | string) => nbsp(new Date(d).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }));
const KIND: Record<string, string> = { gece: "Gece yedeği", "geri-yukleme-oncesi": "Geri yükleme öncesi", "silme-oncesi": "Toplu silme öncesi" };
const kindOf = (n: string) => Object.entries(KIND).find(([k]) => n.startsWith(`sonka-${k}-`))?.[1] ?? "Diğer";
const pwOf = (n: string) => (n.startsWith("sonka-gece-") ? "gece yedeği şifresi" : "veri silme şifresi");

export default async function Yedekleme() {
  const u = await requirePerm("backup.create", "backup.restore");
  const [list, delPw, ops, sch, off, last, jobsAt] = await Promise.all([
    serverBackups(), deletePasswordInfo(),
    db.auditLog.findMany({ where: { entityType: { in: ["Backup", "BulkDelete"] } }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, createdAt: true, entityLabel: true, isSystem: true, user: { select: { name: true } } } }),
    getSchedule(), getOffsite(), lastRun(), getSetting<string | null>("jobs.lastRunAt", null),
  ]);
  const envPw = envPassword().length >= 8;
  const hasPw = envPw || !!sch.password;
  const lastNightly = list.find((f) => f.name.startsWith("sonka-gece-"));
  const stale = sch.enabled && (!lastNightly || Date.now() - +lastNightly.at > 36 * 3600_000);
  const schedulerQuiet = sch.enabled && (!jobsAt || Date.now() - +new Date(jobsAt) > 2 * 3600_000);
  const s3 = off.type === "s3" ? off : null, dav = off.type === "webdav" ? off : null;
  return (
    <>
      <PageHead title="Yedekleme" sub="Bütün veriler (müşteriler, iş emirleri, faturalar, kasa, ayarlar) ve istenirse fotoğraf ile belgeler tek bir şifreli dosyaya alınır." />

      <Card title="Nasıl çalışır">
        <ul className="small">
          <li><b>Gece yedeği:</b> açıksa her gece seçtiğiniz saatte sunucuya bir yedek alınır, eski yedekler saklama süresi dolunca silinir. Dış kopya hedefi kayıtlıysa yedeğin bir kopyası oraya da gönderilir; sunucu tamamen giderse yedek orada durur.</li>
          <li><b>Bilgisayara yedek:</b> &quot;Yedeği indir&quot; ile şu anki hâli kendi bilgisayarınıza alırsınız. Sunucudaki yedekleri de listeden indirebilirsiniz.</li>
          <li><b>Geri yükleme:</b> seçilen yedek şimdiki verinin yerine geçer. Önce dosya açılıp denetlenir ve ne yükleneceği gösterilir; onay verirseniz şimdiki hâlin yedeği otomatik alınır, sonra yükleme tek seferde yapılır. Bir adım hata verirse hiçbir şey değişmez.</li>
          <li><b>Şifre:</b> her yedek şifrelidir. Şifreyi unutursanız yedek açılamaz; bir yere yazın.</li>
        </ul>
      </Card>

      {can(u, "backup.create") ? (
        <Card title="Gece yedeği" id="gece">
          {last ? (
            <div className={last.ok && last.offsite?.ok !== false ? "flash ok" : "warnbox"}>
              Son çalışma {when(last.at)}: {last.ok ? `${last.file} (${size(last.size ?? 0)}, ${last.rows ?? 0} kayıt, ${last.files ?? 0} dosya)` : `alınamadı: ${last.error}`}
              {last.offsite ? <> · {last.offsite.ok ? last.offsite.message : `dış kopya alınamadı: ${last.offsite.message}`}</> : null}
            </div>
          ) : null}
          {stale ? <div className="warnbox">Son gece yedeği 36 saatten eski ya da hiç alınmadı.</div> : null}
          {schedulerQuiet ? <div className="warnbox">Zamanlayıcı 2 saattir çalışmamış görünüyor. Sunucuda uygulama uyuyorsa README → Zamanlanmış görevler&apos;deki cron satırını ekleyin.</div> : null}
          <form action={saveBackupSchedule} className="form-grid">
            <label className="f wide"><span><input type="checkbox" name="enabled" defaultChecked={sch.enabled} /> Her gece otomatik yedek al</span></label>
            <label className="f">Saat (İstanbul)
              <select name="hour" defaultValue={String(sch.hour)}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}</select>
            </label>
            <label className="f">Kaç gün saklansın<input type="number" name="keepDays" min={1} max={365} defaultValue={sch.keepDays} /></label>
            <label className="f wide"><span><input type="checkbox" name="files" defaultChecked={sch.files} /> Fotoğraf ve belgeler de yedeğe girsin</span></label>
            {envPw ? <p className="small muted wide">Gece yedeği şifresi sunucudaki .env dosyasından (BACKUP_PASSWORD) alınıyor.</p> : (
              <>
                <label className="f">Gece yedeği şifresi {sch.password ? "(değiştirmek için yazın)" : "(en az 8)"}<PasswordInput name="password" minLength={8} autoComplete="new-password" /></label>
                <label className="f">Şifre (tekrar)<PasswordInput name="passwordConfirm" minLength={8} autoComplete="new-password" /></label>
                <p className="small muted wide">{hasPw ? "Şifre belirlendi. " : ""}Bu şifreyi bir yere yazın: sunucu giderse dış kopyadaki yedeği açmak için gerekir.</p>
              </>
            )}
            <div className="wide"><Submit className="primary">Kaydet</Submit></div>
          </form>
          {hasPw ? <form action={runBackupNow} className="inline"><Submit>Şimdi yedek al (sunucuya)</Submit></form> : null}
        </Card>
      ) : null}

      {u.isSuper ? (
        <Card title="Sunucu dışı kopya" id="dis-kopya">
          <p className="small muted">Gece yedeğinin bir kopyası buraya gönderilir. Hedefte de aynı saklama süresi uygulanır; yalnız Sonka&apos;nın kendi gece yedekleri silinir. Şu an: <b>{offsiteLabel(off)}</b></p>
          <form action={saveBackupOffsite} className="form-grid">
            <label className="f wide">Hedef
              <select name="type" defaultValue={off.type}>
                <option value="none">Kapalı</option>
                <option value="s3">S3 uyumlu depolama (Amazon S3, Cloudflare R2, Backblaze B2, Wasabi)</option>
                <option value="webdav">WebDAV (Nextcloud, Yandex Disk, Koofr, ağ diski)</option>
              </select>
            </label>
            <fieldset className="wide form-grid"><legend className="small">S3 uyumlu depolama</legend>
              <label className="f wide">Adres (endpoint)<input name="endpoint" placeholder="https://..." defaultValue={s3?.endpoint ?? ""} /></label>
              <label className="f">Bölge (region)<input name="region" placeholder="auto" defaultValue={s3?.region ?? ""} /></label>
              <label className="f">Klasör (bucket)<input name="bucket" defaultValue={s3?.bucket ?? ""} /></label>
              <label className="f">Alt klasör (isteğe bağlı)<input name="prefix" defaultValue={s3?.prefix ?? ""} /></label>
              <label className="f">Erişim anahtarı (access key)<input name="accessKey" autoComplete="off" defaultValue={s3?.accessKey ?? ""} /></label>
              <label className="f">Gizli anahtar {s3?.secretKey ? "(kayıtlı; değiştirmek için yazın)" : ""}<PasswordInput name="secretKey" autoComplete="off" /></label>
              <label className="f"><span><input type="checkbox" name="pathStyle" defaultChecked={s3 ? s3.pathStyle : true} /> Yol biçimli adres (çoğu hizmette açık kalmalı)</span></label>
            </fieldset>
            <fieldset className="wide form-grid"><legend className="small">WebDAV</legend>
              <label className="f wide">Klasör adresi<input name="url" placeholder="https://.../remote.php/dav/files/kullanici/SonkaYedek" defaultValue={dav?.url ?? ""} /></label>
              <label className="f">Kullanıcı adı<input name="user" autoComplete="off" defaultValue={dav?.user ?? ""} /></label>
              <label className="f">Şifre / uygulama şifresi {dav?.password ? "(kayıtlı; değiştirmek için yazın)" : ""}<PasswordInput name="davPassword" autoComplete="off" /></label>
            </fieldset>
            <div className="wide"><Submit className="primary">Kaydet</Submit></div>
          </form>
          {off.type !== "none" ? <form action={testBackupOffsite} className="inline"><Submit>Bağlantıyı dene</Submit></form> : null}
        </Card>
      ) : null}

      {can(u, "backup.create") ? (
        <Card title="Bilgisayara yedek indir">
          <p className="small muted">Şu anki hâl tek dosya olarak iner. Dosya yazdığınız şifreyle şifrelenir; şifreyi unutursanız yedek açılamaz.</p>
          <form action="/api/yedek" method="post" className="form-grid">
            <label className="f">Yedek şifresi (en az 8)<PasswordInput name="password" minLength={8} required autoComplete="new-password" /></label>
            <label className="f">Yedek şifresi (tekrar)<PasswordInput name="passwordConfirm" minLength={8} required autoComplete="new-password" /></label>
            <label className="f wide"><span><input type="checkbox" name="files" defaultChecked /> Fotoğraf ve belgeler de girsin (dosya büyür)</span></label>
            <div className="wide"><Submit className="primary">Yedeği indir</Submit></div>
          </form>
        </Card>
      ) : null}

      <Card title="Sunucudaki yedekler">
        {list.length ? (
          <Table head={["Dosya", "Tür", "Tarih", <span key="b" className="r">Boyut</span>, ""]}>
            {list.slice(0, 60).map((f) => (
              <tr key={f.name}>
                <td className="small">{f.name}</td><td className="small">{kindOf(f.name)}<br /><span className="muted">{pwOf(f.name)} ile açılır</span></td><td>{when(f.at)}</td><td className="r">{size(f.size)}</td>
                <td className="r">{can(u, "backup.create") ? <a className="btn sm" href={`/api/yedek/sunucu/${encodeURIComponent(f.name)}`}>İndir</a> : null}</td>
              </tr>
            ))}
          </Table>
        ) : <p className="small muted">Sunucuda henüz yedek yok.</p>}
        <p className="small muted">Klasör: {backupDir()}</p>
      </Card>

      {can(u, "backup.restore") ? (
        <Card title="Yedekten geri yükle" id="geri-yukle">
          <RestoreBox hasDeletePassword={!!delPw} serverFiles={list.slice(0, 60).map((f) => ({ name: f.name, label: `${when(f.at)} · ${kindOf(f.name)} · ${size(f.size)}`, pw: pwOf(f.name) }))} />
        </Card>
      ) : null}

      <Card title="Son yedek işlemleri">
        {ops.length ? (
          <Table head={["Tarih", "Kim", "İşlem"]}>
            {ops.map((o) => <tr key={o.id}><td>{when(o.createdAt)}</td><td>{o.user?.name ?? (o.isSystem ? "Sistem" : "—")}</td><td className="small">{o.entityLabel}</td></tr>)}
          </Table>
        ) : <p className="small muted">Henüz yedek işlemi yok.</p>}
      </Card>
    </>
  );
}
