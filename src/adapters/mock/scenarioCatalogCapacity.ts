/**
 * Resources and Statistics capacity states (Design be78fa4).
 * Decision: Workflow and capacity states (owner 2026-11-15).
 */

import { accepted, base, readyContext } from './scenarioBase'
import {
  resourcesEmptyLoad,
  resourcesNotEnabledLoad,
  resourcesOverCapacityLoad,
  resourcesStaleLoad,
  resourcesUnavailableLoad,
  resourcesUnavailablePermissionLoad,
  resourcesUnsupportedLoad,
} from './resourceCapacityFixtures'
import type { ScenarioDefinition } from './scenarios'
import {
  statisticsEmptyLoad,
  statisticsErrorLoad,
  statisticsPartialAccountingLoad,
  statisticsStaleLoad,
  statisticsUnsupportedLoad,
} from './statisticsCapacityFixtures'

export const CAPACITY_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'resources-not-enabled',
    label: 'Resources not enabled',
    description:
      'Approved resources/not-enabled (Design be78fa4). Phase slots not enabled.',
    context: readyContext(),
    resources: resourcesNotEnabledLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-unsupported',
    label: 'Resources unsupported',
    description:
      'Approved resources/unsupported (Design be78fa4). Missing phase-slots.v1.',
    context: readyContext(),
    resources: resourcesUnsupportedLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-unavailable',
    label: 'Resources unavailable',
    description:
      'Approved resources/unavailable (Design be78fa4). Retry re-reads observations.',
    context: readyContext(),
    resources: resourcesUnavailableLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-unavailable-permission',
    label: 'Resources unavailable · permission',
    description:
      'Approved resources/unavailable-permission (Design be78fa4). Engine message.',
    context: readyContext(),
    resources: resourcesUnavailablePermissionLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-empty',
    label: 'Resources empty',
    description:
      'Approved resources/empty (Design be78fa4). No configured names or reservations.',
    context: readyContext(),
    resources: resourcesEmptyLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-stale',
    label: 'Resources stale',
    description:
      'Approved resources/stale (Design be78fa4). Last successful observations + Retry.',
    context: readyContext(),
    resources: resourcesStaleLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'resources-over-capacity',
    label: 'Resources over capacity',
    description:
      'Approved resources/over-capacity (Design be78fa4). used > capacity on Codex.',
    context: readyContext(),
    resources: resourcesOverCapacityLoad(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'resources' },
  }),
  base({
    id: 'statistics-empty',
    label: 'Statistics empty',
    description:
      'Approved statistics/empty (Design be78fa4). No finished work in retained history.',
    context: readyContext(),
    statistics: statisticsEmptyLoad,
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
  base({
    id: 'statistics-error',
    label: 'Statistics error',
    description:
      'Approved statistics/error (Design be78fa4). History incomplete; Retry.',
    context: readyContext(),
    statistics: statisticsErrorLoad,
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
  base({
    id: 'statistics-stale',
    label: 'Statistics stale',
    description:
      'Approved statistics/stale (Design be78fa4). Last snapshot + Retry refresh.',
    context: readyContext(),
    statistics: statisticsStaleLoad,
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
  base({
    id: 'statistics-partial-accounting',
    label: 'Statistics partial accounting',
    description:
      'Approved statistics/partial-accounting (Design be5c743). Partial cost sum $157.20.',
    context: readyContext(),
    statistics: statisticsPartialAccountingLoad,
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
  base({
    id: 'statistics-unsupported',
    label: 'Statistics unsupported',
    description:
      'Approved statistics/unsupported (Design be78fa4). Runtime has no history.',
    context: readyContext(),
    statistics: statisticsUnsupportedLoad,
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'statistics' },
  }),
]
