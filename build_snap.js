// build_snap.js — bun build tool: bakes the data vault into mindview.html
//
// Usage:
//   bun build_snap.js            rebuild the embedded <script id="snap"> snapshot
//   bun build_snap.js --serve   build, then serve the repo so live fetch() works
//
// The snapshot embeds every .md/.json file under data/ plus a graph (nodes +
// wikilink edges) so mindview.html still works from file:// with no server.

import { $ } from "bun";

const VAULT = "data";
const HTML = "mindview.html";
const SNAP_ID = '<script id="snap" type="application/json">';

async function listFiles(dir) {
  const glob = new Bun.Glob("**/*.{md,json}");
  const out = {};
  for await (const rel of glob.scan({ cwd: dir })) {
    out[rel.replace(/\\/g, "/")] = await Bun.file(dir + "/" + rel).text();
  }
  return out;
}

// [[target]] or [[target|label]] — resolved against file stems, Obsidian-style
function wikilinkEdges(files) {
  const resolve = t => {
    t = t.trim().toLowerCase();
    for (const k of Object.keys(files)) {
      const stem = k.split("/").pop();
      const name = stem.endsWith(".md") ? stem.slice(0, -3) : stem;
      if (name.toLowerCase() === t) return k;
    }
    return null;
  };
  const edges = new Set();
  for (const [src, content] of Object.entries(files)) {
    for (const m of content.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)) {
      const tgt = resolve(m[1]);
      if (tgt && tgt !== src) edges.add([src, tgt].sort().join("\u0000"));
    }
  }
  return [...edges].map(e => {
    const [source, target] = e.split("\u0000");
    return { source, target };
  });
}

function kindOf(k) {
  if (k.endsWith("project.json")) return "project";
  if (k.endsWith("index.json")) return "index";
  return "doc";
}

// Single source of truth for a node's label: the document's own title.
// markdown -> first H1 line; JSON -> "title" field. Falls back to the stem.
function titleOf(k, content) {
  if (k.endsWith(".json")) {
    try {
      const p = JSON.parse(content);
      if (typeof p.title === "string" && p.title.trim()) return p.title.trim();
    } catch {}
    return null;
  }
  const m = content.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : null;
}

export async function build() {
  const files = await listFiles(VAULT);
  const ids = Object.keys(files).sort();
  const edges = wikilinkEdges(files);

  const deg = Object.fromEntries(ids.map(k => [k, 0]));
  for (const { source, target } of edges) { deg[source]++; deg[target]++; }

  // deterministic ring layout so file:// and live mode render identically
  const nodes = ids.map((k, i) => {
    const a = (2 * Math.PI * i) / ids.length;
    const stem = k.split("/").pop();
    return {
      id: k,
      label: titleOf(k, files[k]) || (stem.endsWith(".md") ? stem.slice(0, -3) : stem),
      kind: kindOf(k),
      x: +(352 * Math.cos(a)).toFixed(1),
      y: +(240 * Math.sin(a)).toFixed(1),
      deg: deg[k],
    };
  });

  const snap = JSON.stringify({
    generated: new Date().toISOString().slice(0, 19),
    root: VAULT,
    files,
    nodes,
    edges,
  });

  const html = await Bun.file(HTML).text();
  const open = html.indexOf(SNAP_ID);
  if (open === -1) throw new Error("snap script tag not found in " + HTML);
  const bodyStart = open + SNAP_ID.length;
  const close = html.indexOf("</script>", bodyStart);
  const out = html.slice(0, bodyStart) + snap + html.slice(close);
  await Bun.write(HTML, out);

  console.log("snapshot baked:", ids.length, "files,", edges.length, "edges");
}

if (import.meta.main) {
  await build();
  if (process.argv.includes("--serve")) {
    Bun.serve({
      port: 8037,
      async fetch(req) {
        const url = new URL(req.url).pathname.replace(/^\/+/, "") || HTML;
        const f = Bun.file(url);
        if (await f.exists()) return new Response(f);
        return new Response("not found", { status: 404 });
      },
    });
    console.log("live mode: http://localhost:8037/mindview.html");
  }
}
