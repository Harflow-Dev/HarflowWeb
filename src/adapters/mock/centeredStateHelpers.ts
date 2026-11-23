/**
 * Shared helpers for centered New task scenario catalogs.
 */

import {
  asHarnessId,
  asRepositoryId,
  type HarnessModelsObservation,
} from '../../model'
import { modelPickerHarnesses } from './modelPickerHarnessFixtures'
import { populatedComposer } from './fixtures'
import {
  EXISTING_REPOSITORY_PATHS,
  PICKER_REPOSITORIES,
  RECENT_REPOSITORY_PATHS,
} from './repositoryPickerFixtures'
import { readyContext } from './scenarioBase'

export const DESIGN_COMMIT = 'be78fa4'

export function readyWithComposer(
  composer: ReturnType<typeof populatedComposer>,
): ReturnType<typeof readyContext> {
  const baseCtx = readyContext()
  if (baseCtx.kind !== 'ready') return baseCtx
  return { ...baseCtx, composer }
}

export function modelComposer(
  harnessId: string,
  listing: HarnessModelsObservation,
  qualification: 'ready' | 'unqualified' = 'ready',
) {
  const harnesses = modelPickerHarnesses({
    selectedId: harnessId,
    listingForSelected: listing,
    qualification,
  })
  return {
    ...populatedComposer(),
    repositories: PICKER_REPOSITORIES,
    harnesses,
    selectedRepositoryId: asRepositoryId('repo-mcp'),
    selectedHarnessId: asHarnessId(harnessId),
    selectedModelId: null,
    selectedAccess: 'edit_repo' as const,
    qualification,
    recentRepositoryPaths: RECENT_REPOSITORY_PATHS,
    existingRepositoryPaths: EXISTING_REPOSITORY_PATHS,
  }
}

export function repoComposer(recents: readonly string[]) {
  return {
    ...populatedComposer(),
    repositories: PICKER_REPOSITORIES,
    recentRepositoryPaths: recents,
    existingRepositoryPaths: EXISTING_REPOSITORY_PATHS,
    selectedRepositoryId:
      recents.length === 0 ? null : asRepositoryId('repo-mcp'),
  }
}
