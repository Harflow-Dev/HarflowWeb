/**
 * Advisory backend-models.v1 fixtures for centered model picker states.
 * Rows follow HarflowMCP ctl-backend-models-*.json shapes (Design f8d7147).
 */

import {
  asModelId,
  type BackendModelsListing,
  type BackendModelsReason,
  type BackendModelsSource,
  type HarnessModelsObservation,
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
