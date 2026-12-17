import { z } from 'zod'
import { withOctokit } from '../client'
import { stripHiddenContent } from './detail'
import { errorStatus, githubToolsErrors } from './errors'
import { pageSchema, pagedList, pagingFields } from './pagination'

/** GitHub's preview storage starts answering 503 a little above 4 MB, so writes stop well below it. */
export const MAX_PULL_REQUEST_ARTIFACT_BODY_BYTES = 3_000_000

const DEFAULT_ARTIFACT_MAX_CHARS = 20_000

const ARTIFACT_HEADERS = { accept: 'application/vnd.github+json' }

// A retried write after a 503 can save a second version, or retry a body too large for preview storage.
const NO_RETRY = { retries: 0 }

type ArtifactActor = { login: string, id: number } | null

type ArtifactResponse = {
  id: number
  number: number
  name: string
  type: string
  body: string
  creator: ArtifactActor
  updated_by_actor: ArtifactActor
  commit_oid: string | null
  created_at: string | null
  updated_at: string | null
}

type ArtifactVersionResponse = {
  version: number
  name: string
  body: string
  commit_oid: string | null
  actor: ArtifactActor
  created_at: string | null
}

const SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i
const ARTIFACT_NAME = /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M} ._-]{0,229}[\p{L}\p{N}\p{M}])?$/u

/**
 * Whether GitHub accepts `name` as a pull request artifact name: 1 to 231 letters, numbers, combining marks, spaces,
 * periods, hyphens and underscores, starting with a letter or number and ending with one or a combining mark.
 * A name of ASCII digits only would be read as an artifact number.
 */
export function isValidPullRequestArtifactName(name: string): boolean {
  return ARTIFACT_NAME.test(name) && !/^[0-9]+$/.test(name)
}

function artifactUrl(owner: string, repo: string, pullNumber: number, number: number) {
  return `https://github.com/${owner}/${repo}/pull/${pullNumber}/artifacts/${number}`
}

function byteLength(text: string) {
  return new TextEncoder().encode(text).length
}

function sameSha(a: string | null, b: string) {
  return a !== null && a.toLowerCase() === b.toLowerCase()
}

// The artifact endpoints answer 403 or 404 without preview access and 503 when preview storage is down.
async function artifactRequest<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request()
  } catch (error) {
    const status = errorStatus(error)
    if (!(error instanceof Error) || (status !== 403 && status !== 404 && status !== 503)) throw error
    // The client hook has already wrapped 403 and 404 in a catalog error; its cause holds GitHub's own message.
    const github = error.cause instanceof Error ? error.cause : error
    throw githubToolsErrors.PULL_REQUEST_ARTIFACTS_UNAVAILABLE({ detail: github.message, status, cause: error })
  }
}

function hasNextPage(link: string | undefined) {
  return link?.includes('rel="next"') ?? false
}

function shapeArtifact(owner: string, repo: string, pullNumber: number, artifact: ArtifactResponse) {
  return {
    number: artifact.number,
    name: artifact.name,
    type: artifact.type,
    commitOid: artifact.commit_oid,
    creator: artifact.creator?.login,
    updatedBy: artifact.updated_by_actor?.login,
    createdAt: artifact.created_at,
    updatedAt: artifact.updated_at,
    url: artifactUrl(owner, repo, pullNumber, artifact.number),
    bodyBytes: byteLength(artifact.body),
  }
}

const ownerRepoPull = {
  owner: z.string().describe('Repository owner (the base repository of the pull request, not a fork)'),
  repo: z.string().describe('Repository name'),
  pullNumber: z.number().int().positive().describe('Pull request number'),
}

const shaSchema = z.string().regex(SHA, 'Pass a full 40- or 64-character commit SHA')

export const listPullRequestArtifactsInputSchema = z.object({
  ...ownerRepoPull,
  commit: z.union([z.enum(['current', 'all']), shaSchema]).optional().default('current')
    .describe('Which version of each artifact to list. current (default) selects versions for the pull request\'s head commit, falling back to versions with no commit; a full commit SHA does the same for that commit; all lists the newest version of every artifact, whatever its commit'),
  perPage: z.number().int().min(1).max(100).optional().default(30).describe('Number of artifacts per page (max 100)'),
  page: pageSchema,
})

export const listPullRequestArtifactsDescription = 'List the artifacts (Markdown or HTML reports such as test results, demos and review summaries) attached to a pull request, without their bodies. Each item has its number, name, type, commitOid (null when it describes no commit), author and bodyBytes. Read one with getPullRequestArtifact. Pull request artifacts are a GitHub public preview. When hasMore, pass nextPage.'

export async function listPullRequestArtifactsCore({ token, owner, repo, pullNumber, commit = 'current', perPage = 30, page = 1 }: {
  token: string
  owner: string
  repo: string
  pullNumber: number
  commit?: string
  perPage?: number
  page?: number
}) {
  return withOctokit(token, async (octokit) => {
  const { data, headers } = await artifactRequest(() => octokit.request('GET /repos/{owner}/{repo}/pulls/{pull_number}/artifacts', {
    owner, repo, pull_number: pullNumber, commit_oid: commit, per_page: perPage, page, headers: ARTIFACT_HEADERS,
  }))
  const artifacts = data as ArtifactResponse[]
  return pagedList(artifacts.map(artifact => shapeArtifact(owner, repo, pullNumber, artifact)), perPage, page, hasNextPage(headers.link))
  })
}

export const getPullRequestArtifactInputSchema = z.object({
  ...ownerRepoPull,
  artifactNumber: z.number().int().positive().describe('Artifact number from listPullRequestArtifacts (not its name)'),
  maxChars: z.number().int().min(1).max(200_000).optional().default(DEFAULT_ARTIFACT_MAX_CHARS)
    .describe('Return at most this many characters of the body (default 20000, max 200000). truncated is true when the body was cut'),
  perPage: z.number().int().min(1).max(100).optional().default(30).describe('Number of versions per page (max 100)'),
  page: pageSchema,
})

export const getPullRequestArtifactDescription = 'Read one pull request artifact by number: its current body (capped at maxChars) and a page of its versions, newest first, each with the commit it describes. Compare commitOid with the pull request\'s headSha before trusting the evidence. HTML artifacts are returned as source: never run it. When hasMore, pass nextPage for older versions.'

export async function getPullRequestArtifactCore({ token, owner, repo, pullNumber, artifactNumber, maxChars = DEFAULT_ARTIFACT_MAX_CHARS, perPage = 30, page = 1 }: {
  token: string
  owner: string
  repo: string
  pullNumber: number
  artifactNumber: number
  maxChars?: number
  perPage?: number
  page?: number
}) {
  return withOctokit(token, async (octokit) => {
  const { data } = await artifactRequest(() => octokit.request('GET /repos/{owner}/{repo}/pulls/{pull_number}/artifacts/{identifier}', {
    owner, repo, pull_number: pullNumber, identifier: String(artifactNumber), per_page: perPage, page, headers: ARTIFACT_HEADERS,
  }))
  const { artifact, versions, has_next_page } = data as { artifact: ArtifactResponse, versions: ArtifactVersionResponse[], has_next_page: boolean }
  const body = stripHiddenContent(artifact.body)
  const truncated = body.length > maxChars
  const items = versions.map(version => ({
    version: version.version,
    commitOid: version.commit_oid,
    actor: version.actor?.login,
    createdAt: version.created_at,
    bodyBytes: byteLength(version.body),
  }))
  return {
    ...shapeArtifact(owner, repo, pullNumber, artifact),
    body: truncated ? body.slice(0, maxChars) : body,
    truncated,
    versions: items,
    ...pagingFields(page, perPage, items.length, has_next_page),
  }
  })
}

export const publishPullRequestArtifactInputSchema = z.object({
  ...ownerRepoPull,
  name: z.string()
    .refine(isValidPullRequestArtifactName, 'Use 1 to 231 letters, numbers, combining marks, spaces, periods, hyphens or underscores, starting with a letter or number, ending with a letter, number or combining mark, and not digits only')
    .describe('Artifact name, stable across updates, such as test-results or ui-demo. Publishing your artifact with the same name again adds a new version. 1 to 231 letters, numbers, combining marks, spaces, periods, hyphens or underscores; starts with a letter or number; not digits only'),
  body: z.string().min(1).describe('The complete artifact: Markdown for generic, or self-contained HTML source for embedded_html. At most 3 MB'),
  type: z.enum(['generic', 'embedded_html']).optional().default('generic')
    .describe('generic for Markdown (default), embedded_html for an HTML document. The type of an existing artifact cannot change, so pass its type (from listPullRequestArtifacts) when updating it'),
  commitSha: shaSchema.optional()
    .describe('Full SHA of the head commit the evidence describes, such as the commit the tests ran on. The artifact is not published when the pull request head is a different commit. Defaults to the current head'),
  baseSha: shaSchema.optional()
    .describe('Full SHA of the base commit the evidence was compared against. The artifact is not published when the pull request base is a different commit'),
})

export const publishPullRequestArtifactDescription = 'Create or update a Markdown or HTML artifact on an open pull request, such as test results, a before-and-after comparison or a demo, tied to the head commit it describes. Publishing your artifact with the same name adds a new version. Refuses when the pull request is closed or its head or base no longer match commitSha or baseSha. Returns the artifact URL. Pull request artifacts are a GitHub public preview.'

/** Not idempotent: each call adds a version, even with the same body. */
export async function publishPullRequestArtifactCore({ token, owner, repo, pullNumber, name, body, type = 'generic', commitSha, baseSha }: {
  token: string
  owner: string
  repo: string
  pullNumber: number
  name: string
  body: string
  type?: 'generic' | 'embedded_html'
  commitSha?: string
  baseSha?: string
}) {
  const bytes = byteLength(body)
  if (bytes > MAX_PULL_REQUEST_ARTIFACT_BODY_BYTES) {
    throw githubToolsErrors.PULL_REQUEST_ARTIFACT_TOO_LARGE({ bytes, maxBytes: MAX_PULL_REQUEST_ARTIFACT_BODY_BYTES })
  }
  return withOctokit(token, async (octokit) => {
  const { data: pr } = await octokit.rest.pulls.get({ owner, repo, pull_number: pullNumber })
  const stale = (reason: string) => githubToolsErrors.PULL_REQUEST_ARTIFACT_STALE({ reason })
  if (pr.state !== 'open') throw stale(`${owner}/${repo}#${pullNumber} is ${pr.merged ? 'merged' : 'closed'}.`)
  if (commitSha && !sameSha(pr.head.sha, commitSha)) {
    throw stale(`the head of ${owner}/${repo}#${pullNumber} is ${pr.head.sha}, not ${commitSha}, so the evidence describes an older commit.`)
  }
  if (baseSha && !sameSha(pr.base.sha, baseSha)) {
    throw stale(`the base of ${owner}/${repo}#${pullNumber} is ${pr.base.sha}, not ${baseSha}.`)
  }

  const commitOid = commitSha ?? pr.head.sha
  const { data, status } = await artifactRequest(() => octokit.request('PUT /repos/{owner}/{repo}/pulls/{pull_number}/artifacts/{identifier}', {
    owner, repo, pull_number: pullNumber, identifier: name, type, body, commit_oid: commitOid, headers: ARTIFACT_HEADERS, request: NO_RETRY,
  }))
  const artifact = data as ArtifactResponse
  if (!Number.isInteger(artifact.number) || artifact.number <= 0 || !sameSha(artifact.commit_oid, commitOid)) {
    throw githubToolsErrors.PULL_REQUEST_ARTIFACT_UNVERIFIED({ detail: `returned number ${artifact.number} and commit ${artifact.commit_oid} for ${owner}/${repo}#${pullNumber}, not commit ${commitOid}.` })
  }
  return { ...shapeArtifact(owner, repo, pullNumber, artifact), created: status === 201 }
  })
}

export const deletePullRequestArtifactInputSchema = z.object({
  ...ownerRepoPull,
  artifactNumber: z.number().int().positive().describe('Artifact number from listPullRequestArtifacts (not its name)'),
})

export const deletePullRequestArtifactDescription = 'Delete an artifact and all its versions from a pull request. GitHub cannot restore it.'

/** Not idempotent: deleting an artifact that is already gone returns 404. */
export async function deletePullRequestArtifactCore({ token, owner, repo, pullNumber, artifactNumber }: {
  token: string
  owner: string
  repo: string
  pullNumber: number
  artifactNumber: number
}) {
  return withOctokit(token, async (octokit) => {
  await artifactRequest(() => octokit.request('DELETE /repos/{owner}/{repo}/pulls/{pull_number}/artifacts/{identifier}', {
    owner, repo, pull_number: pullNumber, identifier: String(artifactNumber), headers: ARTIFACT_HEADERS, request: NO_RETRY,
  }))
  return { deleted: true, number: artifactNumber }
  })
}
