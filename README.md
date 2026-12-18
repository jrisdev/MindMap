# MindView

A zero-dependency, single-file dashboard for exploring a personal knowledge vault.

![Graph View](screenshots/01_graph_view.png)

&nbsp;

![Search Results](screenshots/02_search_results.png)

## Overview

MindView turns a folder of plain markdown files into a browsable GUI:
per-file navigation, a built-in markdown renderer, fuzzy full-text search with
instant results, and a project view driven by JSON manifests. One HTML file,
no build step, no dependencies — works offline from `file://` via an embedded
snapshot, or live via `fetch()` against a local server.

## Structure

- `mindview.html` — the entire application (UI, markdown renderer, search)
- `build_snap.js` — bun build tool that generates the embedded snapshot; `bun build_snap.js --serve` runs the vault live

## Data

The repo ships with a `data/` folder containing sample vault nodes.
Public visitors can download the repo and open `mindview.html` directly to
see the graph render with sample nodes and connections.

## Status

Actively developed. Part of the shared-mind knowledge infrastructure.
