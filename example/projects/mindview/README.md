# MindView

A zero-dependency, single-file dashboard for exploring a personal knowledge vault.

## Overview

MindView turns a folder of plain markdown files into an interactive 2D graph:
nodes float in space, connected by lines where [[profile.md]], [[memories.md]],
and [[ideas.md]] cross-reference each other. A fuzzy search bar returns
matching tiles in real time. Clicking a node opens its page.

One HTML file, no build step, no dependencies — works offline from `file://`
via an embedded snapshot, or live via `fetch()` against a local server.

## Structure

- `mindview.html` — the entire application (graph, markdown renderer, search)
- `vault_sync.py` — rebuilds the embedded snapshot and serves the vault live

## Status

Actively developed. Part of the shared-mind knowledge infrastructure.
