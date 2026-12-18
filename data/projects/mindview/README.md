# MindView

A zero-dependency, single-file dashboard for exploring a personal knowledge vault.

## Overview

MindView turns a folder of plain markdown files into an interactive 2D graph:
nodes float in space, connected by lines where documents cross-reference each
other through wikilinks. The [[shared-mind-index]] explains the vault structure;
this project renders it visually.

A fuzzy search bar returns matching tiles in real time. Clicking a node opens
its page with full markdown rendering. The graph updates automatically when
new wikilinks are added to any document.

One HTML file, no build step, no dependencies — works offline from `file://`
via an embedded snapshot, or live via `fetch()` against a local server.

## Why it exists

The [[profile]] documents a preference for local-first, plain-file workflows.
Databases and cloud services break that model. MindView respects it: your
knowledge lives in markdown on your disk, and this tool just makes it visible.

See [[memories]] 2026-12-10 for how the project started and why the graph
view was chosen over a simple file browser.

## Structure

- `mindview.html` — the entire application (graph, markdown renderer, search)
- `vault_sync.py` — rebuilds the embedded snapshot and serves the vault live
- `example/` — sample vault files demonstrating wikilink connections

## Related work

- [[fateful]] — another project that evolved through deliberate iteration.
  The triangle-based OS shares MindView's philosophy: artifacts over abstractions.
- The [[ideas]] file tracks experiments that might someday become projects.

## Status

Actively developed. Part of the shared-mind knowledge infrastructure.
