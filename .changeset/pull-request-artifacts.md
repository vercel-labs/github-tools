---
'@github-tools/sdk': minor
'@github-tools/eve-extension': minor
---

Add tools for [pull request artifacts](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts), the GitHub.com public preview that attaches Markdown or HTML reports to a pull request, each tied to the commit it describes:

- `listPullRequestArtifacts` lists a pull request's artifacts for its head commit (default), another commit, or `all`. It returns `bodyBytes` instead of bodies, since GitHub returns every full body in the list.
- `getPullRequestArtifact` reads one artifact by number, with the body capped at `maxChars` (default 20,000, `truncated` when cut) and a page of its versions, each with the commit it describes.
- `publishPullRequestArtifact` creates or updates your artifact by name on an open pull request and returns its URL. It ties the version to the current head unless you pass `commitSha`, and publishes nothing when the pull request is closed or its head or base no longer match `commitSha` or `baseSha`. Bodies over 3 MB are refused before any request, since GitHub's preview storage fails a little above 4 MB.
- `deletePullRequestArtifact` deletes an artifact and all its versions.

`pr-author` gets `listPullRequestArtifacts` and `publishPullRequestArtifact`, `code-review` and `repo-explorer` get the two read tools, and `maintainer` gets all four. They use the Pull requests permission (`pull_requests:read` and `pull_requests:write` with Vercel Connect) and work with installation tokens. `publishPullRequestArtifact` joins the tools `requireApproval: 'auto'` evaluates.

When a repository or token has no preview access, the tools fail with `github_tools.PULL_REQUEST_ARTIFACTS_UNAVAILABLE`, which tells the model to carry on without artifacts. A refused publish fails with `PULL_REQUEST_ARTIFACT_STALE` or `PULL_REQUEST_ARTIFACT_TOO_LARGE`, and a version GitHub saved against another commit fails with `PULL_REQUEST_ARTIFACT_UNVERIFIED`. Publishing and deleting are not retried automatically. `getPullRequest` now also returns `baseSha`, to pass as `baseSha` when publishing.

In the eve extension, a published artifact is labeled "Published pull request artifact on owner/repo#12".
