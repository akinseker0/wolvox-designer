import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { deletePasswordInfo } from "@/lib/deletePassword";
import { GROUPS, groupByKey } from "@/lib/bulkDelete";
import { pgDumpReady } from "@/lib/backup";
import { bulkDelete, setDeletePassword } from "@/app/actions/dataDelete";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";

const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function VeriSilme({ searchParams }: { searchParams: Promise<{ grup?: string }> }) {
  await requirePerm("data.bulkDelete");
  const sp = await searchParams;
  const [pw, counts, dumpReady] = await Promise.all([deletePasswordInfo(), Promise.all(GROUPS.map((g) => g.count())), pgDumpReady()]);
  const g = groupByKey(sp.grup);
  const preview = g ? await g.preview() : null;

  return (
    <>
      <PageHead title="Toplu veri silme" sub="Ayrı yetki ve giriş şifresinden farklı bir firma veri silme şifresi ister. Her silmeden önce sunucuya otomatik yedek alınır." />

      {g && preview ? (
        <Card title={`Önizleme: ${g.title}`} id="onizleme" right={<Link href="/ayarlar/veri-silme" className="small">Vazgeç</Link>}>
          <p className="small">Aşağıdakiler kalıcı olarak silinecek:</p>
          <Table head={["Kayıt", <span key="c" className="r">Adet</span>]}>
            {preview.deleted.map((r) => <tr key={r.label}><td>{r.label}</td><td className="r">{r.count}</td></tr>)}
          </Table>
          <ul className="small muted">{preview.kept.map((k) => <li key={k}>{k}</li>)}</ul>
          {!pw ? <div className="warnbox">Silmek için önce aşağıdan veri silme şifresi belirleyin.</div>
            : dumpReady !== true ? <div className="warnbox">Silmeden önce yedek alınması gerekiyor, ama yedek alınamıyor: {dumpReady}</div>
            : (
              <form action={bulkDelete} className="form-grid">
                <input type="hidden" name="group" value={g.key} />
                <label className="f">Veri silme şifresi<input type="password" name="deletePassword" required autoComplete="off" /></label>
                {g.seq.length ? (
                  <label className="f wide"><span><input type="checkbox" name="resetNumbers" /> Numaraları baştan başlat (işaretlenmezse yeni kayıtlar kaldığı numaradan devam eder)</span></label>
                ) : null}
                <label className="f wide"><span><input type="checkbox" name="understood" required /> Bu kayıtların kalıcı olarak silineceğini, yalnız yedekten geri getirilebileceğini anladım</span></label>
                <div className="wide"><Submit className="danger" confirm={`${g.title} kalıcı olarak silinecek. Emin misiniz?`}>Evet, kalıcı olarak sil</Submit></div>
              </form>
            )}
        </Card>
      ) : null}

      <Card title="Silinebilecek veriler">
        <Table head={["Grup", "Açıklama", <span key="c" className="r">Kayıt</span>, ""]}>
          {GROUPS.map((x, i) => (
            <tr key={x.key}>
              <td>{x.title}</td><td className="small">{x.desc}</td><td className="r">{counts[i]}</td>
              <td className="r">{counts[i] > 0 ? <Link href={`/ayarlar/veri-silme?grup=${x.key}#onizleme`} className="btn sm danger">Tamamen sil</Link> : <span className="muted small">Boş</span>}</td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Veri silme şifresi" id="sifre">
        <p className="small muted">
          {pw ? `Belirlendi: ${when(pw.setAt)} · ${pw.setBy}.` : "Henüz belirlenmedi."} Bu şifre toplu silme ve yedekten geri yükleme için istenir; giriş şifresinden farklı olmalı.
          Silmeden önce alınan otomatik yedekler de bu şifreyle şifrelenir. Unutulursa sunucuda <code>node --env-file=.env scripts/veri-silme-sifresi-sifirla.mjs</code> ile kaldırılır.
        </p>
        <form action={setDeletePassword} className="form-grid">
          <label className="f">Giriş şifreniz<input type="password" name="loginPassword" required autoComplete="current-password" /></label>
          {pw ? <label className="f">Mevcut veri silme şifresi<input type="password" name="current" required autoComplete="off" /></label> : null}
          <label className="f">Yeni veri silme şifresi (en az 8)<input type="password" name="password" minLength={8} required autoComplete="new-password" /></label>
          <label className="f">Yeni şifre (tekrar)<input type="password" name="passwordConfirm" minLength={8} required autoComplete="new-password" /></label>
          <div className="wide"><Submit className="primary">{pw ? "Şifreyi değiştir" : "Şifreyi belirle"}</Submit></div>
        </form>
      </Card>
    </>
  );
}
