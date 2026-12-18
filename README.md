# MindView

**A knowledge vault you can *see*.** One HTML file. Zero dependencies. Zero build step.
MindView renders any folder of plain markdown as a living force-directed graph,
with a hand-written markdown renderer, instant ranked search, and an
Obsidian-compatible `[[wikilink]]` resolver — all in pure HTML/CSS/JS.

![Graph View](screenshots/01_graph_view.png)

&nbsp;

![Search Results](screenshots/02_search_results.png)

&nbsp;

![Reader View](screenshots/03_reader_view.png)

## What it does

- **Force-directed vault graph** — every markdown file and JSON manifest becomes a node; `[[wikilinks]]` become edges. A from-scratch physics simulation (repulsion + spring attraction + centering) runs on canvas. No D3, no vis.js — the layout engine is plain vector math you can read in one sitting.
- **Category-aware visual language** — nodes are solid diamonds colored by kind (projects, ideas, profile, memories, indexes), classified automatically from file path and manifest data. Connections glow on hover so the shape of your knowledge becomes legible at a glance.
- **Ranked full-text search** — every keystroke scores every document: exact matches and match density outrank casual mentions, with highlighted snippets and per-file match counts. A hand-rolled scoring algorithm, no index server.
- **In-document search** — once a file is open, search re-scans that document and wraps every hit in a `<mark>` without re-parsing or re-rendering anything.
- **Built-in markdown renderer** — headings, lists, bold/italic, inline code, code blocks, and wikilink resolution, parsed in a single pass. Your vault stays plain Obsidian-compatible markdown — no proprietary format.
- **Reader view with wikilink navigation** — documents render with working `[[links]]`, so you traverse the vault the way you think through it.

## Why it's built this way

- **Everything is one file.** `mindview.html` contains the UI, the physics, the markdown parser, and the search engine. Double-click it and it runs — from `file://`, offline, forever. No server, no node_modules, no framework.
- **Data is baked, not fetched.** A small Bun script (`build_snap.js`) walks the vault, extracts wikilink edges, and embeds the snapshot into the HTML as JSON. The page needs no `fetch()` at all. Prefer live mode? `bun build_snap.js --serve` spins up a dev server so edits appear without a rebuild.
- **The vault is yours.** Plain markdown, Obsidian-compatible, owned by you. MindView is a lens on your files — delete it and nothing in the vault breaks.

## Try it

Download the repo, open `mindview.html` in any browser. That's the install process. The sample vault renders instantly; point it at your own folder with `bun build_snap.js` when you're ready.

## Structure

- `mindview.html` — the entire application (graph physics, markdown renderer, search, reader)
- `build_snap.js` — Bun build tool: bakes the vault snapshot into the HTML; `--serve` for live dev mode
- `data/` — sample vault (ships so you can open the file and see it work immediately)

## Status

Actively developed. Part of the shared-mind knowledge infrastructure.
