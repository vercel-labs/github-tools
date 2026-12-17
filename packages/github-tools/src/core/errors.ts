import { defineErrorCatalog, EvlogError } from 'evlog'
import { formatRateLimitSuffix, type GithubRateLimit } from './rate-limit'

/**
 * Structured error catalog for every failure the SDK can surface to a model
 * or a consumer. Each entry carries `why` (technical cause) and `fix`
 * (actionable remedy) so agents can recover instead of guessing — a bare
 * "Not authorized" reads as "the repo is private" to a model; the catalog
 * version names the real cause.
 */
export const githubToolsErrors = defineErrorCatalog('github_tools', {
  TOKEN_REQUIRED: {
    status: 401,
    message: 'GitHub token is required. Pass it as `token` or set the GITHUB_TOKEN environment variable.',
    why: 'No token string, async token provider, or GITHUB_TOKEN environment variable was available when the tool resolved its GitHub credentials.',
    fix: 'Pass `token` (a PAT string or async provider) when creating the tools, set GITHUB_TOKEN, or configure a Vercel Connect `connector`.',
    link: 'https://github-tools.com/auth',
  },
  OIDC_TOKEN_EXPIRED: {
    status: 401,
    message: ({ expiredAt }: { expiredAt: string }) =>
      `VERCEL_OIDC_TOKEN expired at ${expiredAt}; Vercel Connect would reject it, so no GitHub request was made.`,
    why: 'The SDK pins the VERCEL_OIDC_TOKEN environment token when it is set (skipping @vercel/oidc\'s project-root walk, which fails inside eve/workflow snapshots), so an expired env token is never refreshed automatically.',
    fix: 'Locally: run `vercel env pull` to refresh .env.local. On Vercel: deployments inject a fresh token — check nothing overrides VERCEL_OIDC_TOKEN with a stale value.',
    link: 'https://github-tools.com/auth#expired-oidc-tokens',
  },
  CONNECT_NOT_AUTHORIZED: {
    status: 403,
    message: ({ detail }: { detail: string }) =>
      `Vercel Connect refused to mint a GitHub token: ${detail}`,
    why: 'Connect rejected the identity of the calling process (the Vercel OIDC token), not the GitHub permissions — the request never reached GitHub.',
    fix: 'Refresh the OIDC token (`vercel env pull` locally) and check the connector is linked to the Vercel project this code runs in.',
    link: 'https://github-tools.com/auth#create-a-github-connector',
  },
  CONNECT_USER_NOT_CONNECTED: {
    status: 401,
    message: ({ subjectId }: { subjectId: string }) =>
      `No active GitHub connection for user "${subjectId}".`,
    why: 'The Connect token was requested with a user subject, but that user has not connected their GitHub account to this connector (or revoked the authorization).',
    fix: 'Have the user connect their GitHub account (e.g. from the integrations panel), then retry.',
    link: 'https://github-tools.com/auth#per-user-tokens',
  },
  CONNECT_INSTALLATION_REQUIRED: {
    status: 401,
    message: ({ detail, owner }: { detail: string, owner?: string }) =>
      owner
        ? `The connector's GitHub App is not installed on ${owner}: ${detail}`
        : `The Connect connector has no usable GitHub App installation: ${detail}`,
    why: 'The connector exists but its GitHub App is not installed on the target org or user account, so Connect cannot mint a token for it.',
    fix: 'Install the connector\'s GitHub App on the org or account named in the message (from the Vercel Connect dashboard), or target a repository on an account where it is installed.',
    link: 'https://github-tools.com/auth#create-a-github-connector',
  },
  SUBJECT_CONTEXT_REQUIRED: {
    status: 500,
    message: 'A `connect` or `connect.subject` resolver needs the tool execution context — it is only available while a tool call executes.',
    why: 'A per-call Connect resolver was invoked without an eve ToolContext and tool call, which only exist during tool execution.',
    fix: 'Keep Connect resolver calls on the tool execute path; use static `connect` params when no execution context is available.',
    link: 'https://github-tools.com/integrations/eve#per-user-tokens',
  },
  SESSION_SCOPE_NEEDS_TOOL_SELECTION: {
    status: 500,
    message: '`evaluation.scope: \'session\'` on `createGithubAgent` does not work with `evaluation.selection: \'presets\'`.',
    why: 'With presets, a request later in the conversation could need a tool outside the presets picked for the first request, and the agent would have no way to reach it. Tool selection adds `callGithubTool` for that.',
    fix: 'Remove `selection: \'presets\'` to pick single tools, the default, or remove `scope: \'session\'` to route presets for each request. The eve extension accepts both together, because it defers unlisted tools.',
    link: 'https://github-tools.com/presets#keep-the-prompt-cache-across-requests',
  },
  DURABLE_GENERATE_UNAVAILABLE: {
    status: 500,
    message: '`createDurableGithubAgent(...).generate()` needs `WorkflowAgent.generate()` from `@ai-sdk/workflow` 2.0.59 or later.',
    why: 'The installed `@ai-sdk/workflow` has no non-streaming `WorkflowAgent.generate()`.',
    fix: 'Upgrade `@ai-sdk/workflow` to 2.0.59 or later, or call `.stream()` instead.',
    link: 'https://github-tools.com/integrations/workflow#non-streaming',
  },
  GUARDRAIL_BLOCKED: {
    status: 403,
    message: ({ reason }: { reason: string }) => `Blocked by guardrails: ${reason}`,
    why: 'The call targets a repository or branch outside the `guardrails` these tools were created with. Guardrails apply whoever approves the call.',
    fix: 'Act on a repository and branch the guardrails allow, such as a branch matching the allowed patterns, or ask the user to change `guardrails`.',
    link: 'https://github-tools.com/approval#guardrails',
  },
  APP_BOT_UNKNOWN: {
    status: 403,
    message: 'GitHub lists no installation of the App to this user token, so the App\'s bot account can\'t be credited.',
    why: 'Attribution reads the App that issued a user token from the installations GitHub lists to it. An empty list means the token is not a GitHub App user token, or the user can reach no installation of the App.',
    fix: 'Use a Vercel Connect connector backed by a GitHub App installed where the user works, or turn attribution off.',
  },
  CALLER_FORBIDDEN: {
    status: 403,
    message: ({ reason }: { reason: string }) => `Not allowed for the person who asked: ${reason}`,
    why: 'The tools run with a GitHub App\'s token for a person who has no token of their own, so each call is limited to what that person may do on the target repository.',
    fix: 'Tell the person which access they are missing. Do not retry the call or reach the same result another way.',
    link: 'https://github-tools.com/integrations/eve#per-user-tokens',
  },
  EVALUATION_UNAVAILABLE: {
    status: 500,
    message: '`requireApproval: \'auto\'` and `preset: \'auto\'` need `experimental_decide` (or `experimental_evaluate`) from `ai` 7.0.105 or later.',
    why: 'The installed `ai` package exports neither `experimental_decide` nor `experimental_evaluate`, which run the decision model behind the `\'auto\'` options.',
    fix: 'Upgrade `ai` to 7.0.105 or later, or replace `\'auto\'` with `true` / `false` or an explicit preset.',
    link: 'https://github-tools.com/approval#let-a-model-decide',
  },
  EVALUATION_FAILED: {
    status: 502,
    message: ({ model, fallback, detail }: { model: string, fallback: string, detail: string }) =>
      `Evaluation model "${model}" failed, ${fallback}: ${detail}`,
    why: 'The `experimental_decide` call behind `requireApproval: \'auto\'` or `preset: \'auto\'` threw — typically the model is not enabled for the AI Gateway project, the team has no credits, or the gateway is rate limiting or unavailable.',
    fix: 'Check the evaluation model is available to the project on AI Gateway and has credits, or set `evaluation.model` to one that is. The agent keeps running on the fallback until then.',
    link: 'https://github-tools.com/approval#let-a-model-decide',
  },
  PULL_REQUEST_ARTIFACTS_UNAVAILABLE: {
    status: 404,
    message: ({ detail }: { detail: string }) => `GitHub refused the pull request artifact request: ${detail}`,
    why: 'Pull request artifacts are a GitHub.com public preview. GitHub answers 403 or 404 when the repository or token has no preview access, the token lacks the Pull requests permission (write, to publish or delete), or the pull request or artifact number does not exist, and 503 when preview storage is unavailable.',
    fix: 'Check owner, repo, pullNumber and artifactNumber. If they are right, artifacts are unavailable to this token: carry on without them, report the artifact failure separately from the rest of the work, and do not retry or change preview settings.',
    link: 'https://docs.github.com/en/rest/pulls/artifacts',
  },
  PULL_REQUEST_ARTIFACT_STALE: {
    status: 409,
    message: ({ reason }: { reason: string }) => `Pull request artifact not published: ${reason}`,
    why: 'An artifact records which commit its evidence describes. Publishing after the pull request closed or its head or base moved would label evidence about one commit as evidence about another.',
    fix: 'Do not relabel the evidence. Rerun the checks on the pull request\'s current head, then publish again with that commitSha, or report the evidence without an artifact.',
    link: 'https://docs.github.com/en/pull-requests/reference/pull-request-artifacts#commit-association',
  },
  PULL_REQUEST_ARTIFACT_UNVERIFIED: {
    status: 502,
    message: ({ detail }: { detail: string }) => `GitHub saved the pull request artifact, but ${detail}`,
    why: 'After a publish, the SDK checks that GitHub returned an artifact number and saved the version against the commit it sent. GitHub answered with something else, so the link or commit association cannot be trusted.',
    fix: 'Do not link the artifact. Check it with listPullRequestArtifacts, and delete it with deletePullRequestArtifact if it describes the wrong commit.',
    link: 'https://docs.github.com/en/rest/pulls/artifacts',
  },
  PULL_REQUEST_ARTIFACT_TOO_LARGE: {
    status: 413,
    message: ({ bytes, maxBytes }: { bytes: number, maxBytes: number }) => `Pull request artifact body is ${bytes} bytes; the limit is ${maxBytes}.`,
    why: 'GitHub\'s preview artifact storage starts failing with 503 a little above 4 MB, so larger bodies are refused before any request is made.',
    fix: 'Shorten the report: link to logs or CI output instead of inlining them, and downscale or remove embedded images.',
    link: 'https://docs.github.com/en/rest/pulls/artifacts',
  },
  UNAUTHORIZED: {
    status: 401,
    message: ({ detail }: { detail: string }) => `GitHub rejected the credentials (401): ${detail}`,
    why: 'The GitHub token is invalid, expired, or revoked.',
    fix: 'Rotate the credential: regenerate the PAT or re-mint the installation token, then update the token source.',
    link: 'https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api',
  },
  FORBIDDEN: {
    status: 403,
    message: ({ detail }: { detail: string }) => `GitHub refused the request (403): ${detail}`,
    why: 'The token authenticated but lacks permission: a missing scope on this resource, SAML SSO enforcement, or an API that only accepts user access tokens (gists, notifications) called with an installation token.',
    fix: 'Grant the missing permission on the PAT or GitHub App installation; authorize the token for SAML if the org enforces it; use a user access token for gist and notification tools.',
    link: 'https://github-tools.com/auth#permissions-per-preset',
  },
  RATE_LIMITED: {
    status: 429,
    message: ({ detail }: { detail: string }) => `GitHub rate limit exhausted: ${detail}`,
    why: 'The token used up its GitHub API rate limit for this resource.',
    fix: 'Stop calling this tool and retry after the reset timestamp in the message; batch reads or narrow the query to spend fewer requests.',
    link: 'https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api',
  },
  NOT_FOUND: {
    status: 404,
    message: ({ detail }: { detail: string }) => `GitHub resource not found (404): ${detail}`,
    why: 'Either the resource does not exist, or the token cannot see it — GitHub deliberately returns 404 instead of 403 for private resources the token has no access to.',
    fix: 'Check the owner/repo/number input first. If it is correct, the token lacks access: grant the repository to the PAT or App installation, or use a Connect subject that has access.',
    link: 'https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#404-not-found-for-an-existing-resource',
  },
  VALIDATION_FAILED: {
    status: 422,
    message: ({ detail }: { detail: string }) => `GitHub rejected the request as invalid (422): ${detail}`,
    why: 'The input was well-formed but GitHub refused it — a duplicate resource, an immutable state transition, or an unresolvable ref.',
    fix: 'The embedded GitHub message names the offending field or state; adjust the input and retry.',
    link: 'https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#validation-failed',
  },
})

declare module 'evlog' {
  interface RegisteredErrorCatalogs {
    github_tools: typeof githubToolsErrors
  }
}

/** The HTTP status on an Octokit or catalog error, if any. */
export function errorStatus(error: unknown): number | undefined {
  if (error == null || typeof error !== 'object' || !('status' in error)) return undefined
  const status = (error as { status?: unknown }).status
  return typeof status === 'number' ? status : undefined
}

function requestTarget(error: Error): Record<string, unknown> {
  const request = (error as { request?: { method?: string, url?: string } }).request
  return request?.url ? { method: request.method, url: request.url } : {}
}

/**
 * Map an Octokit request error to a catalog error by HTTP status. Statuses
 * without a dedicated entry (5xx, 301, …) pass through unchanged. The original
 * error stays reachable as `cause`; request coordinates land in `internal`
 * (never serialized toward the model).
 */
export function toGithubToolsError(error: unknown, rateLimit: GithubRateLimit | undefined): unknown {
  const status = errorStatus(error)
  if (status === undefined || !(error instanceof Error)) return error

  const detail = error.message
  const overrides = { cause: error, internal: { status, ...requestTarget(error) } }

  if (status === 401) return githubToolsErrors.UNAUTHORIZED({ detail, ...overrides })
  if (status === 404) return githubToolsErrors.NOT_FOUND({ detail, ...overrides })
  if (status === 422) return githubToolsErrors.VALIDATION_FAILED({ detail, ...overrides })
  if (status === 429 || (status === 403 && rateLimit?.remaining === 0)) {
    const suffix = rateLimit ? ` (${formatRateLimitSuffix(rateLimit)})` : ''
    return githubToolsErrors.RATE_LIMITED({ detail: `${detail}${suffix}`, ...overrides })
  }
  if (status === 403) return githubToolsErrors.FORBIDDEN({ detail, ...overrides })
  return error
}

/** `{ code, message, why, fix, link }` projection of an EvlogError for model-facing payloads. `internal` stays off the wire. */
export function toModelErrorPayload(error: EvlogError): Record<string, string> {
  return {
    ...(error.code ? { code: error.code } : {}),
    message: error.message,
    ...(error.why ? { why: error.why } : {}),
    ...(error.fix ? { fix: error.fix } : {}),
    ...(error.link ? { link: error.link } : {}),
  }
}

export { EvlogError }
