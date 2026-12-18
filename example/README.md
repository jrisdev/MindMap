# Shared Mind — Index

A persistent memory vault for human–AI collaboration. Plain markdown,
Obsidian-compatible, owned entirely by the human — nothing is locked inside
the model's context window.

## Structure
- `profile.md` — what the AI knows about the user. Updated as things come up.
- `ideas.md` — projects, experiments, sparks. Things to explore.
- `memories.md` — dated log of notable moments and decisions.
- `projects/` — one folder per project, each with a `project.json` manifest.

## How this works
1. In-session memory tools store short key-value facts — quick preferences.
   That layer is NOT a vault.
2. This folder is the deep layer: real files, real structure, readable,
   editable, and portable. An AI reads it at the start of every session,
   so continuity survives across conversations.
3. Point Obsidian at this folder and it just works. Markdown is markdown.
4. `projects/mindview/` contains MindView, a zero-dependency single-file
   dashboard that renders this vault as an interactive graph.

## Ground rules
- The AI only writes here what is actually true or actually stated.
- Uncertain memories are marked `(uncertain)` rather than dressed up.
- Everything is editable. It's the user's disk.
