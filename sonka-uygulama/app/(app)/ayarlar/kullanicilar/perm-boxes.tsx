"use client";
import { useState } from "react";

type G = { title: string; perms: { key: string; label: string; desc?: string }[] };
type Preset = { id: string; name: string; perms: string[] };

/**
 * [MÜŞTERİ 2026-12-28] "tüm yetkileri koy checkbox şeklinde. teknisyen muhasebeci diye presetler olsun ama daha fazla
 * veya daha az seçilebilsin. kişi ayrımı da olsun": rol (hazır yetkiler) seçilince kutular o rolle dolar; kutu işaretli
 * = kişide var. Rolden farklı olan kutunun yanında "kişiye özel" yazar.
 */
export function PermBoxes({ groups, presets, roleId, checked, locked, lockedKeys }: { groups: G[]; presets: Preset[]; roleId: string; checked: string[]; locked: boolean; lockedKeys: string[] }) {
  const [rid, setRid] = useState(roleId);
  const [on, setOn] = useState(() => new Set(checked));
  const base = new Set(presets.find((p) => p.id === rid)?.perms ?? []);
  const lk = new Set(lockedKeys);
  const pick = (id: string) => {
    setRid(id);
    const next = new Set(presets.find((p) => p.id === id)?.perms ?? []);
    // Değiştirilemeyen (sizde olmayan) yetkiler olduğu gibi kalır
    for (const k of lk) { if (on.has(k)) next.add(k); else next.delete(k); }
    setOn(next);
  };
  const flip = (k: string) => setOn((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const special = (k: string) => on.has(k) !== base.has(k);
  const total = groups.flatMap((g) => g.perms).filter((p) => special(p.key)).length;
  return (
    <>
      <input type="hidden" name="preset" value={rid} />
      {[...on].map((k) => <input key={k} type="hidden" name="perm" value={k} />)}
      <label className="f" style={{ maxWidth: 360 }}>
        Rol (hazır yetkiler)
        <select value={rid} onChange={(e) => pick(e.target.value)} disabled={locked}>
          {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <p className="small muted">Rol seçince kutular o rolün yetkileriyle dolar; sonra kutuları istediğiniz gibi işaretleyin.{total ? ` Bu kişide rolünden farklı ${total} yetki var.` : ""}</p>
      {groups.map((g) => {
        const n = g.perms.filter((p) => on.has(p.key)).length;
        const sp = g.perms.filter((p) => special(p.key)).length;
        return (
          <details key={g.title} className="perm-group" open={sp > 0}>
            <summary>{g.title} <span className="small muted">· {n} / {g.perms.length}{sp ? ` · ${sp} kişiye özel` : ""}</span></summary>
            <table className="perm-boxes">
              <tbody>
                {g.perms.map((p) => (
                  <tr key={p.key}>
                    <td className="pb-box">
                      <input type="checkbox" checked={on.has(p.key)} onChange={() => flip(p.key)} disabled={locked || lk.has(p.key)} aria-label={p.label} id={`pb_${p.key}`} />
                    </td>
                    <td>
                      <label htmlFor={`pb_${p.key}`}><b>{p.label}</b></label>
                      {special(p.key) ? <span className="small muted"> · kişiye özel</span> : null}
                      {p.desc ? <div className="small muted">{p.desc}</div> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        );
      })}
    </>
  );
}
