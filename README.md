# MindView

A zero-dependency, single-file dashboard for exploring a personal knowledge vault.

![Graph View](docs/01_graph_view.png)
![Search Results](docs/02_search_results.png)
![Reader View](docs/03_reader_view.png)

## Overview

MindView turns a folder of plain markdown files into a browsable GUI:
per-file navigation, a built-in markdown renderer, fuzzy full-text search with
instant results, and a project view driven by JSON manifests. One HTML file,
no build step, no dependencies — works offline from `file://` via an embedded
snapshot, or live via `fetch()` against a local server.

## Structure

- `mindview.html` — the entire application (UI, markdown renderer, search)
- `vault_sync.py` — rebuilds the embedded snapshot and serves the vault live
- `build_snap.py` — generates the embedded snapshot for the example vault

## Example Data

The repo ships with an `example/` folder containing dummy vault data.
Public visitors can download the repo and open `mindview.html` directly to
see the graph render with example nodes and connections.

## Status

Actively developed. Part of the shared-mind knowledge infrastructure.
