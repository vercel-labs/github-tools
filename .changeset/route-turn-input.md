---
"@github-tools/eve-extension": patch
---

`preset: 'auto'` with `evaluation.scope: 'turn'` now routes each turn from that turn's message on eve 1.13 and later. eve 1.13 runs dynamic tools at the start of a turn before the new message reaches the history, so the extension kept the previous turn's tools for the whole turn. Routing now reads the message from `ctx.turn.input` when the history doesn't include it yet.
