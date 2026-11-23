/**
 * Advisory backend-models.v1 fixtures for centered model picker states.
 * Rows follow HarflowMCP ctl-backend-models-*.json shapes (Design f8d7147).
 */

import {
  asHarnessId,
  asModelId,
  type BackendModelsListing,
  type BackendModelsReason,
  type BackendModelsSource,
  type HarnessModelsObservation,
  type HarnessOption,
} from '../../model'

const OBSERVED = '2026-11-15T12:00:00Z'

export function listingBase(
  backend: string,
  partial: Partial<BackendModelsListing> &
    Pick<BackendModelsListing, 'state'>,
): BackendModelsListing {
  return {
    backend,
    reason: null,
    source: null,
    scope: 'user',
    advisory: true,
    harness_version: null,
    source_observed_at: null,
    observed_at: OBSERVED,
    truncated: false,
    dropped_count: 0,
    models: [],
    ...partial,
  }
}

export function claudeAvailableListing(): BackendModelsListing {
  return listingBase('claude', {
    state: 'available',
    source: 'documented_aliases',
    models: [
      {
        id: asModelId('fable'),
        label: 'Fable',
        default: null,
        effort_levels: null,
      },
      {
        id: asModelId('opus'),
        label: 'Opus',
        default: null,
        effort_levels: null,
      },
      {
        id: asModelId('sonnet'),
        label: 'Sonnet',
        default: null,
        effort_levels: null,
      },
    ],
  })
}

export function codexAvailableListing(): BackendModelsListing {
  return listingBase('codex', {
    state: 'available',
    source: 'harness_cache',
    models: [
      {
        id: asModelId('gpt-6.1-sol'),
        label: 'GPT-6.1-Sol',
        default: null,
        effort_levels: null,
      },
      {
        id: asModelId('gpt-6-astra'),
        label: 'GPT-6-Astra',
        default: null,
        effort_levels: null,
      },
    ],
  })
}

export function cursorAvailableListing(): BackendModelsListing {
  return listingBase('cursor', {
    state: 'available',
    source: 'cli_output',
    models: [
      {
        id: asModelId('auto'),
        label: 'Auto',
        default: true,
        effort_levels: null,
      },
      {
        id: asModelId('gpt-5.3-codex'),
        label: 'Codex 5.3',
        default: null,
        effort_levels: null,
      },
      {
        id: asModelId('gpt-5.3-codex-high'),
        label: 'Codex 5.3 High',
        default: null,
        effort_levels: null,
      },
    ],
  })
}

const OPENCODE_NAMED: readonly {
  readonly id: string
  readonly label: string
}[] = [
  { id: 'opencode/beam-free', label: 'Beam Free' },
  { id: 'opencode/big-pickle', label: 'Big Pickle' },
  { id: 'anthropic/claude-opus-4-5', label: 'Claude Opus 4.5 (latest)' },
  { id: 'openai/gpt-5', label: 'GPT-5' },
  { id: 'opencode-go/deepseek-v4-pro', label: 'DeepSeek V4 Pro' },
  { id: 'opencode-go/gpt-5.6-luna', label: 'GPT-5.6 Luna' },
]

/** Truncated Opencode listing (400 illustrative rows). */
export function opencodeTruncatedListing(
  droppedCount = 0,
): BackendModelsListing {
  const models = OPENCODE_NAMED.map((row) => ({
    id: asModelId(row.id),
    label: row.label,
    default: null as boolean | null,
    effort_levels: null as readonly string[] | null,
  }))
  for (let i = models.length + 1; models.length < 400; i += 1) {
    const n = String(i).padStart(3, '0')
    models.push({
      id: asModelId(`openrouter/community/model-${n}`),
      label: `Community model ${i}`,
      default: null,
      effort_levels: null,
    })
  }
  return listingBase('opencode', {
    state: 'available',
    source: 'cli_output',
    truncated: true,
    dropped_count: droppedCount,
    models,
  })
}

export function unavailableListing(
  backend: string,
  reason: BackendModelsReason,
  source: BackendModelsSource | null,
): BackendModelsListing {
  return listingBase(backend, {
    state: 'unavailable',
    reason,
    source,
  })
}

/** Default unavailable scenario: Codex source_missing / harness_cache. */
export function codexUnavailableListing(
  reason: BackendModelsReason = 'source_missing',
): BackendModelsListing {
  const source: BackendModelsSource | null =
    reason === 'source_missing' ? 'harness_cache' : 'cli_output'
  return unavailableListing('codex', reason, source)
}

export function antigravityNotInstalledListing(): BackendModelsListing {
  return listingBase('antigravity', { state: 'not_installed' })
}

export function readyObservation(
  listing: BackendModelsListing,
): HarnessModelsObservation {
  return { kind: 'ready', listing }
}

export function loadingObservation(): HarnessModelsObservation {
  return { kind: 'loading' }
}

export function notReadObservation(): HarnessModelsObservation {
  return { kind: 'not_read' }
}

export function modelPickerHarnesses(options: {
  readonly selectedId: string
  readonly listingForSelected: HarnessModelsObservation
  readonly qualification?: 'ready' | 'unqualified'
}): readonly HarnessOption[] {
  const selected = asHarnessId(options.selectedId)
  return [
    {
      id: asHarnessId('claude'),
      label: 'Claude Code',
      available: true,
      unavailableReason: null,
      defaultModelId: asModelId('fable'),
      models: [],
      accessLevels: ['read_only', 'edit_repo', 'publish'],
      modelsListing:
        selected === asHarnessId('claude')
          ? options.listingForSelected
          : readyObservation(claudeAvailableListing()),
    },
    {
      id: asHarnessId('codex'),
      label: 'Codex',
      available: true,
      unavailableReason: null,
      defaultModelId: asModelId('gpt-6-astra'),
      models: [],
      accessLevels: ['read_only', 'edit_repo', 'publish'],
      modelsListing:
        selected === asHarnessId('codex')
          ? options.listingForSelected
          : readyObservation(codexAvailableListing()),
    },
    {
      id: asHarnessId('opencode'),
      label: 'Opencode',
      available: true,
      unavailableReason: null,
      defaultModelId: asModelId('openai/gpt-5'),
      models: [],
      accessLevels: ['read_only', 'edit_repo'],
      modelsListing:
        selected === asHarnessId('opencode')
          ? options.listingForSelected
          : readyObservation(opencodeTruncatedListing()),
    },
    {
      id: asHarnessId('vibe'),
      label: 'Mistral Vibe',
      available: true,
      unavailableReason: null,
      defaultModelId: null,
      models: [],
      accessLevels: ['read_only', 'edit_repo'],
      acceptsModel: false,
      modelsListing: notReadObservation(),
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
      modelsListing:
        selected === asHarnessId('antigravity')
          ? options.listingForSelected
          : readyObservation(antigravityNotInstalledListing()),
    },
    {
      id: asHarnessId('cursor'),
      label: 'Cursor',
      available: true,
      unavailableReason: null,
      defaultModelId: asModelId('auto'),
      models: [],
      accessLevels: ['read_only', 'edit_repo', 'publish'],
      modelsListing:
        selected === asHarnessId('cursor')
          ? options.listingForSelected
          : readyObservation(cursorAvailableListing()),
    },
  ]
}
