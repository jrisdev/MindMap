#!/usr/bin/env python3
"""vault_sync.py - bakes shared-mind/*.md + projects/*.json into mindview.html.

Usage:  python vault_sync.py            # rebuild snapshot
        python vault_sync.py --serve    # rebuild, then serve on :8765 (live reads)
"""
import datetime, json, os, re, shutil, sys, webbrowser

VAULT = os.path.dirname(os.path.abspath(__file__))
DOC = ["README.md", "profile.md", "memories.md", "ideas.md"]
MINDVIEW = os.path.join(VAULT, "mindview.html")
PROJECTS = os.path.join(VAULT, "projects")
PLACEHOLDER = "__SNAP__"


def read(path):
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read()
    except OSError:
        return ""


def collect():
    files = {}
    for name in DOC:
        p = os.path.join(VAULT, name)
        if os.path.exists(p):
            files[name] = read(p)
    for other in sorted(os.listdir(VAULT)) if os.path.isdir(VAULT) else []:
        if other.endswith(".md") and other not in DOC and not other.startswith("_"):
            files[other] = read(os.path.join(VAULT, other))
    if os.path.isdir(PROJECTS):
        for f in sorted(os.listdir(PROJECTS)):
            if f.endswith(".json") and f != "index.json":
                files["projects/" + f] = read(os.path.join(PROJECTS, f))
    return files


def build():
    src = open(MINDVIEW, encoding="utf-8").read()
    snap = {"generated": datetime.datetime.now().isoformat(timespec="seconds"), "files": collect()}
    blob = json.dumps(snap, ensure_ascii=False).replace("</script>", "<\\/script>")
    if PLACEHOLDER in src:
        html = src.replace(PLACEHOLDER, blob)
    else:
        head, sep, _ = src.partition('<script id="snap" type="application/json">')
        _, sep2, tail = _.partition("</script>")
        html = head + sep + blob + sep2 + tail
    with open(MINDVIEW, "w", encoding="utf-8") as fh:
        fh.write(html)
    print(f"snapshot written: {len(snap['files'])} files -> {MINDVIEW}")


def serve(port=8765):
    import functools, http.server
    os.chdir(VAULT)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    url = f"http://127.0.0.1:{port}/mindview.html"
    print(f"serving {VAULT} at {url}")
    webbrowser.open(url)
    srv.serve_forever()


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        serve()
    else:
        webbrowser.open(shlib_url := ("file:///" + MINDVIEW.replace("\\", "/").replace(":", "", 1)))
