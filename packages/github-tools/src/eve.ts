/**
 * Legacy eve registration for `agent/tools/` (direct import).
 *
 * Prefer `@github-tools/eve-extension` for new agents. Shared runtime helpers
 * used by the extension live on `@github-tools/sdk/eve-runtime` — import those
 * from there rather than this subpath.
 */

import { buildEveToolDefinition, createEveGithubToolsDynamic } from './eve/build'
import type { EveToolFactoryOptions } from './eve/types'

export {
  buildEveToolDefinition,
  buildEveToolMap,
  createEveGithubToolsDynamic,
  listResolvedEveToolNames,
  listEveToolDescriptors,
  executeGithubEveTool,
  mapEveApprovalValue,
  resolveEveApproval,
  resolveEveToolApproval,
  isEveApprovalDisabled,
  PRESET_TOOLS,
  GITHUB_TOOL_NAMES,
  GITHUB_WRITE_TOOLS,
  MISSING_EVE_MESSAGE,
} from './eve-runtime'
export type {
  EveApprovalConfig,
  EveApprovalValue,
  EveGithubToolsOptions,
  EveToolFactoryOptions,
  EveToolOverrides,
  GithubToolPreset,
  PresetToolName,
  CombinedPresetToolNames,
  GithubToolName,
  GithubWriteToolName,
  AllGithubTools,
  GithubToolsForPreset,
  PickGithubTools,
  CommitIdentity,
} from './eve-runtime'

/**
 * Register all GitHub tools (or a preset subset) as eve dynamic capabilities.
 *
 * Export as the default from `agent/tools/github.ts`:
 *
 * ```ts
 * import { createGithubTools } from '@github-tools/sdk/eve'
 * export default createGithubTools({ preset: 'code-review' })
 * ```
 *
 * @deprecated Use the mountable `@github-tools/eve-extension` (`githubExtension`) instead — it is now the
 * recommended way to add GitHub tools to an eve agent. This direct import keeps working but is no longer
 * the recommended path. See https://github-tools.com/integrations/eve.
 */
export function createGithubTools(options?: import('./eve/types').EveGithubToolsOptions) {
  return createEveGithubToolsDynamic(options ?? {})
}

function factory(name: Parameters<typeof buildEveToolDefinition>[0]) {
  return (options?: EveToolFactoryOptions) => buildEveToolDefinition(name, options)
}

/**
 * Get information about a GitHub repository including description, stars, forks, language, and default branch.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getRepository = factory('getRepository')
/**
 * List branches in a GitHub repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listBranches = factory('listBranches')
/**
 * Get the content of a file from a GitHub repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getFileContent = factory('getFileContent')
/**
 * Create a new branch in a GitHub repository from an existing branch or commit SHA. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createBranch = factory('createBranch')
/**
 * Fork a GitHub repository to the authenticated user account or a specified organization. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const forkRepository = factory('forkRepository')
/**
 * Create a new GitHub repository for the authenticated user or a specified organization. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createRepository = factory('createRepository')
/**
 * Create or update a file in a GitHub repository. Provide the SHA when updating an existing file. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createOrUpdateFile = factory('createOrUpdateFile')
/**
 * Edit files in one commit, by exact text replacement or whole contents, on a new or existing branch, and optionally open a pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const editFiles = factory('editFiles')
/**
 * List the required checks, required reviews and other rules that protect a branch.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getBranchRules = factory('getBranchRules')
/**
 * Get a user's permission and role on a repository, to check whether they may trigger the bot or approve an action.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getCollaboratorPermission = factory('getCollaboratorPermission')
/**
 * List code scanning alerts for a repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listCodeScanningAlerts = factory('listCodeScanningAlerts')
/**
 * List Dependabot alerts for vulnerable dependencies.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listDependabotAlerts = factory('listDependabotAlerts')
/**
 * List secret scanning alerts, without the secrets.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listSecretScanningAlerts = factory('listSecretScanningAlerts')
/**
 * List pull requests for a GitHub repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listPullRequests = factory('listPullRequests')
/**
 * Get detailed information about a specific pull request.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getPullRequest = factory('getPullRequest')
/**
 * Create a new pull request in a GitHub repository. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createPullRequest = factory('createPullRequest')
/**
 * Merge a pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const mergePullRequest = factory('mergePullRequest')
/**
 * Merge a pull request once its required checks and reviews pass. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const enablePullRequestAutoMerge = factory('enablePullRequestAutoMerge')
/**
 * Cancel a pending auto-merge. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const disablePullRequestAutoMerge = factory('disablePullRequestAutoMerge')
/**
 * Bring a pull request branch up to date by merging its base branch into it. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const updatePullRequestBranch = factory('updatePullRequestBranch')
/**
 * Add a comment to a pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const addPullRequestComment = factory('addPullRequestComment')
/**
 * List files changed in a pull request, including diff status and patch content.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listPullRequestFiles = factory('listPullRequestFiles')
/**
 * List reviews on a pull request (approvals, change requests, and comments).
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listPullRequestReviews = factory('listPullRequestReviews')
/**
 * Submit a pull request review with optional inline comments. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createPullRequestReview = factory('createPullRequestReview')
/**
 * List the artifacts attached to a pull request, without their bodies.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listPullRequestArtifacts = factory('listPullRequestArtifacts')
/**
 * Read one pull request artifact by number, with its body capped at maxChars and a page of its versions.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getPullRequestArtifact = factory('getPullRequestArtifact')
/**
 * Create or update a Markdown or HTML artifact on an open pull request, tied to the head commit it describes. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const publishPullRequestArtifact = factory('publishPullRequestArtifact')
/**
 * Delete an artifact and all its versions from a pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const deletePullRequestArtifact = factory('deletePullRequestArtifact')
/**
 * Fetch pull request details plus files, reviews, and optional CI checks in one call.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getPullRequestContext = factory('getPullRequestContext')
/**
 * Fetch an issue plus available label names and recent comments in one call.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getIssueContext = factory('getIssueContext')
/**
 * List issues for a GitHub repository (excludes pull requests).
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listIssues = factory('listIssues')
/**
 * Get detailed information about a specific issue.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getIssue = factory('getIssue')
/**
 * List comments on a GitHub issue. Prefer getIssueContext for the first page when triaging.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listIssueComments = factory('listIssueComments')
/**
 * Create a new issue in a GitHub repository. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createIssue = factory('createIssue')
/**
 * Add a comment to a GitHub issue. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const addIssueComment = factory('addIssueComment')
/**
 * Close an open GitHub issue. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const closeIssue = factory('closeIssue')
/**
 * List milestones in a GitHub repository with their due dates and issue counts.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listMilestones = factory('listMilestones')
/**
 * List the sub-issues of an issue.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listSubIssues = factory('listSubIssues')
/**
 * Add an existing issue as a sub-issue of another issue. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const addSubIssue = factory('addSubIssue')
/**
 * List labels available in a GitHub repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listLabels = factory('listLabels')
/**
 * Add labels to an issue or pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const addLabels = factory('addLabels')
/**
 * Remove a label from an issue or pull request. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const removeLabel = factory('removeLabel')
/**
 * Create a label in a GitHub repository. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createLabel = factory('createLabel')
/**
 * Update a label in a GitHub repository. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const updateLabel = factory('updateLabel')
/**
 * Delete a label from a GitHub repository permanently. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const deleteLabel = factory('deleteLabel')
/**
 * Search for code in GitHub repositories. Use qualifiers like "repo:owner/name" to scope the search.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const searchCode = factory('searchCode')
/**
 * Search for GitHub repositories by keyword, topic, language, or other qualifiers.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const searchRepositories = factory('searchRepositories')
/**
 * List commits for a GitHub repository. Filter by file path to see commits that touched a file.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listCommits = factory('listCommits')
/**
 * Get detailed information about a specific commit, including files changed with additions and deletions.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getCommit = factory('getCommit')
/**
 * Line-level git blame for a file at a commit-like ref (branch, tag, or SHA).
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getBlame = factory('getBlame')
/**
 * List gists for the authenticated user or a specific user.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listGists = factory('listGists')
/**
 * Get a gist by ID, including file contents.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getGist = factory('getGist')
/**
 * List comments on a gist.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listGistComments = factory('listGistComments')
/**
 * Create a new gist with one or more files. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createGist = factory('createGist')
/**
 * Update an existing gist. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const updateGist = factory('updateGist')
/**
 * Delete a gist permanently. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const deleteGist = factory('deleteGist')
/**
 * Add a comment to a gist. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createGistComment = factory('createGistComment')
/**
 * List GitHub Actions workflows in a repository.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listWorkflows = factory('listWorkflows')
/**
 * List workflow runs for a repository, optionally filtered by workflow, branch, status, or event.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listWorkflowRuns = factory('listWorkflowRuns')
/**
 * Get details of a specific workflow run including status, timing, and trigger info.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getWorkflowRun = factory('getWorkflowRun')
/**
 * List jobs for a workflow run, including step-level status and timing.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const listWorkflowJobs = factory('listWorkflowJobs')
/**
 * Trigger a workflow via workflow_dispatch event. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const triggerWorkflow = factory('triggerWorkflow')
/**
 * Cancel an in-progress workflow run. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const cancelWorkflowRun = factory('cancelWorkflowRun')
/**
 * Re-run a workflow run, optionally only the failed jobs. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const rerunWorkflowRun = factory('rerunWorkflowRun')
/**
 * Report a result on a commit as a commit status. Requires approval by default.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const createCommitStatus = factory('createCommitStatus')
/**
 * Diagnose CI failures for a ref — combined status, failing checks, and failed workflow jobs in one call.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getCiFailureContext = factory('getCiFailureContext')
/**
 * Fetch a release plus the previous release and tag comparison in one call.
 *
 * @deprecated Cherry-picking eve tool factories directly is deprecated — mount `@github-tools/eve-extension`
 * instead. See https://github-tools.com/integrations/eve.
 */
export const getReleaseContext = factory('getReleaseContext')
