import { requirePerm } from "@/lib/auth";
import { getSetting } from "@/lib/settings";
import { MENU, type MenuOverride } from "@/lib/menu";
import { PageHead, Card, Table, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { resetMenuLayout, saveMenuLayout } from "@/app/actions/settings";

export default async function MenuDuzeni() {
  await requirePerm("roles.manage");
  const layout = await getSetting<MenuOverride[] | null>("menu.layout", null);
  const by = new Map((layout ?? []).map((o) => [o.key, o]));
  const rows = MENU.map((m, i) => ({ m, o: by.get(m.key), order: by.get(m.key)?.order ?? 1000 + i })).sort((a, b) => a.order - b.order);
  const favs = rows.filter((r) => r.o?.favorite);
  return (
    <>
      <PageHead title="Menü düzeni" sub="Soldaki menünün sırası ve adları firmadaki herkes için değişir. Kimin neyi göreceğini yine yetkiler belirler." />
      <Card title="Favoriler">
        {favs.length ? <p>{favs.map((r) => r.o?.label || r.m.label).join(" · ")}</p> : <p className="muted">Henüz favori yok. Aşağıda yıldız kutusunu işaretleyin; favoriler menünün en üstünde görünür.</p>}
      </Card>
      <form action={saveMenuLayout}>
        <Card title="Menüler">
          <Table head={["Sıra", "Varsayılan ad", "Görünen ad (boş = varsayılan)", "Favori", "Gizle", "Alt menüler", ""]}>
            {rows.map(({ m, o }, i) => (
              <tr key={m.key}>
                <td><input type="hidden" name="key" value={m.key} /><input type="number" name={`order_${m.key}`} defaultValue={i + 1} min={1} style={{ width: 64 }} /></td>
                <td>{m.label}</td>
                <td><input name={`label_${m.key}`} defaultValue={o?.label ?? ""} placeholder={m.label} /></td>
                <td className="c"><input type="checkbox" name={`fav_${m.key}`} defaultChecked={!!o?.favorite} aria-label="Favorilere ekle" /></td>
                <td className="c">{m.key === "settings" ? <span className="small muted">—</span> : <input type="checkbox" name={`hidden_${m.key}`} defaultChecked={!!o?.hidden} aria-label="Herkesten gizle" />}</td>
                <td className="small">{m.children?.length ? `${m.children.length} alt menü` : "—"}</td>
                <td className="actions">
                  <button className="sm" name="move" value={`${m.key}:up`} disabled={i === 0} title="Yukarı">↑</button>
                  <button className="sm" name="move" value={`${m.key}:down`} disabled={i === rows.length - 1} title="Aşağı">↓</button>
                </td>
              </tr>
            ))}
          </Table>
          <p className="small muted">Ayarlar menüsü gizlenemez, böylece düzen geri alınabilir.</p>
          <div className="actions"><Submit className="primary">Kaydet</Submit></div>
        </Card>
      </form>
      <form action={resetMenuLayout} style={{ marginBottom: 14 }}><Submit confirm="Menü varsayılan sıraya ve adlara dönsün mü?">Varsayılana dön</Submit></form>
      <Stub>Sonka'da sürükle-bırak, simge seçimi ve bir menüyü başka menünün altına taşıma da var. Kopyada sıra (yukarı / aşağı veya numara), ad, favori ve gizleme var; simge ve alt menü taşıma henüz yok.</Stub>
    </>
  );
}
