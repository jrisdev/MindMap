# Shared Mind — Index

A persistent memory vault for human–AI collaboration. Plain markdown,
Obsidian-compatible, owned entirely by the human — nothing is locked inside
the model's context window.

## Structure
- [[profile]] — who the user is, how they work, what they care about.
  Updated as things come up. Start here for context.
- [[ideas]] — experiments, sparks, and project candidates. Things worth
  exploring when time allows.
- [[memories]] — dated log of notable moments and decisions. The audit
  trail behind every pivot and choice.
- `projects/` — one folder per project, each with a `project.json` manifest.

## Key projects
- [[mindview]] — zero-dependency dashboard that renders this vault as an
  interactive graph. Single HTML file, works offline from `file://`.
- [[fateful]] — personal operating system built on triangles symbolizing
  hierarchy, growth, and transformation. Evolved from a tarot app through
  deliberate iteration.

## How this works
1. In-session memory tools store short key-value facts — quick preferences.
   That layer is NOT a vault.
2. This folder is the deep layer: real files, real structure, readable,
   editable, and portable. An AI reads it at the start of every session,
   so continuity survives across conversations.
3. Point Obsidian at this folder and it just works. Markdown is markdown.
4. Wikilinks (`[[target]]`) connect documents naturally. The graph view in
   [[mindview]] visualizes these connections.

## Ground rules
- The AI only writes here what is actually true or actually stated.
- Uncertain memories are marked `(uncertain)` rather than dressed up.
- Everything is editable. It's the user's disk.
- Commit and push after every change. No batching.
