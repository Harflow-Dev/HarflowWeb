/**
 * Deterministic mock presentation fixtures.
 *
 * Repository discovery is mock-only (future server repos) — not a ctl endpoint.
 * Harness/model names are fixture data, not claims about installed software.
 *
 * Launch outcome shapes cite HarflowMCP 0.0.10
 * commit 8a936de61b5f9f2fdff671b65b5384259267350b
 * contracts/v1/ctl-launch-run-{accepted,refused,unknown}.json
 */

import {
  asHarnessId,
  asModelId,
  asRepositoryId,
  type AccessOption,
  type ComposerContext,
  type HarnessOption,
  type RepositoryOption,
  type SidebarData,
} from '../../model'
import { notReadObservation } from './backendModelsFixtures'
import {
  EXISTING_REPOSITORY_PATHS,
  PICKER_REPOSITORIES,
  RECENT_REPOSITORY_PATHS,
  REPO_PATH_MCP,
} from './repositoryPickerFixtures'
import { populatedSidebarData } from './sidebarFixtures'

export const MOCK_REPOSITORIES: readonly RepositoryOption[] = PICKER_REPOSITORIES

export const MOCK_HARNESSES: readonly HarnessOption[] = [
  {
    id: asHarnessId('claude'),
    label: 'Claude Code',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('opus-5.5'),
    models: [
      { id: asModelId('opus-5.5'), label: 'Opus 5.5' },
      { id: asModelId('sonnet-5.5'), label: 'Sonnet 5.5' },
      { id: asModelId('haiku-5'), label: 'Haiku 5' },
    ],
    accessLevels: ['read_only', 'edit_repo', 'publish'],
  },
  {
    id: asHarnessId('codex'),
    label: 'Codex',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('gpt-6-astra'),
    models: [{ id: asModelId('gpt-6-astra'), label: 'gpt-6-astra' }],
    accessLevels: ['read_only', 'edit_repo', 'publish'],
  },
  {
    id: asHarnessId('opencode'),
    label: 'Opencode',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('claude-sonnet-5'),
    models: [{ id: asModelId('claude-sonnet-5'), label: 'claude-sonnet-5' }],
    accessLevels: ['read_only', 'edit_repo'],
  },
  {
    id: asHarnessId('vibe'),
    label: 'Mistral Vibe',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('vibe-default'),
    models: [{ id: asModelId('vibe-default'), label: 'Default model' }],
    accessLevels: ['read_only', 'edit_repo'],
    acceptsModel: false,
  },
  {
    id: asHarnessId('antigravity'),
    label: 'Antigravity',
    available: false,
    unavailableReason: 'Not installed',
    defaultModelId: null,
    models: [],
    accessLevels: ['read_only'],
    notInstalled: true,
  },
  {
    id: asHarnessId('cursor'),
    label: 'Cursor',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('auto'),
    models: [
      { id: asModelId('auto'), label: 'Auto', default: true },
      { id: asModelId('gpt-5.3-codex'), label: 'Codex 5.3' },
    ],
    accessLevels: ['read_only', 'edit_repo', 'publish'],
  },
  {
    id: asHarnessId('unavailable'),
    label: 'Unavailable harness',
    available: false,
    unavailableReason: 'Not available',
    defaultModelId: asModelId('unavailable-default'),
    models: [{ id: asModelId('unavailable-default'), label: 'Default' }],
    accessLevels: ['read_only'],
  },
]

export const MOCK_ACCESS: readonly AccessOption[] = [
  {
    id: 'read_only',
    label: 'Read-only',
    hint: 'Reads files, cannot change them',
    available: true,
  },
  {
    id: 'edit_repo',
    label: 'Can edit this repo',
    hint: 'Edits files in the selected repository',
    available: true,
  },
  {
    id: 'publish',
    label: 'Can publish',
    hint: 'Commits, pushes and opens pull requests',
    available: true,
  },
  {
    id: 'full',
    label: 'Full access',
    hint: 'Not available for this harness',
    available: false,
  },
]

export function populatedComposer(): ComposerContext {
  return {
    repositories: MOCK_REPOSITORIES,
    harnesses: MOCK_HARNESSES,
    accessOptions: MOCK_ACCESS,
    selectedRepositoryId: asRepositoryId('repo-mcp'),
    selectedHarnessId: asHarnessId('claude'),
    selectedModelId: asModelId('opus-5.5'),
    selectedAccess: 'edit_repo',
    qualification: 'ready',
    recentRepositoryPaths: RECENT_REPOSITORY_PATHS,
    existingRepositoryPaths: EXISTING_REPOSITORY_PATHS,
  }
}

/** Harness options still being discovered — Start stays disabled. */
export function checkingComposer(): ComposerContext {
  return { ...populatedComposer(), qualification: 'checking' }
}

/** No qualified harness — Start stays disabled with the drawn explanation. */
export function unqualifiedComposer(): ComposerContext {
  return { ...populatedComposer(), qualification: 'unqualified' }
}

/**
 * Specimen centered-harness-open (Design 854caae + model field amendment
 * 2026-11-15): Unavailable harness selected; Model combo is Default-only
 * (not_read — no listing for an unavailable harness).
 */
export function unavailableHarnessComposer(): ComposerContext {
  const claude: HarnessOption = {
    id: asHarnessId('claude'),
    label: 'Claude Code',
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId('claude-default'),
    models: [
      { id: asModelId('claude-default'), label: 'Default' },
      { id: asModelId('opus-5.5'), label: 'Opus 5.5' },
      { id: asModelId('sonnet-5.5'), label: 'Sonnet 5.5' },
    ],
    accessLevels: ['read_only', 'edit_repo', 'publish'],
  }
  const codex = MOCK_HARNESSES.find((h) => h.id === asHarnessId('codex'))
  const vibe = MOCK_HARNESSES.find((h) => h.id === asHarnessId('vibe'))
  if (codex === undefined || vibe === undefined) {
    throw new Error('centered harness-open fixture requires Codex and Vibe')
  }
  const unavailable: HarnessOption = {
    id: asHarnessId('unavailable'),
    label: 'Unavailable harness',
    available: false,
    unavailableReason: 'Not available',
    defaultModelId: null,
    models: [],
    accessLevels: ['read_only'],
    modelsListing: notReadObservation(),
  }
  return {
    repositories: MOCK_REPOSITORIES,
    harnesses: [claude, codex, vibe, unavailable],
    accessOptions: MOCK_ACCESS,
    selectedRepositoryId: asRepositoryId('repo-mcp'),
    selectedHarnessId: asHarnessId('unavailable'),
    selectedModelId: null,
    selectedAccess: 'read_only',
    qualification: 'unqualified',
    recentRepositoryPaths: RECENT_REPOSITORY_PATHS,
    existingRepositoryPaths: EXISTING_REPOSITORY_PATHS,
  }
}

/** Amendment drafts for grow / capped / unknown specimens (Design 9d64bfd). */
export const CENTERED_READY_DRAFT = 'Review the delivery queue'

export const CENTERED_GROWING_DRAFT =
  'Review the delivery queue for the nightly dependency audit, summarize each failure with its owning workflow and the failing node, and open a follow-up task that covers the two harnesses still reporting unsupported effort levels. Include the run number in each summary.'

export const CENTERED_CAPPED_DRAFT =
  'Review the nightly dependency audit results for the HarflowMCP repository and prepare a short written digest. For each failed run, name the owning workflow, the failing node, the harness and model that reported it, and the turn where the failure appeared. Separate genuine regressions from known upstream flakes by checking the two most recent audited revisions side by side. Where a fix is obvious, open a follow-up task that names the repository, quotes the failing node, and lists the affected workflows so the next reviewer can start immediately. Do not start any code changes yourself. Post the finished digest with one line per failure, a short overall conclusion, and the follow-up task link, so the queue can be triaged before the next nightly run.'

export { REPO_PATH_MCP }

export function populatedSidebar(): SidebarData {
  return populatedSidebarData()
}

export function emptySidebar(): SidebarData {
  return {
    needsYouCount: 0,
    coverageIncomplete: false,
    coverageNote: null,
    refreshFailure: null,
    running: [],
    recentListing: { kind: 'ready', rows: [], nextCursor: null, hasMore: false },
  }
}

export function partialSidebar(): SidebarData {
  return {
    needsYouCount: 1,
    coverageIncomplete: true,
    coverageNote:
      'Proposal: partial sidebar coverage shown as incomplete — not a design-approved specimen.',
    refreshFailure: null,
    running: [
      {
        id: 'run-partial',
        title: 'Fix flaky slot release test',
        meta: '04:12',
        glyph: 'running',
        mappedTaskId: null,
        mappedParallelGroupId: null,
      },
    ],
    recentListing: { kind: 'ready', rows: [], nextCursor: null, hasMore: false },
  }
}
