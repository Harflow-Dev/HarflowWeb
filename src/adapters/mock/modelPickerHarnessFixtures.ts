/**
 * Harness rows for centered model-picker scenarios (Design f8d7147).
 */

import {
  asHarnessId,
  asModelId,
  type HarnessModelsObservation,
  type HarnessOption,
} from '../../model'
import {
  antigravityNotInstalledListing,
  claudeAvailableListing,
  codexAvailableListing,
  cursorAvailableListing,
  notReadObservation,
  readyObservation,
} from './backendModelsFixtures'
import { opencodeTruncatedListing } from './opencodeListingFixture'

export function modelPickerHarnesses(options: {
  readonly selectedId: string
  readonly listingForSelected: HarnessModelsObservation
  readonly qualification?: 'ready' | 'unqualified'
}): readonly HarnessOption[] {
  const selected = asHarnessId(options.selectedId)
  const listing = (id: string, fallback: () => HarnessModelsObservation) =>
    selected === asHarnessId(id) ? options.listingForSelected : fallback()
  return [
    harnessRow('claude', 'Claude Code', 'fable', listing('claude', () =>
      readyObservation(claudeAvailableListing()),
    ), ['read_only', 'edit_repo', 'publish']),
    harnessRow('codex', 'Codex', 'gpt-6-astra', listing('codex', () =>
      readyObservation(codexAvailableListing()),
    ), ['read_only', 'edit_repo', 'publish']),
    harnessRow('opencode', 'Opencode', 'openai/gpt-5', listing('opencode', () =>
      readyObservation(opencodeTruncatedListing()),
    ), ['read_only', 'edit_repo']),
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
      modelsListing: listing('antigravity', () =>
        readyObservation(antigravityNotInstalledListing()),
      ),
    },
    harnessRow('cursor', 'Cursor', 'auto', listing('cursor', () =>
      readyObservation(cursorAvailableListing()),
    ), ['read_only', 'edit_repo', 'publish']),
  ]
}

function harnessRow(
  id: string,
  label: string,
  defaultModel: string,
  modelsListing: HarnessModelsObservation,
  accessLevels: HarnessOption['accessLevels'],
): HarnessOption {
  return {
    id: asHarnessId(id),
    label,
    available: true,
    unavailableReason: null,
    defaultModelId: asModelId(defaultModel),
    models: [],
    accessLevels,
    modelsListing,
  }
}
