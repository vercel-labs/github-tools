import type { ModelMessage, ToolSet } from 'ai'
import { getRepository, listBranches, getFileContent, getRepositoryTree, createBranch, deleteBranch, forkRepository, createRepository, createOrUpdateFile, editFiles, getBranchRules, getCollaboratorPermission } from './tools/repository'
import { listPullRequests, getPullRequest, createPullRequest, mergePullRequest, updatePullRequest, addPullRequestComment, updatePullRequestComment, deletePullRequestComment, listPullRequestFiles, listPullRequestReviews, listPullRequestReviewThreads, createPullRequestReview, replyToReviewComment, resolveReviewThread, requestReviewers, enablePullRequestAutoMerge, disablePullRequestAutoMerge, updatePullRequestBranch } from './tools/pull-requests'
import { listIssues, getIssue, listIssueComments, createIssue, addIssueComment, updateIssueComment, deleteIssueComment, closeIssue, updateIssue, listLabels, addLabels, removeLabel, createLabel, updateLabel, deleteLabel, addAssignees, removeAssignees, listMilestones, listSubIssues, addSubIssue } from './tools/issues'
import { listIssueReactions, addIssueReaction, listCommentReactions, addCommentReaction } from './tools/reactions'
import { listDiscussions, getDiscussion, addDiscussionComment } from './tools/discussions'
import { listNotifications, markNotificationRead } from './tools/notifications'
import { searchCode, searchRepositories, searchIssues } from './tools/search'
import { listCommits, getCommit, getBlame, compareCommits } from './tools/commits'
import { listGists, getGist, listGistComments, createGist, updateGist, deleteGist, createGistComment } from './tools/gists'
import { listWorkflows, listWorkflowRuns, getWorkflowRun, listWorkflowJobs, getWorkflowJobLogs, triggerWorkflow, cancelWorkflowRun, rerunWorkflowRun } from './tools/workflows'
import { listCheckRuns, getCombinedStatus, createCommitStatus } from './tools/checks'
import { listCodeScanningAlerts, listDependabotAlerts, listSecretScanningAlerts } from './tools/security'
import { listReleases, getLatestRelease, getRelease, createRelease, updateRelease, deleteRelease } from './tools/releases'
import { listPullRequestArtifacts, getPullRequestArtifact, publishPullRequestArtifact, deletePullRequestArtifact } from './tools/pull-request-artifacts'
import { getPullRequestContext, getIssueContext, getReleaseContext, getCiFailureContext } from './tools/bundles'
import { resolveAiSdkApproval, resolveAiSdkToolApproval } from './core/approval'
import { bindToolsContext } from './core/context'
import { stripRateLimit } from './core/rate-limit'
import { resolvePresetTools, type CombinedPresetToolNames, type GithubToolPreset, type PresetToolName } from './core/presets'
import type { GithubTool } from './types'
import { type GithubToolName } from './core/tool-names'
import { type AllGithubTools, type GithubToolsBaseOptions } from './core/tool-types'
import { githubTokenCall, withGithubGuardrails } from './core/token'
import { guardrailViolation } from './core/guardrails'
import { dryRunWrite, type GithubDryRunApproval } from './core/dry-run'
import { isGithubWriteToolName } from './core/catalog'
import type { GithubWriteToolName } from './core/write-tools'

export type { GithubWriteToolName } from './core/write-tools'
export type { ApprovalConfig, StaticApprovalConfig, ToolApprovalMode } from './core/approval'
export type { GithubEvaluationOptions } from './core/evaluation'
export { AUTO_APPROVAL_TOOLS, DEFAULT_EVALUATION_MODEL, selectPresets, selectTools } from './core/evaluation'
export { CORE_READ_TOOLS } from './core/presets'
export { CALL_GITHUB_TOOL } from './agents'
export type { GithubToolsContext } from './core/context'
export type { GithubGuardrails } from './core/guardrails'
export type { GithubDryRunApproval, GithubDryRunResult } from './core/dry-run'
export { withGithubGuardrails } from './core/token'
export type { GithubToolPreset, PresetToolName, CombinedPresetToolNames } from './core/presets'
export type { GithubToolName } from './core/tool-names'
export type { AllGithubTools, GithubToolsForPreset, PickGithubTools } from './core/tool-types'
export { PRESET_TOOLS } from './core/presets'
export { GITHUB_TOOL_NAMES } from './core/tool-names'
export { GITHUB_WRITE_TOOLS } from './core/write-tools'

export type GithubToolsOptions = GithubToolsBaseOptions & {
  /**
   * Restrict the returned tools to a predefined preset.
   * Prefer a focused preset for most agents. Omit or use `maintainer` for the full catalog.
   *
   * @see {@link GithubToolPreset} for available presets and included tools.
   *
   * @example
   * ```ts
   * // Only code-review tools
   * createGithubTools({ token, preset: 'code-review' })
   *
   * // Combine presets
   * createGithubTools({ token, preset: ['code-review', 'issue-triage'] })
   *
   * // Full catalog
   * createGithubTools({ token, preset: 'maintainer' })
   * ```
   */
  preset?: GithubToolPreset | GithubToolPreset[]
}

export function createGithubTools(options?: GithubToolsBaseOptions & { preset?: undefined }): AllGithubTools
export function createGithubTools<P extends GithubToolPreset>(
  options: GithubToolsBaseOptions & { preset: P },
): Pick<AllGithubTools, PresetToolName<P>>
export function createGithubTools<P extends readonly GithubToolPreset[]>(
  options: GithubToolsBaseOptions & { preset: P },
): Pick<AllGithubTools, CombinedPresetToolNames<P>>
export function createGithubTools(options?: GithubToolsOptions): AllGithubTools | Pick<AllGithubTools, GithubToolName>
/**
 * Create a set of GitHub tools for the Vercel AI SDK.
 *
 * Write operations require user approval by default.
 * Control this globally or per-tool via `requireApproval`.
 * Prefer `preset` to expose only the tools your agent needs.
 * Pass `context` to default owner/repo/PR/issue/ref on tool inputs.
 *
 * @example
 * ```ts
 * // Code-review agent — only PR & commit tools
 * createGithubTools({ token, preset: 'code-review' })
 *
 * // Scoped to a repo / PR
 * createGithubTools({
 *   token,
 *   preset: 'code-review',
 *   context: { owner: 'vercel', repo: 'ai', pullNumber: 42 },
 * })
 *
 * // Combine presets
 * createGithubTools({ token, preset: ['code-review', 'issue-triage'] })
 *
 * // Full catalog (same as omitting preset)
 * createGithubTools({ token, preset: 'maintainer' })
 *
 * // Ask only for risky or unrequested low-risk writes (evaluated by Jev)
 * createGithubTools({ token, requireApproval: 'auto' })
 *
 * // Granular approval
 * createGithubTools({
 *   token,
 *   preset: 'maintainer',
 *   requireApproval: {
 *     mergePullRequest: true,
 *     createOrUpdateFile: true,
 *     addPullRequestComment: false,
 *   }
 * })
 *
 * // Try an agent on real repositories without changing them
 * createGithubTools({ token, dryRun: true })
 *
 * // Only act on one org, and only write to agent branches
 * createGithubTools({
 *   token,
 *   guardrails: { repositories: ['vercel-labs/*'], branches: ['agent/*'] },
 * })
 * ```
 */
export function createGithubTools({
  token,
  requireApproval = true,
  evaluation,
  preset,
  context,
  overrides,
  author,
  committer,
  coAuthors,
  guardrails,
  dryRun,
}: GithubToolsOptions = {}): AllGithubTools | Pick<AllGithubTools, GithubToolName> {
  const resolveToken = withGithubGuardrails(token, guardrails)
  const approval = (name: GithubWriteToolName) => ({ needsApproval: guardedApproval(name, resolveAiSdkApproval(name, requireApproval, evaluation), guardrails) })
  const branches = guardrails?.branches
  const allowed = preset ? resolvePresetTools(preset) : null

  const allTools = {
    getRepository: getRepository(resolveToken),
    listBranches: listBranches(resolveToken),
    getFileContent: getFileContent(resolveToken),
    getRepositoryTree: getRepositoryTree(resolveToken),
    listPullRequests: listPullRequests(resolveToken),
    getPullRequest: getPullRequest(resolveToken),
    listIssues: listIssues(resolveToken),
    getIssue: getIssue(resolveToken),
    searchCode: searchCode(resolveToken),
    searchRepositories: searchRepositories(resolveToken),
    searchIssues: searchIssues(resolveToken),
    listCommits: listCommits(resolveToken),
    getCommit: getCommit(resolveToken),
    getBlame: getBlame(resolveToken),
    compareCommits: compareCommits(resolveToken),
    createBranch: createBranch(resolveToken, approval('createBranch')),
    deleteBranch: deleteBranch(resolveToken, approval('deleteBranch')),
    forkRepository: forkRepository(resolveToken, approval('forkRepository')),
    createRepository: createRepository(resolveToken, approval('createRepository')),
    createOrUpdateFile: createOrUpdateFile(resolveToken, { ...approval('createOrUpdateFile'), author, committer, coAuthors }),
    editFiles: editFiles(resolveToken, { ...approval('editFiles'), author, committer, coAuthors }),
    getBranchRules: getBranchRules(resolveToken),
    getCollaboratorPermission: getCollaboratorPermission(resolveToken),
    listCodeScanningAlerts: listCodeScanningAlerts(resolveToken),
    listDependabotAlerts: listDependabotAlerts(resolveToken),
    listSecretScanningAlerts: listSecretScanningAlerts(resolveToken),
    createPullRequest: createPullRequest(resolveToken, approval('createPullRequest')),
    mergePullRequest: mergePullRequest(resolveToken, { ...approval('mergePullRequest'), coAuthors, branches }),
    enablePullRequestAutoMerge: enablePullRequestAutoMerge(resolveToken, { ...approval('enablePullRequestAutoMerge'), coAuthors, branches }),
    disablePullRequestAutoMerge: disablePullRequestAutoMerge(resolveToken, approval('disablePullRequestAutoMerge')),
    updatePullRequest: updatePullRequest(resolveToken, approval('updatePullRequest')),
    updatePullRequestBranch: updatePullRequestBranch(resolveToken, { ...approval('updatePullRequestBranch'), guardrails }),
    addPullRequestComment: addPullRequestComment(resolveToken, approval('addPullRequestComment')),
    updatePullRequestComment: updatePullRequestComment(resolveToken, approval('updatePullRequestComment')),
    deletePullRequestComment: deletePullRequestComment(resolveToken, approval('deletePullRequestComment')),
    listPullRequestFiles: listPullRequestFiles(resolveToken),
    listPullRequestReviews: listPullRequestReviews(resolveToken),
    listPullRequestReviewThreads: listPullRequestReviewThreads(resolveToken),
    createPullRequestReview: createPullRequestReview(resolveToken, approval('createPullRequestReview')),
    replyToReviewComment: replyToReviewComment(resolveToken, approval('replyToReviewComment')),
    resolveReviewThread: resolveReviewThread(resolveToken, approval('resolveReviewThread')),
    requestReviewers: requestReviewers(resolveToken, approval('requestReviewers')),
    listPullRequestArtifacts: listPullRequestArtifacts(resolveToken),
    getPullRequestArtifact: getPullRequestArtifact(resolveToken),
    publishPullRequestArtifact: publishPullRequestArtifact(resolveToken, approval('publishPullRequestArtifact')),
    deletePullRequestArtifact: deletePullRequestArtifact(resolveToken, approval('deletePullRequestArtifact')),
    getPullRequestContext: getPullRequestContext(resolveToken),
    getIssueContext: getIssueContext(resolveToken),
    listIssueComments: listIssueComments(resolveToken),
    createIssue: createIssue(resolveToken, approval('createIssue')),
    addIssueComment: addIssueComment(resolveToken, approval('addIssueComment')),
    updateIssueComment: updateIssueComment(resolveToken, approval('updateIssueComment')),
    deleteIssueComment: deleteIssueComment(resolveToken, approval('deleteIssueComment')),
    closeIssue: closeIssue(resolveToken, approval('closeIssue')),
    updateIssue: updateIssue(resolveToken, approval('updateIssue')),
    listLabels: listLabels(resolveToken),
    addLabels: addLabels(resolveToken, approval('addLabels')),
    removeLabel: removeLabel(resolveToken, approval('removeLabel')),
    createLabel: createLabel(resolveToken, approval('createLabel')),
    updateLabel: updateLabel(resolveToken, approval('updateLabel')),
    deleteLabel: deleteLabel(resolveToken, approval('deleteLabel')),
    addAssignees: addAssignees(resolveToken, approval('addAssignees')),
    removeAssignees: removeAssignees(resolveToken, approval('removeAssignees')),
    listMilestones: listMilestones(resolveToken),
    listSubIssues: listSubIssues(resolveToken),
    addSubIssue: addSubIssue(resolveToken, approval('addSubIssue')),
    listIssueReactions: listIssueReactions(resolveToken),
    addIssueReaction: addIssueReaction(resolveToken, approval('addIssueReaction')),
    listCommentReactions: listCommentReactions(resolveToken),
    addCommentReaction: addCommentReaction(resolveToken, approval('addCommentReaction')),
    listDiscussions: listDiscussions(resolveToken),
    getDiscussion: getDiscussion(resolveToken),
    addDiscussionComment: addDiscussionComment(resolveToken, approval('addDiscussionComment')),
    listNotifications: listNotifications(resolveToken),
    markNotificationRead: markNotificationRead(resolveToken, approval('markNotificationRead')),
    listGists: listGists(resolveToken),
    getGist: getGist(resolveToken),
    listGistComments: listGistComments(resolveToken),
    createGist: createGist(resolveToken, approval('createGist')),
    updateGist: updateGist(resolveToken, approval('updateGist')),
    deleteGist: deleteGist(resolveToken, approval('deleteGist')),
    createGistComment: createGistComment(resolveToken, approval('createGistComment')),
    listWorkflows: listWorkflows(resolveToken),
    listWorkflowRuns: listWorkflowRuns(resolveToken),
    getWorkflowRun: getWorkflowRun(resolveToken),
    listWorkflowJobs: listWorkflowJobs(resolveToken),
    getWorkflowJobLogs: getWorkflowJobLogs(resolveToken),
    triggerWorkflow: triggerWorkflow(resolveToken, approval('triggerWorkflow')),
    cancelWorkflowRun: cancelWorkflowRun(resolveToken, approval('cancelWorkflowRun')),
    rerunWorkflowRun: rerunWorkflowRun(resolveToken, approval('rerunWorkflowRun')),
    listCheckRuns: listCheckRuns(resolveToken),
    getCombinedStatus: getCombinedStatus(resolveToken),
    createCommitStatus: createCommitStatus(resolveToken, approval('createCommitStatus')),
    getCiFailureContext: getCiFailureContext(resolveToken),
    listReleases: listReleases(resolveToken),
    getLatestRelease: getLatestRelease(resolveToken),
    getRelease: getRelease(resolveToken),
    getReleaseContext: getReleaseContext(resolveToken),
    createRelease: createRelease(resolveToken, approval('createRelease')),
    updateRelease: updateRelease(resolveToken, approval('updateRelease')),
    deleteRelease: deleteRelease(resolveToken, approval('deleteRelease')),
  } satisfies AllGithubTools

  if (overrides) {
    for (const [name, toolOverrides] of Object.entries(overrides)) {
      if (name in allTools && toolOverrides) {
        const key = name as keyof typeof allTools
        Object.assign(allTools, { [key]: { ...allTools[key], ...toolOverrides } })
      }
    }
  }

  // A dry run asks nobody; each result reports what approval would have decided instead.
  const wouldApprove = async (name: GithubWriteToolName, input: unknown, options: { toolCallId: string, messages: ModelMessage[] }): Promise<GithubDryRunApproval> => {
    const override = overrides?.[name]?.needsApproval
    if (override !== undefined) return { required: (typeof override === 'function' ? await override(input, { ...options, context: undefined }) : override) === true }
    const status = await resolveAiSdkToolApproval(name, requireApproval, evaluation)(input, options)
    if (status === undefined || status === 'user-approval') return { required: status === 'user-approval' }
    return { required: status.type === 'user-approval', reason: status.reason }
  }
  const withDryRun = (name: GithubToolName, tool: GithubTool): GithubTool => dryRun && isGithubWriteToolName(name)
    ? { ...tool, needsApproval: false, execute: async (args, { toolCallId, messages }) => dryRunWrite(name, args as Record<string, unknown>, guardrails, () => wouldApprove(name, args, { toolCallId, messages })) }
    : tool
  const scoped = bindToolsContext(
    Object.fromEntries(
      Object.entries(allTools).map(([name, tool]) => [name, withStrippedRateLimit(withDryRun(name as GithubToolName, tool))]),
    ) as typeof allTools,
    context,
  )

  if (!allowed) return scoped

  return Object.fromEntries(
    Object.entries(scoped).filter(([name]) => allowed.has(name as GithubToolName))
  ) as Pick<typeof scoped, GithubToolName>
}

// A call the guardrails block fails in `execute`, so nobody is asked to approve it first.
function guardedApproval(name: GithubWriteToolName, needsApproval: GithubTool['needsApproval'], guardrails: GithubToolsOptions['guardrails']): GithubTool['needsApproval'] {
  if (!guardrails) return needsApproval
  return async (input, options) => {
    if (guardrailViolation(githubTokenCall(name, input as Record<string, unknown>), guardrails)) return false
    return typeof needsApproval === 'function' ? needsApproval(input, options) : needsApproval === true
  }
}

function withStrippedRateLimit(tool: GithubTool): GithubTool {
  const inner = tool.toModelOutput
  return {
    ...tool,
    toModelOutput: (options) => {
      const next = { ...options, output: stripRateLimit(options.output) }
      if (inner) return inner(next)
      return { type: 'json' as const, value: next.output }
    },
  }
}

export type GithubTools = AllGithubTools & ToolSet

// Re-export individual tool factories for cherry-picking
export { createOctokit } from './client'
export { getRepository, listBranches, getFileContent, getRepositoryTree, createBranch, deleteBranch, forkRepository, createRepository, createOrUpdateFile, editFiles, getBranchRules, getCollaboratorPermission } from './tools/repository'
export { listPullRequests, getPullRequest, createPullRequest, mergePullRequest, updatePullRequest, addPullRequestComment, updatePullRequestComment, deletePullRequestComment, listPullRequestFiles, listPullRequestReviews, listPullRequestReviewThreads, createPullRequestReview, replyToReviewComment, resolveReviewThread, requestReviewers, enablePullRequestAutoMerge, disablePullRequestAutoMerge, updatePullRequestBranch } from './tools/pull-requests'
export { listIssues, getIssue, listIssueComments, createIssue, addIssueComment, updateIssueComment, deleteIssueComment, closeIssue, updateIssue, listLabels, addLabels, removeLabel, createLabel, updateLabel, deleteLabel, addAssignees, removeAssignees, listMilestones, listSubIssues, addSubIssue } from './tools/issues'
export { listIssueReactions, addIssueReaction, listCommentReactions, addCommentReaction } from './tools/reactions'
export { listDiscussions, getDiscussion, addDiscussionComment } from './tools/discussions'
export { listNotifications, markNotificationRead } from './tools/notifications'
export { searchCode, searchRepositories, searchIssues } from './tools/search'
export { listCommits, getCommit, getBlame, compareCommits } from './tools/commits'
export { listGists, getGist, listGistComments, createGist, updateGist, deleteGist, createGistComment } from './tools/gists'
export { listWorkflows, listWorkflowRuns, getWorkflowRun, listWorkflowJobs, getWorkflowJobLogs, triggerWorkflow, cancelWorkflowRun, rerunWorkflowRun } from './tools/workflows'
export { listCheckRuns, getCombinedStatus, createCommitStatus } from './tools/checks'
export { listCodeScanningAlerts, listDependabotAlerts, listSecretScanningAlerts } from './tools/security'
export { listReleases, getLatestRelease, getRelease, createRelease, updateRelease, deleteRelease } from './tools/releases'
export { listPullRequestArtifacts, getPullRequestArtifact, publishPullRequestArtifact, deletePullRequestArtifact } from './tools/pull-request-artifacts'
export { getPullRequestContext, getIssueContext, getReleaseContext, getCiFailureContext } from './tools/bundles'
export type { GithubRateLimit } from './core/rate-limit'
export { githubToolsErrors } from './core/errors'
export type { CommitIdentity, CommitToolOptions, GithubTool, Octokit, ToolOptions, ToolOverrides } from './types'
export type { GithubTokenCall, GithubTokenInput } from './core/token'
export { resolveGithubToken } from './core/token'
export { createGithubAgent } from './agents'
export type { CreateGithubAgentOptions } from './agents'
