import { requirePerm } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { MENU as ALL_MENU, MENU_ICONS, DEFAULT_ICON, type MenuOverride } from "@/lib/menu";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { resetMenuLayout, saveMenuLayout } from "@/app/actions/settings";
import { DragRows } from "./drag";
import { routeOff } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

// Kapatılan modüller (kiralama, santral, partner) menü düzeninde de görünmez
const MENU = ALL_MENU.filter((m) => !routeOff(m.href)).map((m) => (m.children ? { ...m, children: m.children.filter((c) => !routeOff(c.href.split("?")[0])) } : m));

export default async function MenuDuzeni() {
  await requirePerm("roles.manage");
  const layout = await getSetting<MenuOverride[] | null>("menu.layout", null);
  const by = new Map((layout ?? []).map((o) => [o.key, o]));
  const rows = MENU.map((m, i) => ({ m, o: by.get(m.key), order: by.get(m.key)?.order ?? 1000 + i })).sort((a, b) => a.order - b.order);
  const favs = rows.filter((r) => r.o?.favorite).sort((a, b) => (a.o?.favOrder ?? a.order) - (b.o?.favOrder ?? b.order));
  const parents = MENU.filter((m) => m.key !== "home");
  return (
    <>
      <PageHead title="Menü düzeni" sub="Soldaki menünün sırası, adları ve simgeleri firmadaki herkes için değişir. Kimin neyi göreceğini yine yetkiler belirler." />
      <KeepForm action={saveMenuLayout}>
        <Card title="Favoriler">
          {favs.length ? (
            <>
              <p className="small muted">Favoriler menünün en üstünde, burada verdiğiniz sırayla görünür.</p>
              <div className="inline" style={{ flexWrap: "wrap", gap: 12 }}>
                {favs.map((r, i) => (
                  <label key={r.m.key} className="inline small">
                    <input type="number" name={`favOrder_${r.m.key}`} defaultValue={i + 1} min={1} style={{ width: 56 }} /> {r.o?.label || r.m.label}
                  </label>
                ))}
              </div>
            </>
          ) : <p className="muted">Henüz favori yok. Aşağıda yıldız kutusunu işaretleyin; favoriler menünün en üstünde görünür.</p>}
        </Card>
        <Card title="Menüler">
          <p className="small muted">Satırları tutup sürükleyerek de sıralayabilirsiniz; sıra &quot;Kaydet&quot; ile geçerli olur.</p>
          <div className="tbl-wrap"><table>
            <thead><tr>{["Sıra", "Simge", "Varsayılan ad", "Görünen ad (boş = varsayılan)", "Yeri", "Favori", "Gizle", "Alt menüler", ""].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
            <DragRows>
              {rows.map(({ m, o }, i) => (
                <tr key={m.key} data-drag="1">
                  <td><span className="muted" style={{ cursor: "grab" }} title="Sürükle">⋮⋮</span> <input type="hidden" name="key" value={m.key} /><input type="number" name={`order_${m.key}`} defaultValue={i + 1} min={1} style={{ width: 56 }} /></td>
                  <td>
                    <select name={`icon_${m.key}`} defaultValue={o?.icon ?? DEFAULT_ICON[m.key]} aria-label="Simge">
                      {MENU_ICONS.map(([n, l]) => <option key={n} value={n}>{l}{n === DEFAULT_ICON[m.key] ? " (varsayılan)" : ""}</option>)}
                    </select>
                  </td>
                  <td>{m.label}</td>
                  <td><input name={`label_${m.key}`} defaultValue={o?.label ?? ""} placeholder={m.label} /></td>
                  <td>
                    {m.key === "settings" || m.key === "home" ? <span className="small muted">Ana menü</span> : (
                      <select name={`parent_${m.key}`} defaultValue={o?.parentKey ?? ""} aria-label="Altına taşı">
                        <option value="">Ana menü</option>
                        {parents.filter((p) => p.key !== m.key).map((p) => <option key={p.key} value={p.key}>Altına taşı: {by.get(p.key)?.label || p.label}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="c"><input type="checkbox" name={`fav_${m.key}`} defaultChecked={!!o?.favorite} aria-label="Favorilere ekle" /></td>
                  <td className="c">{m.key === "settings" ? <span className="small muted">—</span> : <input type="checkbox" name={`hidden_${m.key}`} defaultChecked={!!o?.hidden} aria-label="Herkesten gizle" />}</td>
                  <td className="small">
                    {m.children?.length ? (
                      <details>
                        <summary>{m.children.length} alt menü</summary>
                        {[...m.children].map((c, j) => ({ c, k: o?.kids?.find((x) => x.href === c.href), j })).sort((a, b) => (a.k?.order ?? 100 + a.j) - (b.k?.order ?? 100 + b.j)).map(({ c, k }, j) => (
                          <div key={c.href} className="inline" style={{ margin: "4px 0" }}>
                            <input type="hidden" name={`kid_${m.key}`} value={c.href} />
                            <input type="number" name={`kidOrder_${m.key}_${c.href}`} defaultValue={j + 1} min={1} style={{ width: 50 }} aria-label="Sıra" />
                            <input name={`kidLabel_${m.key}_${c.href}`} defaultValue={k?.label ?? ""} placeholder={c.label} style={{ width: 150 }} aria-label="Görünen ad" />
                            <label className="inline"><input type="checkbox" name={`kidHidden_${m.key}_${c.href}`} defaultChecked={k?.hidden ?? !!c.tabOnly} /> Gizle{c.tabOnly ? <span className="small muted"> (sekmede)</span> : null}</label>
                          </div>
                        ))}
                      </details>
                    ) : "—"}
                  </td>
                  <td><div className="actions">
                    <button className="sm" name="move" value={`${m.key}:up`} disabled={i === 0} title="Yukarı">↑</button>
                    <button className="sm" name="move" value={`${m.key}:down`} disabled={i === rows.length - 1} title="Aşağı">↓</button>
                  </div></td>
                </tr>
              ))}
            </DragRows>
          </table></div>
          <p className="small muted">Ayarlar menüsü gizlenemez ve taşınamaz, böylece düzen geri alınabilir. Başka menünün altına taşınan menü, o menünün açılır listesinde son sırada görünür; o menüyü göremeyen kullanıcıda yerinde kalır.</p>
          <div className="actions"><Submit className="primary">Kaydet</Submit></div>
        </Card>
      </KeepForm>
      <KeepForm action={resetMenuLayout} style={{ marginBottom: 14 }}><Submit confirm="Menü varsayılan sıraya, adlara ve simgelere dönsün mü?">Varsayılana dön</Submit></KeepForm>
    </>
  );
}
