"use client";
// [2026-12-23] Wolvox'tan "Excel'e aktar" ile alınan cari listesi de yüklenir: başlıklar tanınır (lib/colMap.ts), eşleşmeyen sütun
// seçilir. Vergi no / vergi dairesi / TC kimlik / e-posta / cari kodu / tür ve açılış bakiyesi (bakiye ya da borç - alacak) okunur.
import { useMemo, useState } from "react";
import { bulkCreateCustomers } from "@/app/actions/customers";
import { Submit } from "@/components/client";
import { ColumnMap } from "@/components/col-map";
import { readTableFile, trNum } from "@/lib/sheetRead";
import { autoMap, cellOf, findHeaderRow, isTotalRow, signedBalance, type ColField, type ColMapState } from "@/lib/colMap";
import { KeepForm } from "@/components/keep-form";

export type CustRow = {
  firma: string; ad: string; tel: string; tel2: string; adres: string; ilce: string; il: string; aciklama: string; grup: string; ok1: string; ok2: string; ok3: string;
  kod?: string; eposta?: string; vergiDairesi?: string; vergiNo?: string; tckn?: string; tur?: string; bakiye?: number; yonsuz?: boolean; // yonsuz: bakiyenin borç mu alacak mı olduğu dosyadan anlaşılmadı
};

const FIELDS: ColField[] = [
  { key: "firma", label: "Firma / ticari ünvan", re: /^(firma|firma adi|ticari unvan(i)?|unvan(i)?)$/ },
  { key: "ad", label: "Adı soyadı", re: /^(ad(i)? ?soyad(i)?|adi|ad|isim|musteri( adi)?|cari( adi)?)$/ },
  { key: "soyad", label: "Soyadı (ayrı sütunsa)", re: /^soyad(i)?$/ },
  { key: "kod", label: "Cari kodu (önceki program)", re: /^(cari ?kod(u)?|kod(u)?|musteri (no|kodu))$/ },
  { key: "tel", label: "Telefon", re: /^(tel(efon)?( ?1)?|iletisim|gsm|cep( tel(efonu)?)?)$/ },
  { key: "tel2", label: "Telefon 2", re: /^(tel(efon)? ?2|iletisim 2|cep( tel(efonu)?)?|gsm|ev tel)$/ },
  { key: "eposta", label: "E-posta", re: /(e ?mail|e posta|eposta)/ },
  { key: "vergiDairesi", label: "Vergi dairesi", re: /vergi dairesi/ },
  { key: "vergiNo", label: "Vergi no", re: /^(vergi (no|numarasi)|vkn)$/ },
  { key: "tckn", label: "TC kimlik no", re: /(t ?c kimlik|tckn|^t ?c( no)?$)/ },
  { key: "adres", label: "Adres", re: /^adres(i)?( ?1)?$/ },
  { key: "ilce", label: "İlçe", re: /^ilce(si)?( ?1)?$/ },
  { key: "il", label: "İl", re: /^(il(i)?( ?1)?|sehir)$/ },
  { key: "aciklama", label: "Açıklama", re: /^(aciklama|not(lar)?)$/ },
  { key: "grup", label: "Grup", re: /^(grup|grubu)$/ },
  { key: "ok1", label: "Özel kod 1", re: /^ozel kod(u)? ?1$/ },
  { key: "ok2", label: "Özel kod 2", re: /^ozel kod(u)? ?2$/ },
  { key: "ok3", label: "Özel kod 3", re: /^ozel kod(u)? ?3$/ },
  { key: "tur", label: "Cari türü (müşteri / tedarikçi)", re: /^((cari )?tur(u)?|cari tipi)$/ },
  { key: "bakiye", label: "Açılış bakiyesi", re: /^(bakiye|net bakiye|bakiye tutari|kalan|devir|acilis bakiyesi)$/ },
  { key: "ba", label: "Borç / alacak işareti (B / A / S)", re: /^(b ?a( s)?|durum(u)?|bakiye durumu)$/ },
  { key: "borc", label: "Borç toplamı", re: /^(borc|borc toplami|toplam borc)$/ },
  { key: "alacak", label: "Alacak toplamı", re: /^(alacak|alacak toplami|toplam alacak)$/ },
];
// Başlıksız eski dosya: Firma; Adı Soyadı; İletişim; İletişim 2.; Adres; İlçe; il; Açıklama; Grup; Özel kod 1-3
const OLD_ORDER = ["firma", "ad", "tel", "tel2", "adres", "ilce", "il", "aciklama", "grup", "ok1", "ok2", "ok3"];

const money = (v: number) => v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function BulkImport({ groups, customerGroups }: { groups: { id: string; name: string }[]; customerGroups: { id: string; path: string }[] }) {
  const [head, setHead] = useState<string[]>([]);
  const [body, setBody] = useState<string[][]>([]);
  const [map, setMap] = useState<ColMapState>({});
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = (await readTableFile(file)).filter((r) => r.some((c) => String(c ?? "").trim()));
    const hi = findHeaderRow(raw, FIELDS);
    if (hi >= 0) { setHead(raw[hi]); setBody(raw.slice(hi + 1)); setMap(autoMap(raw[hi], FIELDS)); }
    else { setHead((raw[0] ?? []).map((_, i) => `${i + 1}. sütun`)); setBody(raw); setMap(Object.fromEntries(FIELDS.map((f) => [f.key, OLD_ORDER.indexOf(f.key)]))); }
  }
  const rows: CustRow[] = useMemo(() => body.filter((r) => !isTotalRow(r)).map((r) => {
    const c = (k: string) => cellOf(r, map[k]);
    let bakiye = 0, yonsuz = false;
    const b = trNum(c("borc")), a = trNum(c("alacak"));
    const net = (Number.isFinite(b) ? b : 0) - (Number.isFinite(a) ? a : 0);
    if (map.bakiye >= 0) {
      const s = signedBalance(trNum(c("bakiye")), c("ba"), map.borc >= 0 && map.alacak >= 0 ? net : 0);
      bakiye = s.value; yonsuz = s.unsure;
    } else if (map.borc >= 0 || map.alacak >= 0) {
      bakiye = net;
    }
    return {
      firma: c("firma"), ad: [c("ad"), c("soyad")].filter(Boolean).join(" "), tel: c("tel"), tel2: c("tel2"), adres: c("adres"), ilce: c("ilce"), il: c("il"),
      aciklama: c("aciklama"), grup: c("grup"), ok1: c("ok1"), ok2: c("ok2"), ok3: c("ok3"),
      kod: c("kod"), eposta: c("eposta"), vergiDairesi: c("vergiDairesi"), vergiNo: c("vergiNo"), tckn: c("tckn"), tur: c("tur"), bakiye: Math.round(bakiye * 100) / 100, yonsuz,
    };
  }).filter((r) => (r.ad || r.firma).trim()), [body, map]);
  const withBal = rows.filter((r) => r.bakiye);
  // İşaret sütunu olmayan dosyada eksi tutar varsa yön zaten eksiyle verilmiştir; hepsi artıysa sorulur
  const unsure = !(map.ba >= 0) && body.some((r) => trNum(cellOf(r, map.bakiye)) < 0) ? 0 : withBal.filter((r) => r.yonsuz).length;
  const nameless = head.length > 0 && !(map.ad >= 0) && !(map.firma >= 0);
  return (
    <KeepForm action={bulkCreateCustomers}>
      <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
      {head.length ? <ColumnMap fields={FIELDS} head={head} sample={body[0] ?? []} map={map} onChange={setMap} /> : null}
      {nameless ? <div className="warnbox">Ad ya da ünvan sütununu seçin.</div> : null}
      {rows.length ? (
        <>
          <div className="tablewrap" style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Ünvan / ad</th><th>Vergi / TC no</th><th>Vergi dairesi</th><th>Telefon</th><th>İlçe / il</th><th>Adres</th><th>Açılış bakiyesi</th></tr></thead>
              <tbody>{rows.slice(0, 200).map((r, i) => <tr key={i}><td>{r.firma || r.ad}{r.firma && r.ad ? <span className="muted small"> · {r.ad}</span> : null}{r.kod ? <span className="muted small"> · {r.kod}</span> : null}</td><td>{r.vergiNo || r.tckn}</td><td>{r.vergiDairesi}</td><td>{r.tel}</td><td>{r.ilce} / {r.il}</td><td>{r.adres}</td><td className="r">{r.bakiye ? `${money(Math.abs(r.bakiye))} ${r.bakiye > 0 ? "B" : "A"}` : ""}</td></tr>)}</tbody>
            </table>
          </div>
          {unsure ? <div className="warnbox">{unsure} bakiyenin borç mu alacak mı olduğu dosyadan anlaşılmıyor; hepsi &quot;cari bize borçlu&quot; yazılır. Dosyada alacaklı (A) cari varsa sütun eşleştirmeden B / A / S ya da borç ve alacak toplamı sütununu seçin.</div> : null}
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <div className="inline">
            {/* Tek grup (partner yok ya da modül kapalı): seçim sorulmaz, kendi müşterimiz */}
            {groups.length > 1 ? <label className="f">Müşteri grubu<select name="partnerId" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)]}</select></label> : <input type="hidden" name="partnerId" value={groups[0]?.id ?? "SELF"} />}
            {customerGroups.length ? <label className="f">Grubu boş satırlara<select name="defaultGroupId" defaultValue=""><option value="">Grupsuz bırak</option>{customerGroups.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></label> : null}
            {withBal.length ? <label className="f">Açılış bakiyesi tarihi<input type="date" name="openingDate" defaultValue="2026-12-31" required /></label> : null}
            <Submit confirm={unsure ? `${unsure} bakiyenin yönü belli değil. Hepsi "cari bize borçlu" yazılsın mı?` : undefined}>{rows.length} cariyi ekle{withBal.length ? `, ${withBal.length} açılış bakiyesi` : ""}</Submit>
          </div>
          {withBal.length ? <p className="small muted">B: cari bize borçlu, A: cari bizden alacaklı. Bakiye o tarihte &quot;Açılış bakiyesi&quot; olarak cari hesabına yazılır. Önceden açılış bakiyesi girilmiş cariye yeniden yazılmaz.</p> : null}
        </>
      ) : null}
    </KeepForm>
  );
}
