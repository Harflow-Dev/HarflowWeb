/**
 * Resources capacity-state fixtures (Design be78fa4 resources/*).
 * Mock-only — not a public ctl resources catalog.
 */

import type { ResourcesLoad, ResourcesObservation } from '../../model'
import { populatedResourcesObservation } from './resourceFixtures'

export function resourcesNotEnabledLoad(): ResourcesLoad {
  return { kind: 'not_enabled' }
}

export function resourcesUnsupportedLoad(): ResourcesLoad {
  return { kind: 'unsupported' }
}

export function resourcesUnavailableLoad(): ResourcesLoad {
  return {
    kind: 'unavailable',
    message: 'The engine did not provide qualified resource observations.',
  }
}

/** Permission refusal folded into unavailable (owner decision 12). */
export function resourcesUnavailablePermissionLoad(): ResourcesLoad {
  return {
    kind: 'unavailable',
    message:
      'Reading resource slots requires the local user that owns the runtime.',
  }
}

export function resourcesEmptyLoad(): ResourcesLoad {
  return { kind: 'empty' }
}

export function resourcesStaleLoad(): ResourcesLoad {
  return {
    kind: 'stale',
    observation: populatedResourcesObservation(),
    reason: 'Refresh failed.',
  }
}

/** Codex used 3 of capacity 2 — over-capacity derived in presentation. */
export function overCapacityResourcesObservation(): ResourcesObservation {
  const base = populatedResourcesObservation()
  return {
    harnesses: base.harnesses.map((card) => {
      if (card.kind !== 'installed' || card.label !== 'Codex') return card
      return {
        ...card,
        used: 3,
        holders: [
          ...card.holders,
          {
            id: 'hold-codex-over-1',
            title: 'Regenerate API client',
            meta: '02:48',
          },
        ],
      }
    }),
    waiting: base.waiting,
  }
}

export function resourcesOverCapacityLoad(): ResourcesLoad {
  return {
    kind: 'ready',
    observation: overCapacityResourcesObservation(),
  }
}
