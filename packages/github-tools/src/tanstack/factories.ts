import { toolFactory } from './tools'

/** Create the TanStack `getRepository` server tool. */
export const getRepository = toolFactory('getRepository')

/** Create the TanStack `listBranches` server tool. */
export const listBranches = toolFactory('listBranches')

/** Create the TanStack `getFileContent` server tool. */
export const getFileContent = toolFactory('getFileContent')

/** Create the TanStack `getRepositoryTree` server tool. */
export const getRepositoryTree = toolFactory('getRepositoryTree')

/** Create the TanStack `createBranch` server tool. */
export const createBranch = toolFactory('createBranch')

/** Create the TanStack `deleteBranch` server tool. */
export const deleteBranch = toolFactory('deleteBranch')

/** Create the TanStack `forkRepository` server tool. */
export const forkRepository = toolFactory('forkRepository')

/** Create the TanStack `createRepository` server tool. */
export const createRepository = toolFactory('createRepository')

/** Create the TanStack `createOrUpdateFile` server tool. */
export const createOrUpdateFile = toolFactory('createOrUpdateFile')

/** Create the TanStack `editFiles` server tool. */
export const editFiles = toolFactory('editFiles')

/** Create the TanStack `listPullRequests` server tool. */
export const listPullRequests = toolFactory('listPullRequests')

/** Create the TanStack `getPullRequest` server tool. */
export const getPullRequest = toolFactory('getPullRequest')

/** Create the TanStack `createPullRequest` server tool. */
export const createPullRequest = toolFactory('createPullRequest')

/** Create the TanStack `mergePullRequest` server tool. */
export const mergePullRequest = toolFactory('mergePullRequest')

/** Create the TanStack `enablePullRequestAutoMerge` server tool. */
export const enablePullRequestAutoMerge = toolFactory('enablePullRequestAutoMerge')

/** Create the TanStack `disablePullRequestAutoMerge` server tool. */
export const disablePullRequestAutoMerge = toolFactory('disablePullRequestAutoMerge')

/** Create the TanStack `getBranchRules` server tool. */
export const getBranchRules = toolFactory('getBranchRules')

/** Create the TanStack `getCollaboratorPermission` server tool. */
export const getCollaboratorPermission = toolFactory('getCollaboratorPermission')

/** Create the TanStack `updatePullRequest` server tool. */
export const updatePullRequest = toolFactory('updatePullRequest')

/** Create the TanStack `updatePullRequestBranch` server tool. */
export const updatePullRequestBranch = toolFactory('updatePullRequestBranch')

/** Create the TanStack `addPullRequestComment` server tool. */
export const addPullRequestComment = toolFactory('addPullRequestComment')

/** Create the TanStack `updatePullRequestComment` server tool. */
export const updatePullRequestComment = toolFactory('updatePullRequestComment')

/** Create the TanStack `deletePullRequestComment` server tool. */
export const deletePullRequestComment = toolFactory('deletePullRequestComment')

/** Create the TanStack `listPullRequestFiles` server tool. */
export const listPullRequestFiles = toolFactory('listPullRequestFiles')

/** Create the TanStack `listPullRequestReviews` server tool. */
export const listPullRequestReviews = toolFactory('listPullRequestReviews')

/** Create the TanStack `createPullRequestReview` server tool. */
export const createPullRequestReview = toolFactory('createPullRequestReview')

/** Create the TanStack `listPullRequestReviewThreads` server tool. */
export const listPullRequestReviewThreads = toolFactory('listPullRequestReviewThreads')

/** Create the TanStack `replyToReviewComment` server tool. */
export const replyToReviewComment = toolFactory('replyToReviewComment')

/** Create the TanStack `resolveReviewThread` server tool. */
export const resolveReviewThread = toolFactory('resolveReviewThread')

/** Create the TanStack `requestReviewers` server tool. */
export const requestReviewers = toolFactory('requestReviewers')

/** Create the TanStack `listPullRequestArtifacts` server tool. */
export const listPullRequestArtifacts = toolFactory('listPullRequestArtifacts')

/** Create the TanStack `getPullRequestArtifact` server tool. */
export const getPullRequestArtifact = toolFactory('getPullRequestArtifact')

/** Create the TanStack `publishPullRequestArtifact` server tool. */
export const publishPullRequestArtifact = toolFactory('publishPullRequestArtifact')

/** Create the TanStack `deletePullRequestArtifact` server tool. */
export const deletePullRequestArtifact = toolFactory('deletePullRequestArtifact')

/** Create the TanStack `getPullRequestContext` server tool. */
export const getPullRequestContext = toolFactory('getPullRequestContext')

/** Create the TanStack `getIssueContext` server tool. */
export const getIssueContext = toolFactory('getIssueContext')

/** Create the TanStack `listIssues` server tool. */
export const listIssues = toolFactory('listIssues')

/** Create the TanStack `getIssue` server tool. */
export const getIssue = toolFactory('getIssue')

/** Create the TanStack `listIssueComments` server tool. */
export const listIssueComments = toolFactory('listIssueComments')

/** Create the TanStack `createIssue` server tool. */
export const createIssue = toolFactory('createIssue')

/** Create the TanStack `addIssueComment` server tool. */
export const addIssueComment = toolFactory('addIssueComment')

/** Create the TanStack `updateIssueComment` server tool. */
export const updateIssueComment = toolFactory('updateIssueComment')

/** Create the TanStack `deleteIssueComment` server tool. */
export const deleteIssueComment = toolFactory('deleteIssueComment')

/** Create the TanStack `closeIssue` server tool. */
export const closeIssue = toolFactory('closeIssue')

/** Create the TanStack `updateIssue` server tool. */
export const updateIssue = toolFactory('updateIssue')

/** Create the TanStack `listLabels` server tool. */
export const listLabels = toolFactory('listLabels')

/** Create the TanStack `addLabels` server tool. */
export const addLabels = toolFactory('addLabels')

/** Create the TanStack `removeLabel` server tool. */
export const removeLabel = toolFactory('removeLabel')

/** Create the TanStack `createLabel` server tool. */
export const createLabel = toolFactory('createLabel')

/** Create the TanStack `updateLabel` server tool. */
export const updateLabel = toolFactory('updateLabel')

/** Create the TanStack `deleteLabel` server tool. */
export const deleteLabel = toolFactory('deleteLabel')

/** Create the TanStack `addAssignees` server tool. */
export const addAssignees = toolFactory('addAssignees')

/** Create the TanStack `removeAssignees` server tool. */
export const removeAssignees = toolFactory('removeAssignees')

/** Create the TanStack `listMilestones` server tool. */
export const listMilestones = toolFactory('listMilestones')

/** Create the TanStack `listSubIssues` server tool. */
export const listSubIssues = toolFactory('listSubIssues')

/** Create the TanStack `addSubIssue` server tool. */
export const addSubIssue = toolFactory('addSubIssue')

/** Create the TanStack `listIssueReactions` server tool. */
export const listIssueReactions = toolFactory('listIssueReactions')

/** Create the TanStack `addIssueReaction` server tool. */
export const addIssueReaction = toolFactory('addIssueReaction')

/** Create the TanStack `listCommentReactions` server tool. */
export const listCommentReactions = toolFactory('listCommentReactions')

/** Create the TanStack `addCommentReaction` server tool. */
export const addCommentReaction = toolFactory('addCommentReaction')

/** Create the TanStack `listDiscussions` server tool. */
export const listDiscussions = toolFactory('listDiscussions')

/** Create the TanStack `getDiscussion` server tool. */
export const getDiscussion = toolFactory('getDiscussion')

/** Create the TanStack `addDiscussionComment` server tool. */
export const addDiscussionComment = toolFactory('addDiscussionComment')

/** Create the TanStack `listNotifications` server tool. */
export const listNotifications = toolFactory('listNotifications')

/** Create the TanStack `markNotificationRead` server tool. */
export const markNotificationRead = toolFactory('markNotificationRead')

/** Create the TanStack `searchCode` server tool. */
export const searchCode = toolFactory('searchCode')

/** Create the TanStack `searchRepositories` server tool. */
export const searchRepositories = toolFactory('searchRepositories')

/** Create the TanStack `searchIssues` server tool. */
export const searchIssues = toolFactory('searchIssues')

/** Create the TanStack `listCommits` server tool. */
export const listCommits = toolFactory('listCommits')

/** Create the TanStack `getCommit` server tool. */
export const getCommit = toolFactory('getCommit')

/** Create the TanStack `getBlame` server tool. */
export const getBlame = toolFactory('getBlame')

/** Create the TanStack `compareCommits` server tool. */
export const compareCommits = toolFactory('compareCommits')

/** Create the TanStack `listGists` server tool. */
export const listGists = toolFactory('listGists')

/** Create the TanStack `getGist` server tool. */
export const getGist = toolFactory('getGist')

/** Create the TanStack `listGistComments` server tool. */
export const listGistComments = toolFactory('listGistComments')

/** Create the TanStack `createGist` server tool. */
export const createGist = toolFactory('createGist')

/** Create the TanStack `updateGist` server tool. */
export const updateGist = toolFactory('updateGist')

/** Create the TanStack `deleteGist` server tool. */
export const deleteGist = toolFactory('deleteGist')

/** Create the TanStack `createGistComment` server tool. */
export const createGistComment = toolFactory('createGistComment')

/** Create the TanStack `listWorkflows` server tool. */
export const listWorkflows = toolFactory('listWorkflows')

/** Create the TanStack `listWorkflowRuns` server tool. */
export const listWorkflowRuns = toolFactory('listWorkflowRuns')

/** Create the TanStack `getWorkflowRun` server tool. */
export const getWorkflowRun = toolFactory('getWorkflowRun')

/** Create the TanStack `listWorkflowJobs` server tool. */
export const listWorkflowJobs = toolFactory('listWorkflowJobs')

/** Create the TanStack `getWorkflowJobLogs` server tool. */
export const getWorkflowJobLogs = toolFactory('getWorkflowJobLogs')

/** Create the TanStack `triggerWorkflow` server tool. */
export const triggerWorkflow = toolFactory('triggerWorkflow')

/** Create the TanStack `cancelWorkflowRun` server tool. */
export const cancelWorkflowRun = toolFactory('cancelWorkflowRun')

/** Create the TanStack `rerunWorkflowRun` server tool. */
export const rerunWorkflowRun = toolFactory('rerunWorkflowRun')

/** Create the TanStack `listCheckRuns` server tool. */
export const listCheckRuns = toolFactory('listCheckRuns')

/** Create the TanStack `getCombinedStatus` server tool. */
export const getCombinedStatus = toolFactory('getCombinedStatus')

/** Create the TanStack `createCommitStatus` server tool. */
export const createCommitStatus = toolFactory('createCommitStatus')

/** Create the TanStack `getCiFailureContext` server tool. */
export const getCiFailureContext = toolFactory('getCiFailureContext')

/** Create the TanStack `listReleases` server tool. */
export const listReleases = toolFactory('listReleases')

/** Create the TanStack `getLatestRelease` server tool. */
export const getLatestRelease = toolFactory('getLatestRelease')

/** Create the TanStack `getRelease` server tool. */
export const getRelease = toolFactory('getRelease')

/** Create the TanStack `getReleaseContext` server tool. */
export const getReleaseContext = toolFactory('getReleaseContext')

/** Create the TanStack `createRelease` server tool. */
export const createRelease = toolFactory('createRelease')

/** Create the TanStack `updateRelease` server tool. */
export const updateRelease = toolFactory('updateRelease')

/** Create the TanStack `deleteRelease` server tool. */
export const deleteRelease = toolFactory('deleteRelease')

/** Create the TanStack `listCodeScanningAlerts` server tool. */
export const listCodeScanningAlerts = toolFactory('listCodeScanningAlerts')

/** Create the TanStack `listDependabotAlerts` server tool. */
export const listDependabotAlerts = toolFactory('listDependabotAlerts')

/** Create the TanStack `listSecretScanningAlerts` server tool. */
export const listSecretScanningAlerts = toolFactory('listSecretScanningAlerts')
