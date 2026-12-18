# Ideas & Experiments

*Open sparks. Promote to a project folder when they earn it.*

## Active experiments

### Quantization comparison
- [ ] Compare IQ4_XS vs Q5_K_M vs Q8_0 on a fixed probe set
- **Why:** The [[profile]] notes a preference for measurable signals over vibes.
  This experiment gives concrete before/after data instead of opinion.
- **Status:** Paused per [[memories]] 2026-12-17 — deprioritized behind
  [[mindview]] improvements, but still open.

### Refusal behavior probe
- [ ] Build a 50-prompt set that measures when the model says no
- **Why:** Cheap guardrail before any fine-tuning or system prompt changes.
  Related to the working style described in [[profile]]: small, reversible
  tests before big changes.
- **Status:** Not started. Idea logged 2026-12-16.

### Local dev server for live reload
- [ ] A tiny HTTP server so `fetch()` works and the page auto-refreshes
- **Why:** [[mindview]] currently runs from `file://` which blocks fetch().
  A minimal server unlocks live editing without adding dependencies to the
  shipped artifact.
- **Status:** Explored briefly 2026-12-18. Deferred — the single-file
  constraint is a feature, not a bug.

## Project ideas (not yet started)

### Fateful v4 — Triangle OS refinements
- The [[fateful]] project shed its card system and became a triangle-based
  personal operating system. Next iteration ideas:
  - Automated daily check-in that feeds into the vault
  - Visual progress tracking across triangle states
  - Export to printable artifact for offline use
- See [[memories]] 2026-12-17 for the full evolution history.

### MindView mobile view
- [[mindview]] graph view works on desktop but breaks on narrow viewports.
  Need a simplified mobile layout: list view instead of graph, tap-to-expand
  nodes, swipe navigation between docs.
- Tied to the [[shared-mind-index]] structure — the vault should be
  readable anywhere, not just at a desk.

### Vault backup automation
- Daily git commit + push for the vault. Currently manual. Should be
  automatic on every file change, matching the commit-at-every-step
  workflow in [[profile]].
- Would also enable rolling back to any point in the vault's history.

## Retired ideas
- ~~Chat UI wrapper~~ — Obsidian already does this. See [[memories]]
  2026-12-10 for why custom chat was rejected.
- ~~Database backend~~ — Conflicts with the plain-files preference
  documented in [[profile]]. Markdown is the database.
