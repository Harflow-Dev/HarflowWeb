/**
 * Repository picker fixture paths (Design 56b49cb / repository-picker.md).
 * Paths are fixtures only — not a filesystem probe.
 */

import { asRepositoryId, type RepositoryOption } from '../../model'

export const REPO_PATH_MCP = '/Users/me/Code/HarflowMCP'
export const REPO_PATH_DESIGN = '/Users/me/Code/HarflowDesign'
export const REPO_PATH_ONBOARDING =
  '/Users/me/Code/clients/customer-onboarding-service-integration-tests'
export const REPO_PATH_WORKTREE_A =
  '/Users/me/Code/worktrees/harflow-mac-repository-picker-recent-chips-review-e2f0c3'
export const REPO_PATH_WORKTREE_B =
  '/Users/me/Code/worktrees/harflow-mac-repository-picker-recent-chips-review-9b41d7'
export const REPO_PATH_WEB = '/Users/me/Code/HarflowWeb'
/** Typo path for centered-repository-invalid. */
export const REPO_PATH_INVALID = '/Users/me/Code/HarflowMPC'

/** Newest first — five recents from the approved drawing. */
export const RECENT_REPOSITORY_PATHS: readonly string[] = [
  REPO_PATH_MCP,
  REPO_PATH_DESIGN,
  REPO_PATH_ONBOARDING,
  REPO_PATH_WORKTREE_A,
  REPO_PATH_WORKTREE_B,
]

/** Folders the fixture treats as existing (recents + Choose folder target). */
export const EXISTING_REPOSITORY_PATHS: readonly string[] = [
  ...RECENT_REPOSITORY_PATHS,
  REPO_PATH_WEB,
]

export const PICKER_REPOSITORIES: readonly RepositoryOption[] = [
  {
    id: asRepositoryId('repo-mcp'),
    label: 'HarflowMCP',
    path: REPO_PATH_MCP,
  },
  {
    id: asRepositoryId('repo-design'),
    label: 'HarflowDesign',
    path: REPO_PATH_DESIGN,
  },
  {
    id: asRepositoryId('repo-onboarding'),
    label: 'customer-onboarding-service-integration-tests',
    path: REPO_PATH_ONBOARDING,
  },
  {
    id: asRepositoryId('repo-worktree-a'),
    label: 'harflow-mac-repository-picker-recent-chips-review-e2f0c3',
    path: REPO_PATH_WORKTREE_A,
  },
  {
    id: asRepositoryId('repo-worktree-b'),
    label: 'harflow-mac-repository-picker-recent-chips-review-9b41d7',
    path: REPO_PATH_WORKTREE_B,
  },
  {
    id: asRepositoryId('repo-web'),
    label: 'HarflowWeb',
    path: REPO_PATH_WEB,
  },
  {
    id: asRepositoryId('repo-mac'),
    label: 'HarflowMac',
    path: '/Users/me/Code/HarflowMac',
  },
]
