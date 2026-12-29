import Link from "next/link";
import type { DocCounter } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { DOC_TYPES, ensureCounters, previewDocNo } from "@/lib/doc-counter";
import { PageHead, Card, Table, Badge, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveDocCounter } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

/** Belge numaraları (Wolvox: Fiş / fatura sayaçları, FATURAFISSAYAC). */
export default async function BelgeNumaralari({ searchParams }: { searchParams: Promise<{ duzenle?: string; yeni?: string }> }) {
  await requirePerm("settings.general");
  const sp = await searchParams;
  await ensureCounters(db);
  const list = await db.docCounter.findMany({ orderBy: [{ docType: "asc" }, { isDefault: "desc" }, { code: "asc" }] });
  const edit = sp.duzenle ? list.find((c) => c.id === sp.duzenle) ?? null : null;
  return (
    <>
      <PageHead title="Belge numaraları" sub="Fatura, cari hareket ve üretim fişlerine verilen numaraların biçimi ve sıradaki değeri.">
        <Link className="btn primary" href="/ayarlar/belge-numaralari?yeni=1">Sayaç ekle</Link>
      </PageHead>
      <Card>
        <Table head={["Kod", "Belge türü", "Açıklama", "Biçim", <span key="s" className="r">Sıradaki numara</span>, "Durum", ""]} foot={`${list.length} sayaç`}>
          {list.map((c) => (
            <tr key={c.id}>
              <td><b>{c.code}</b></td>
              <td>{DOC_TYPES[c.docType as keyof typeof DOC_TYPES] ?? c.docType}</td>
              <td>{c.name}{c.series ? <div className="small muted">Seri {c.series}</div> : null}</td>
              <td className="small">{c.prefix || "—"} + {c.yearly ? "yıl + " : ""}{c.digits} hane{c.suffix ? ` + ${c.suffix}` : ""}</td>
              <td className="r"><b>{previewDocNo(c)}</b></td>
              <td>{c.active ? (c.isDefault ? <Badge kind="COMPLETED">Varsayılan</Badge> : "Kullanımda") : <Badge kind="CANCELLED">Pasif</Badge>}</td>
              <td><div className="actions"><Link className="btn sm" href={`/ayarlar/belge-numaralari?duzenle=${c.id}`}>Düzenle</Link></div></td>
            </tr>
          ))}
        </Table>
      </Card>
      {edit || sp.yeni ? <CounterForm c={edit} /> : null}
      <Card title="Nasıl çalışır">
        <p className="small">Yeni belge kaydedilirken belge türünün varsayılan sayacından numara alınır ve sayaç bir artar. İki kullanıcı aynı anda kaydetse de aynı numarayı almaz. Daha önce kullanılmış bir numaraya denk gelirse o numara atlanır.</p>
        <p className="small muted">Hesap hareketinde Belge no alanı boş bırakılırsa numara buradan verilir. Fatura, alış ve üretim fişleri sonraki adımlarda bu sayaçlara bağlanacak.</p>
      </Card>
    </>
  );
}

function CounterForm({ c }: { c: DocCounter | null }) {
  return (
    <KeepForm action={saveDocCounter}>
      {c ? <input type="hidden" name="id" value={c.id} /> : null}
      <Card title={c ? `${c.code} sayacını düzenle` : "Yeni sayaç"}>
        <div className="form-grid">
          <F label="Sayaç kodu *"><input name="code" defaultValue={c?.code ?? ""} placeholder="Ör. SF" maxLength={20} required /></F>
          <F label="Belge türü *">
            <select name="docType" defaultValue={c?.docType ?? "SATIS_FATURASI"}>
              {Object.entries(DOC_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </F>
          <F label="Açıklama *"><input name="name" defaultValue={c?.name ?? ""} placeholder="Ör. Mağaza satış faturası" required /></F>
          <F label="Fatura serisi"><input name="series" defaultValue={c?.series ?? ""} maxLength={10} /></F>
          <F label="Başına ekle"><input name="prefix" defaultValue={c?.prefix ?? ""} placeholder="Ör. SF" maxLength={10} /></F>
          <F label="Sonuna ekle"><input name="suffix" defaultValue={c?.suffix ?? ""} maxLength={10} /></F>
          <F label="Basamak sayısı"><input name="digits" type="number" min={1} max={12} defaultValue={c?.digits ?? 5} /></F>
          <F label="Sıradaki numara"><input name="next" type="number" min={1} defaultValue={c?.next ?? 1} /></F>
          <label className="f wide"><span><input type="checkbox" name="yearly" defaultChecked={c?.yearly ?? false} /> Numaraya yılı ekle, sayaç her yılbaşında 1'den başlasın (ör. SF2026000001)</span></label>
          <label className="f wide"><span><input type="checkbox" name="isDefault" defaultChecked={c ? c.isDefault : true} /> Bu belge türünde varsayılan sayaç</span></label>
          <label className="f wide"><span><input type="checkbox" name="active" defaultChecked={c ? c.active : true} /> Kullanımda</span></label>
        </div>
        <div className="actions" style={{ marginTop: 10 }}>
          <Link className="btn" href="/ayarlar/belge-numaralari">Vazgeç</Link>
          <Submit className="primary">Sayacı kaydet</Submit>
        </div>
      </Card>
    </KeepForm>
  );
}
