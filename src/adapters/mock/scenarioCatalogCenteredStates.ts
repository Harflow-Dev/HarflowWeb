/**
 * Approved centered composer amendment states (Design 9d64bfd).
 */

import {
  CENTERED_CAPPED_DRAFT,
  CENTERED_GROWING_DRAFT,
  CENTERED_READY_DRAFT,
} from './fixtures'
import { DESIGN_COMMIT } from './centeredStateHelpers'
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'

const DESIGN = DESIGN_COMMIT

/** Amendment centered states: ready, growing, capped, unknown, options. */
export const CENTERED_AMENDMENT_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'new-task-centered-ready',
    label: 'New task centered ready',
    description: `Approved new-task/centered-ready (Design ${DESIGN} / 9d64bfd): draft entered, Start enabled.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: { prompt: CENTERED_READY_DRAFT, modelText: '' },
  }),
  base({
    id: 'new-task-centered-growing',
    label: 'New task centered growing',
    description: `Approved new-task/centered-growing (Design ${DESIGN} / 9d64bfd): prompt grows with content.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: { prompt: CENTERED_GROWING_DRAFT, modelText: '' },
  }),
  base({
    id: 'new-task-centered-capped',
    label: 'New task centered capped',
    description: `Approved new-task/centered-capped (Design ${DESIGN} / 9d64bfd): prompt at six-line cap, scrolls internally.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: { prompt: CENTERED_CAPPED_DRAFT, modelText: '' },
  }),
  base({
    id: 'new-task-centered-unknown',
    label: 'New task centered unknown',
    description: `Approved new-task/centered-unknown (Design ${DESIGN} / 9d64bfd): unknown outcome locks draft; Review Recent work offered.`,
    context: readyContext(),
    startOutcome: {
      kind: 'unknown',
      message: 'fixture: owner did not report; a task may exist',
    },
    holdStart: false,
    seed: { prompt: CENTERED_CAPPED_DRAFT, modelText: '', autoSubmit: true },
  }),
  base({
    id: 'new-task-centered-options',
    label: 'New task centered options',
    description: `Approved new-task/centered-options (Design ${DESIGN} / 9d64bfd): Task options popover open.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: { prompt: CENTERED_READY_DRAFT, optionsOpen: true, modelText: '' },
  }),
]
