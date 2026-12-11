---
"@github-tools/sdk": patch
"@github-tools/eve-extension": patch
---

`guardrails.branches` now covers changing a pull request's base branch. `updatePullRequest` with a `base` that doesn't match fails with `github_tools.GUARDRAIL_BLOCKED` before any request reaches GitHub. Before, an agent limited to `agent/*` could enable auto-merge on a pull request into an `agent/*` branch, then retarget it to `main`, where GitHub kept auto-merge enabled and merged it without the merge check.
