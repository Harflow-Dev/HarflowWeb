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
import { populatedSidebarData } from './sidebarFixtures'

export const MOCK_REPOSITORIES: readonly RepositoryOption[] = [
  { id: asRepositoryId('repo-mcp'), label: 'HarflowMCP' },
  { id: asRepositoryId('repo-mac'), label: 'HarflowMac' },
  { id: asRepositoryId('repo-design'), label: 'HarflowDesign' },
]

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
  },
  {
    id: asHarnessId('antigravity'),
    label: 'Antigravity',
    available: false,
    unavailableReason: 'Not installed',
    defaultModelId: null,
    models: [],
    accessLevels: ['read_only'],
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
 * Specimen centered-harness-open (Design 854caae): labelled Harness/Model
 * selects with Unavailable harness selected and always disabled.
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
    // Specimen Model select shows Claude Code's labels with Default selected
    // while Unavailable harness remains the selected, disabled Harness option.
    defaultModelId: asModelId('claude-default'),
    models: [
      { id: asModelId('claude-default'), label: 'Default' },
      { id: asModelId('opus-5.5'), label: 'Opus 5.5' },
      { id: asModelId('sonnet-5.5'), label: 'Sonnet 5.5' },
    ],
    accessLevels: ['read_only'],
  }
  return {
    repositories: MOCK_REPOSITORIES,
    harnesses: [claude, codex, vibe, unavailable],
    accessOptions: MOCK_ACCESS,
    selectedRepositoryId: asRepositoryId('repo-mcp'),
    selectedHarnessId: asHarnessId('unavailable'),
    selectedModelId: asModelId('claude-default'),
    selectedAccess: 'read_only',
    qualification: 'unqualified',
  }
}

export function populatedSidebar(): SidebarData {
  return populatedSidebarData()
}

export function emptySidebar(): SidebarData {
  return {
    needsYouCount: 0,
    coverageIncomplete: false,
    coverageNote: null,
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
