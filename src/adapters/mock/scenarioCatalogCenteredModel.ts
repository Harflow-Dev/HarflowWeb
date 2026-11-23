/**
 * Approved centered model picker states (Design f8d7147).
 */

import {
  antigravityNotInstalledListing,
  codexUnavailableListing,
  cursorAvailableListing,
  listingBase,
  loadingObservation,
  readyObservation,
} from './backendModelsFixtures'
import { opencodeTruncatedListing } from './opencodeListingFixture'
import { CENTERED_READY_DRAFT } from './fixtures'
import {
  DESIGN_COMMIT,
  modelComposer,
  readyWithComposer,
} from './centeredStateHelpers'
import { accepted, base } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'

const DESIGN = DESIGN_COMMIT

/** Model picker centered states. */
export const CENTERED_MODEL_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'new-task-centered-model-loading',
    label: 'New task centered model loading',
    description: `Approved new-task/centered-model-loading (Design ${DESIGN} / f8d7147): listing in flight; Start enabled with Default.`,
    context: readyWithComposer(modelComposer('claude', loadingObservation())),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      selectedHarnessId: 'claude',
    },
  }),
  base({
    id: 'new-task-centered-model-unavailable',
    label: 'New task centered model unavailable',
    description: `Approved new-task/centered-model-unavailable (Design ${DESIGN} / f8d7147): Codex source_missing. Other unavailable reasons covered by presentation tests.`,
    context: readyWithComposer(
      modelComposer('codex', readyObservation(codexUnavailableListing())),
    ),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      selectedHarnessId: 'codex',
      turns: '',
    },
  }),
  base({
    id: 'new-task-centered-model-not-installed',
    label: 'New task centered model not installed',
    description: `Approved new-task/centered-model-not-installed (Design ${DESIGN} / f8d7147): Antigravity not on PATH.`,
    context: readyWithComposer(
      modelComposer(
        'antigravity',
        readyObservation(antigravityNotInstalledListing()),
        'unqualified',
      ),
    ),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      selectedHarnessId: 'antigravity',
    },
  }),
  base({
    id: 'new-task-centered-model-truncated',
    label: 'New task centered model truncated',
    description: `Approved new-task/centered-model-truncated (Design ${DESIGN} / f8d7147): Opencode 400 rows; suggestions open; dropped rows appended in tests.`,
    context: readyWithComposer(
      modelComposer(
        'opencode',
        readyObservation(opencodeTruncatedListing(3)),
      ),
    ),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      modelSuggestionsOpen: true,
      selectedHarnessId: 'opencode',
    },
  }),
  base({
    id: 'new-task-centered-model-empty',
    label: 'New task centered model empty',
    description: `Approved new-task/centered-model-empty (Design ${DESIGN} / f8d7147): Codex available with no rows.`,
    context: readyWithComposer(
      modelComposer(
        'codex',
        readyObservation(
          listingBase('codex', {
            state: 'available',
            source: 'harness_cache',
            models: [],
          }),
        ),
      ),
    ),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      selectedHarnessId: 'codex',
      turns: '',
    },
  }),
  base({
    id: 'new-task-centered-model-default',
    label: 'New task centered model default',
    description: `Approved new-task/centered-model-default (Design ${DESIGN} / f8d7147): Cursor Auto tagged default; suggestions open.`,
    context: readyWithComposer(
      modelComposer('cursor', readyObservation(cursorAvailableListing())),
    ),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      prompt: CENTERED_READY_DRAFT,
      openMenu: 'harness',
      modelText: '',
      modelSuggestionsOpen: true,
      selectedHarnessId: 'cursor',
    },
  }),
]
