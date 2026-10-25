"""Wolvox 9 ERP iç yapı sorgulama aracı (werp.exe DFM kaynakları + WOLVOX.FDB şeması + script API).

Kullanım:
  python wv.py formlar <kelime>        Form sınıfı veya başlığında geçen formları listele
  python wv.py form <FORM_SINIFI>      Formun özeti: olaylar, toolbar/butonlar, grid'ler, action'lar, dataset'ler
  python wv.py grid <FORM_SINIFI>      Formdaki grid'lerin tüm sütunları ve olayları
  python wv.py formctl <FORM>          Formun hedeflenebilir kontrol haritası: toolbar/konteyner/grid/dataset/action (nereye ekleme yapılır)
  python wv.py tablo <TABLO>           Tablo alanları, PK/index, ilişkiler, onu yazan unit'ler, onu sorgulayan formlar
  python wv.py ara <kelime>            Tablo/alan/form/başlık/API içinde ara
  python wv.py api [kelime|kategori]   Script API fonksiyon imzaları
"""
import json, os, re, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
_cache = {}


def load(name):
    if name not in _cache:
        with open(os.path.join(D, name), encoding="utf-8") as f:
            _cache[name] = json.load(f)
    return _cache[name]


def find_form(name):
    F = load("formlar.json")
    if name in F:
        return name, F[name]
    up = name.upper()
    for k in F:
        if k.upper() == up or k.upper() == "T" + up:
            return k, F[k]
    cands = [k for k in F if up in k.upper()]
    if len(cands) == 1:
        return cands[0], F[cands[0]]
    sys.exit(f"Form bulunamadı: {name}. Adaylar: {', '.join(cands[:30])}")


def cmd_formlar(q):
    q = q.lower()
    for k, f in sorted(load("formlar.json").items()):
        cap = f.get("caption") or ""
        if q in k.lower() or q in cap.lower():
            print(f"{k:40} {cap!r}  grid={len(f.get('grids', []))} toolbar={len(f.get('toolbars', []))} dataset={len(f.get('datasets', []))}")


def cmd_form(name):
    k, f = find_form(name)
    print(f"# {k}  caption={f.get('caption')!r}")
    if f.get("events"):
        print("Form olayları:", f["events"])
    for t in f.get("toolbars", []):
        print(f"\n[TOOLBAR] {t['name']} (parent={t['parent']})")
        for b in t["buttons"]:
            print(f"   - {b['name']} <{b.get('caption') or ''}> action={b.get('action')} onclick={b.get('onclick')} style={b.get('style')}")
    for g in f.get("grids", []):
        print(f"\n[GRID] {g['name']} ({g['class']}) parent={g['parent']} DataSource={g.get('datasource')} -> DataSet={f.get('datasources', {}).get(g.get('datasource'))} "
              f"sütun={len(g.get('columns', []))} readonly={g.get('readonly')}")
        if g.get("events"):
            print("   olaylar:", g["events"])
    if f.get("buttons"):
        print("\n[BUTONLAR]")
        for b in f["buttons"]:
            print(f"   - {b['name']} ({b['class']}) <{b.get('caption') or ''}> parent={b['parent']} onclick={b.get('onclick')} action={b.get('action')}")
    if f.get("actions"):
        print("\n[ACTIONS]", ", ".join(f"{a['name']}<{a.get('caption')}>" + (f"[{a['shortcut']}]" if a.get("shortcut") else "") for a in f["actions"]))
    for ds in f.get("datasets", []):
        sql = (ds.get("sql") or "").replace("\n", " ").strip()
        print(f"\n[DATASET] {ds['name']} ({ds['class']}) SQL: {sql[:300]}{'…' if len(sql) > 300 else ''}")
        if ds.get("events"):
            print("   olaylar:", ds["events"])
    if f.get("datasources"):
        print("\n[DATASOURCE -> DATASET]", f["datasources"])
    if f.get("dbcontrols"):
        print(f"\n[VERİ ALANLI KONTROLLER] {len(f['dbcontrols'])} adet; örnek:", f["dbcontrols"][:15])
    if f.get("tabs"):
        print("\n[SEKMELER]", [f"{t[0]}<{t[2]}>" for t in f["tabs"]])


def cmd_grid(name):
    k, f = find_form(name)
    for g in f.get("grids", []):
        print(f"[GRID] {k}.{g['name']} DataSource={g.get('datasource')} DataSet={f.get('datasources', {}).get(g.get('datasource'))} options={g.get('options')}")
        print("   olaylar:", g.get("events"))
        for fld, cap, w in g.get("columns", []):
            print(f"   {fld:28} {cap!r:30} width={w}")


def cmd_tablo(name):
    S = load("wolvox_sema.json")["tables"]
    t = name.upper()
    src = "WOLVOX.FDB"
    if t not in S:
        S2 = load("sirket_sema.json")["tables"]
        if t in S2:
            S, src = S2, "SIRKET.FDB"
        else:
            sys.exit(f"Tablo yok: {t}. Benzerleri: {[x for x in S if t in x][:30]}")
    d = S[t]
    print(f"# {t} ({src})  PK={d.get('pk')}  demo satır={d.get('rows')}")
    for c in d["columns"]:
        extra = " NOT NULL" if c.get("not_null") else ""
        extra += f" DEFAULT {c['default']}" if c.get("default") else ""
        extra += f" COMPUTED {c['computed'][:60]}" if c.get("computed") else ""
        print(f"   {c['name']:32} {c['type']}{extra}")
    if d.get("indexes"):
        print("Index:", [(i["name"], i["cols"], "UNIQUE" if i["unique"] else "") for i in d["indexes"]])
    rel = load("iliskiler.json")
    up = [r for r in rel if r["child"] == t]
    down = [r for r in rel if r["parent"] == t]
    if up:
        print("Bağlandığı (gözlenen JOIN):", [f"{r['child_col']} -> {r['parent']}.{r['parent_col']} ({r['seen']}x)" for r in up])
    if down:
        print("Ona bağlananlar:", [f"{r['child']}.{r['child_col']} ({r['seen']}x)" for r in down])
    w = load("tablo_yazanlar.json").get(t)
    if w:
        print("Kodda yazan unit'ler:", w)
    trg = {n: x for n, x in load("wolvox_sema.json")["triggers"].items() if x["table"] == t}
    if trg:
        print("Trigger:", list(trg))
    users = []
    rx = re.compile(r"\b(FROM|JOIN|UPDATE|INTO)\s+" + re.escape(t) + r"\b", re.I)
    for fk, f in load("formlar.json").items():
        for ds in f.get("datasets", []):
            if ds.get("sql") and rx.search(ds["sql"]):
                users.append(f"{fk}.{ds['name']}")
    if users:
        print(f"Sorgulayan form dataset'leri ({len(users)}):", users[:40])


def cmd_ara(q):
    ql = q.lower()
    S = load("wolvox_sema.json")["tables"]
    print("Tablolar:", [t for t in S if ql in t.lower()][:50])
    cols = [f"{t}.{c['name']}" for t, d in S.items() for c in d["columns"] if ql in c["name"].lower()]
    print(f"Alanlar ({len(cols)}):", cols[:60])
    F = load("formlar.json")
    print("Formlar:", [f"{k}<{f.get('caption')}>" for k, f in F.items() if ql in k.lower() or ql in (f.get("caption") or "").lower()][:40])
    hits = []
    for k, f in F.items():
        for coll in ("buttons", "actions"):
            for b in f.get(coll, []):
                if ql in (b.get("caption") or "").lower():
                    hits.append(f"{k}.{b['name']}<{b.get('caption')}>")
        for m in f.get("menus", []):
            if ql in (m[2] or "").lower():
                hits.append(f"{k}.{m[0]}<{m[2]}> (menü)")
    print(f"Buton/Action/Menü başlıkları ({len(hits)}):", hits[:50])
    print("API:", [a["name"] for a in load("script_api.json") if ql in a["decl"].lower()][:40])


def cmd_formctl(name):
    """forms_controls.json'dan formun hedeflenebilir kontrol haritası (konteynerler dahil)."""
    FC = load("forms_controls.json")
    up = name.upper()
    key = None
    if name in FC:
        key = name
    else:
        cands = [k for k in FC if up == k.upper() or up == k.upper().lstrip("T") or up in k.upper()]
        if len(cands) == 1:
            key = cands[0]
        elif cands:
            sys.exit(f"Birden fazla aday: {', '.join(cands[:30])}")
        else:
            sys.exit(f"Form bulunamadı: {name}")
    v = FC[key]
    print(f"# {key}  ({v.get('form_class')})")
    print("Toolbar'lar:", v.get("toolbars"))
    print("Konteynerler (buton/panel koyulacak yerler):")
    for c in v.get("containers", []):
        print(f"   {c['name']:28} {c['class']}")
    print("Grid'ler:", v.get("grids"))
    print("Dataset'ler (calc alan için):")
    for d in v.get("datasets", []):
        print(f"   {d['name']:22} {d['class']}  alan={len(d['fields'])}")
    print("Action'lar:", v.get("actions"))
    if v.get("buttons"):
        print(f"Butonlar ({len(v['buttons'])}):", [b["name"] for b in v["buttons"]][:40])


def cmd_api(q=None):
    api = load("script_api.json")
    cur = None
    for a in sorted(api, key=lambda a: (a["category"], a["name"])):
        if q and q.lower() not in a["decl"].lower() and q.lower() not in a["category"].lower():
            continue
        if a["category"] != cur:
            cur = a["category"]
            print(f"\n## {cur}")
        print("  " + a["decl"])


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(0)
    c, args = sys.argv[1], sys.argv[2:]
    {"formlar": cmd_formlar, "form": cmd_form, "grid": cmd_grid, "tablo": cmd_tablo, "ara": cmd_ara, "api": cmd_api, "formctl": cmd_formctl}[c](*args)
