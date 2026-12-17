import { tool } from 'ai'
import {
  listPullRequestArtifactsInputSchema,
  listPullRequestArtifactsDescription,
  listPullRequestArtifactsCore,
  getPullRequestArtifactInputSchema,
  getPullRequestArtifactDescription,
  getPullRequestArtifactCore,
  publishPullRequestArtifactInputSchema,
  publishPullRequestArtifactDescription,
  publishPullRequestArtifactCore,
  deletePullRequestArtifactInputSchema,
  deletePullRequestArtifactDescription,
  deletePullRequestArtifactCore,
} from '../core/pull-request-artifacts'
import { githubTokenCall, resolveGithubToken, type GithubTokenInput } from '../core/token'
import type { ToolOptions, GithubTool } from '../types'

async function listPullRequestArtifactsStep(args: Parameters<typeof listPullRequestArtifactsCore>[0]) {
  "use step"
  return listPullRequestArtifactsCore(args)
}

/** List the artifacts attached to a pull request, without their bodies. */
export const listPullRequestArtifacts = (token: GithubTokenInput): GithubTool =>
  tool({
    description: listPullRequestArtifactsDescription,
    inputSchema: listPullRequestArtifactsInputSchema,
    execute: async args => listPullRequestArtifactsStep({ token: await resolveGithubToken(token, githubTokenCall('listPullRequestArtifacts', args)), ...args }),
  })

async function getPullRequestArtifactStep(args: Parameters<typeof getPullRequestArtifactCore>[0]) {
  "use step"
  return getPullRequestArtifactCore(args)
}

/** Read one pull request artifact by number, with its body capped at `maxChars` and a page of its versions. */
export const getPullRequestArtifact = (token: GithubTokenInput): GithubTool =>
  tool({
    description: getPullRequestArtifactDescription,
    inputSchema: getPullRequestArtifactInputSchema,
    execute: async args => getPullRequestArtifactStep({ token: await resolveGithubToken(token, githubTokenCall('getPullRequestArtifact', args)), ...args }),
  })

async function publishPullRequestArtifactStep(args: Parameters<typeof publishPullRequestArtifactCore>[0]) {
  "use step"
  return publishPullRequestArtifactCore(args)
}

/** Create or update a Markdown or HTML artifact on an open pull request, tied to the head commit it describes. Requires approval by default. */
export const publishPullRequestArtifact = (token: GithubTokenInput, { needsApproval = true }: ToolOptions = {}): GithubTool =>
  tool({
    description: publishPullRequestArtifactDescription,
    needsApproval,
    inputSchema: publishPullRequestArtifactInputSchema,
    execute: async args => publishPullRequestArtifactStep({ token: await resolveGithubToken(token, githubTokenCall('publishPullRequestArtifact', args)), ...args }),
  })

async function deletePullRequestArtifactStep(args: Parameters<typeof deletePullRequestArtifactCore>[0]) {
  "use step"
  return deletePullRequestArtifactCore(args)
}

/** Delete an artifact and all its versions from a pull request. Requires approval by default. */
export const deletePullRequestArtifact = (token: GithubTokenInput, { needsApproval = true }: ToolOptions = {}): GithubTool =>
  tool({
    description: deletePullRequestArtifactDescription,
    needsApproval,
    inputSchema: deletePullRequestArtifactInputSchema,
    execute: async args => deletePullRequestArtifactStep({ token: await resolveGithubToken(token, githubTokenCall('deletePullRequestArtifact', args)), ...args }),
  })
