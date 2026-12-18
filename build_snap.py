import os, json, re, sys, datetime

BASE = os.path.dirname(os.path.abspath(__file__))
VAULT = os.path.abspath(os.path.join(BASE, "..", ".."))   # shared-mind/
EX = os.path.join(BASE, "example")                        # example vault shipped in repo

def read(p):
    with open(p, encoding="utf-8", errors="replace") as f:
        return f.read()

SKIP = {"example", "_snap.json", "_snap_example.json", "_head.html", "_app.js", "_tail.html"}

def list_files(root):
    out = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in (".git", "node_modules")]
        for d in list(dirnames):
            if d in SKIP: dirnames.remove(d)
        for fn in filenames:
            if not (fn.endswith(".md") or fn.endswith(".json")):
                continue
            if fn in SKIP:
                continue
            p = os.path.join(dirpath, fn)
            rel = os.path.relpath(p, root).replace("\\", "/")
            out[rel] = read(p)
    return out

def build_edges(files):
    """Edges from [[wikilinks]] plus structural links (README index, project manifests)."""
    names = set(files.keys())
    by_base = {}
    for k in names:
        by_base.setdefault(os.path.basename(k), []).append(k)
    edges = []
    seen = set()
    def add(a, b):
        if not a or not b or a == b: return
        key = tuple(sorted([a, b]))
        if key in seen: return
        seen.add(key); edges.append({"source": key[0], "target": key[1]})
    # 1. wikilinks  [[target]] or [[target.md]]
    for rel, content in files.items():
        for m in re.findall(r"\[\[([^\]]+)\]\]", content):
            t = m.strip()
            if t in names:
                add(rel, t)
            elif t in by_base:
                add(rel, by_base[t][0])
            # bracketed connector terms that match a sibling file basename
            for base, paths in by_base.items():
                if base.lower().rstrip(".md") == t.lower().rstrip(".md") and t != os.path.basename(rel):
                    for pp in paths:
                        add(rel, pp)
    # 2. README index links to core docs
    readme = next((k for k in names if k.endswith("README.md") and k.count("/") == 0), None)
    if readme:
        for core in ("profile.md", "memories.md", "ideas.md"):
            for k in names:
                if k.endswith(core):
                    add(readme, k)
    # 3. project manifests <-> index + sibling README
    idx = next((k for k in names if k.endswith("index.json")), None)
    for k in names:
        if k.endswith("project.json"):
            if idx: add(k, idx)
            folder = os.path.dirname(k).replace("\\", "/")
            sib = folder + "/README.md"
            if sib in names: add(k, sib)
    if idx:
        for k in names:
            if k.endswith("project.json"):
                add(idx, k)
    return edges

def build_nodes(files, edges):
    """Derive graph nodes from files + edges. Nodes get kind + deterministic coords."""
    by_id = {}
    for rel in files:
        base = os.path.basename(rel)
        if rel.endswith("index.json"):
            kind = "index"
        elif rel.endswith("project.json"):
            kind = "project"
        else:
            kind = "doc"
        by_id[rel] = {"id": rel, "label": base.replace(".md","").replace(".json",""), "kind": kind}
    # attach degree
    deg = {}
    for e in edges:
        deg[e["source"]] = deg.get(e["source"], 0) + 1
        deg[e["target"]] = deg.get(e["target"], 0) + 1
    ids = list(by_id.keys())
    N = len(ids)
    for i, rel in enumerate(ids):
        a = (i / max(N,1)) * 2 * 3.14159265
        by_id[rel]["x"] = round(220 * (1 + 0.3 * (i % 3)) * ((-1)**i) * (0.7 + 0.3*((i*7)%3)/2), 1)
        by_id[rel]["y"] = round(160 * ((-1)**(i//3)) * (0.6 + 0.4*((i*5)%3)/2), 1)
        by_id[rel]["deg"] = deg.get(rel, 0)
    return list(by_id.values())

def snapshot(files):
    edges = build_edges(files)
    nodes = build_nodes(files, edges)
    return {
        "generated": datetime.datetime.now().isoformat(timespec="seconds"),
        "files": files,
        "nodes": nodes,
        "edges": edges,
    }

def build(mode="snap"):
    if mode == "example" or not os.path.isdir(VAULT) or not os.path.isdir(os.path.join(VAULT, "logs")):
        files = list_files(EX)
    else:
        files = list_files(VAULT)
    return snapshot(files)

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "auto"
    snap = build(mode)
    out = os.path.join(BASE, "_snap.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(snap, f)
    print("wrote", out, "files:", len(snap["files"]), "edges:", len(snap["edges"]))
