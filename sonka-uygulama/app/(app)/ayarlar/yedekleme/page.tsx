// [2026-12-22] Sade "Veritabanı ve yedek" sayfası (kullanıcı isteği): veritabanını açma, otomatik yedek, tek tıkla dışa / içe aktar.
// Şifre sorulmaz; dosyalar sunucunun otomatik anahtarıyla şifrelenir (lib/backupJob.ts). Sayfa yalnız yedek yetkisi olan yöneticiye açık.
import Link from "next/link";
import { can, requirePerm } from "@/lib/auth";
import { serverBackups } from "@/lib/backup";
import { getOffsite, getSchedule, lastRun } from "@/lib/backupJob";
import { offsiteLabel } from "@/lib/offsite";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, Table } from "@/components/ui";
import { RestoreBox } from "./restore-box";
import { Submit, PasswordInput } from "@/components/client";
import { runBackupNow, saveBackupOffsite, saveBackupSchedule, setupDbUser, testBackupOffsite } from "@/app/actions/backup";
import { dbUserInfo, OZEL_SCHEMA } from "@/lib/dbUser";
import { CopyButton } from "@/components/client";
import { nbsp } from "@/lib/format";

const size = (b: number) => (b > 1073741824 ? `${(b / 1073741824).toFixed(1)} GB` : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const when = (d: Date | string) => nbsp(new Date(d).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }));
const KIND: Record<string, string> = { gece: "Otomatik", "geri-yukleme-oncesi": "İçe aktarmadan önce", "silme-oncesi": "Toplu silmeden önce", elle: "Elle" };
const kindOf = (n: string) => Object.entries(KIND).find(([k]) => n.startsWith(`sonka-${k}-`))?.[1] ?? "Diğer";

export default async function Yedekleme() {
  const u = await requirePerm("backup.create", "backup.restore");
  const viewer = u.isSuper && !u.impersonatorId;
  const [list, sch, off, last, jobsAt, panel, conn] = await Promise.all([
    serverBackups(), getSchedule(), getOffsite(), lastRun(), getSetting<string | null>("jobs.lastRunAt", null),
    viewer ? getSetting<{ url: string; label?: string } | null>("db.panel", null) : Promise.resolve(null),
    viewer ? dbUserInfo() : Promise.resolve(null),
  ]);
  const lastAuto = list.find((f) => f.name.startsWith("sonka-gece-"));
  const stale = sch.enabled && (!lastAuto || Date.now() - +lastAuto.at > 36 * 3600_000);
  const schedulerQuiet = sch.enabled && (!jobsAt || Date.now() - +new Date(jobsAt) > 2 * 3600_000);
  const s3 = off.type === "s3" ? off : null, dav = off.type === "webdav" ? off : null;
  return (
    <>
      <PageHead title="Veritabanı ve yedek" sub="Yedek her gece kendiliğinden alınır. İsterseniz bir işlemden önce kendiniz dışa aktarır, gerekirse geri içe aktarırsınız. Şifre sorulmaz." />

      {viewer ? (
        <Card title="Veritabanı">
          <p className="small muted">Bütün tabloları ve kayıtları görürsünüz; buradan hiçbir kayıt değişmez.</p>
          <div className="actions">
            <Link className="btn primary" href="/ayarlar/veri-goruntuleyici">Veritabanını aç</Link>
            <Link className="btn" href="/ayarlar/veri-goruntuleyici/sorgu">Sorgu ekranı</Link>
            {panel?.url && /^https:\/\//.test(panel.url) ? <a className="btn" href={panel.url} target="_blank" rel="noopener noreferrer">{panel.label || "Veritabanı paneli"} ↗</a> : null}
          </div>
          <p className="small muted">{panel?.url ? "Panel bağlantısını değiştirmek için" : "Veritabanı bir hizmetteyse (Supabase, Neon gibi) onun web paneline bağlantı eklemek için"} <Link href="/ayarlar/veri-goruntuleyici#panel">buraya</Link> bakın.</p>
        </Card>
      ) : null}

      {viewer && conn ? (
        <Card title="Doğrudan bağlantı (pgAdmin, DBeaver)" id="baglanti">
          <p className="small muted">Bu bilgilerle veritabanına bağlanıp sorgu yazabilir, veri ekleyip değiştirebilirsiniz; değişiklik Sonka&apos;da hemen görünür. Bu kullanıcı Sonka tablolarının yapısını değiştiremez.</p>
          {conn.ok && conn.password ? (
            <Table head={["", ""]}>
              <tr><td>Sunucu</td><td>{conn.host}</td></tr>
              <tr><td>Port</td><td>{conn.port}</td></tr>
              <tr><td>Veritabanı</td><td>{conn.database}</td></tr>
              <tr><td>Kullanıcı</td><td>{conn.role}</td></tr>
              <tr><td>Şifre</td><td><PasswordInput defaultValue={conn.password} readOnly autoComplete="off" /> <CopyButton text={conn.password} /></td></tr>
            </Table>
          ) : <div className="warnbox">Bağlantı kullanıcısı kurulamadı: {conn.error}</div>}
          <ul className="small">
            <li>Kendi view, işlev ve tablolarınızı <b>{OZEL_SCHEMA}</b> şemasına koyun; Sonka güncellenirken onlar bozulmaz. Bir view Sonka&apos;nın bir sütununu kullanıyorsa ve o sütun bir güncellemede değişirse, o view silinip yeniden kurulmalıdır.</li>
            <li>Güvenlik için Sonka tablolarına trigger kurulamaz; kullanıcılar, ayarlar ve işlem geçmişi yalnız okunur. Daha önce kurulmuş bir trigger&apos;ı silmek için: <code>SELECT {OZEL_SCHEMA}.trigger_sil(&apos;Tablo&apos;, &apos;trigger_adi&apos;);</code></li>
            <li>Veritabanı internete açık değildir. Dışarıdan bağlanmak için sunucu kurulurken ya yalnız sizin IP adresinize izin verilir ya da SSH tüneli kullanılır.</li>
          </ul>
          <form action={setupDbUser} className="inline"><Submit>{conn.ok ? "İzinleri yenile" : "Yeniden kur"}</Submit></form>
        </Card>
      ) : null}

      {can(u, "backup.create") ? (
        <Card title="Yedek">
          <p className="small">
            {sch.enabled ? <>Otomatik yedek <b>açık</b>: her gece {String(sch.hour).padStart(2, "0")}:00&apos;da alınır, son {sch.keepDays} gün saklanır.</> : <>Otomatik yedek <b>kapalı</b>.</>}
            {last ? <> Son otomatik yedek {when(last.at)}: {last.ok ? "alındı" : `alınamadı (${last.error})`}.</> : null}
          </p>
          {stale ? <div className="warnbox">Son otomatik yedek 36 saatten eski ya da hiç alınmadı. &quot;Şimdi yedek al&quot;a basın.</div> : null}
          {schedulerQuiet ? <div className="warnbox">Zamanlayıcı 2 saattir çalışmamış görünüyor; otomatik yedek alınamaz. Sunucuda README → Zamanlanmış görevler&apos;deki satır eklenmeli.</div> : null}
          <div className="actions">
            <form action={runBackupNow} className="inline"><Submit className="primary">Şimdi yedek al</Submit></form>
            <form action="/api/yedek" method="post" className="inline"><Submit>Dışa aktar (bilgisayara indir)</Submit></form>
            {viewer ? <form action="/api/yedek/sql" method="post" className="inline"><Submit>SQL olarak indir</Submit></form> : null}
          </div>
          <p className="small muted">Dışa aktarılan dosya fotoğraf ve belgeleri de içerir; bu sistemde &quot;İçe aktar&quot; ile şifresiz açılır.{viewer ? <> &quot;SQL olarak indir&quot; standart PostgreSQL dosyasıdır (pgAdmin, psql); fotoğrafları içermez. <b>Bu dosya şifresizdir</b>, içindeki bütün bilgiler açıkça okunur.</> : null}</p>
          <details>
            <summary className="small">Otomatik yedek ayarı</summary>
            <form action={saveBackupSchedule} className="form-grid">
              <label className="f wide"><span><input type="checkbox" name="enabled" defaultChecked={sch.enabled} /> Her gece otomatik yedek al</span></label>
              <label className="f">Saat
                <select name="hour" defaultValue={String(sch.hour)}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}</select>
              </label>
              <label className="f">Kaç gün saklansın<input type="number" name="keepDays" min={1} max={365} defaultValue={sch.keepDays} /></label>
              <label className="f wide"><span><input type="checkbox" name="files" defaultChecked={sch.files} /> Fotoğraf ve belgeler de yedeğe girsin</span></label>
              <div className="wide"><Submit>Kaydet</Submit></div>
            </form>
          </details>
        </Card>
      ) : null}

      {can(u, "backup.restore") ? (
        <Card title="İçe aktar" id="geri-yukle">
          <p className="small muted">Seçtiğiniz yedek şimdiki verilerin yerine geçer. Önce şimdiki hâlin yedeği kendiliğinden alınır.</p>
          <RestoreBox serverFiles={list.slice(0, 60).map((f) => ({ name: f.name, label: `${when(f.at).replace(/\u00a0/g, " ")} · ${kindOf(f.name)} · ${size(f.size)}` }))} />
        </Card>
      ) : null}

      <Card title="Sunucudaki yedekler">
        {list.length ? (
          <Table head={["Tarih", "Tür", <span key="b" className="r">Boyut</span>, ""]}>
            {list.slice(0, 60).map((f) => (
              <tr key={f.name}>
                <td>{when(f.at)}</td><td className="small">{kindOf(f.name)}</td><td className="r">{size(f.size)}</td>
                <td className="r">{can(u, "backup.create") ? <a className="btn sm" href={`/api/yedek/sunucu/${encodeURIComponent(f.name)}`}>İndir</a> : null}</td>
              </tr>
            ))}
          </Table>
        ) : <p className="small muted">Sunucuda henüz yedek yok. &quot;Şimdi yedek al&quot;a basın.</p>}
      </Card>

      {u.isSuper ? (
        <Card title="Sunucu dışı kopya" id="dis-kopya">
          <details>
            <summary className="small">Otomatik yedeğin bir kopyası başka bir yere de gitsin (şu an: {offsiteLabel(off)})</summary>
            <p className="small muted">Sunucu tamamen giderse yedek orada durur. Hedefte de aynı saklama süresi uygulanır.</p>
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
            <p className="small muted">Not: yedek dosyaları bu sunucunun anahtarıyla (.env&apos;deki DATA_KEY) şifrelidir. Yeni bir sunucuya taşınırken o anahtar da taşınmalı.</p>
          </details>
        </Card>
      ) : null}
    </>
  );
}
