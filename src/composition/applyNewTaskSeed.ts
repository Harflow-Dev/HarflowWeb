import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, AppScreenState } from '../presentation'
import { applyComposerChromeSeed } from './applyComposerSeed'
import { applyNeedsYouApprovalSeed } from './applyNeedsYouApprovalSeed'
import { applyParallelGroupSeed } from './applyParallelGroupSeed'
import { applyPendingLaunchSeed } from './applyPendingLaunchSeed'
import { whenLoaded } from './applySeedWhenLoaded'
import { applyTaskOpenSeed } from './applyTaskOpenSeed'
import { applyWorkflowSeeds } from './applyWorkflowSeeds'
import { previewSeedGateReady } from './previewSeedGate'

/**
 * Applies preview-only presentation chrome after context is ready.
 * Qualification and start outcomes stay on the observation / start contract.
 * Defers until the runtime gate is ready (or deep-link-held for task-link
 * seeds) so fail-closed loading does not drop navigate / openTask.
 */
export function applyNewTaskSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed | undefined,
): void {
  if (seed === undefined) return
  if (seedCanApply(presenter.getState(), seed)) {
    applySeedBody(presenter, seed)
    return
  }
  const unsub = presenter.subscribe((state) => {
    if (!seedCanApply(state, seed)) return
    unsub()
    applySeedBody(presenter, seed)
  })
}

function seedCanApply(
  state: AppScreenState,
  seed: NewTaskScenarioSeed,
): boolean {
  return previewSeedGateReady(state, seed)
}

function applySeedBody(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  applyComposerChromeSeed(presenter, seed)
  if (seed.openRoute !== undefined) presenter.navigate(seed.openRoute)
  if (seed.settingsSection !== undefined) {
    presenter.selectSettingsSection(seed.settingsSection)
  }
  if (seed.settingsExpandedHarnessId !== undefined) {
    presenter.setExpandedHarness(seed.settingsExpandedHarnessId)
  }
  const harnessesChrome = seed.settingsHarnessesChrome
  if (harnessesChrome !== undefined) {
    whenLoaded(
      presenter,
      (state) => ({
        open: state.route === 'settings' && state.settingsSection === 'harnesses',
        kind: state.harnesses.load.kind,
      }),
      () => presenter.applyHarnessesChrome(harnessesChrome),
    )
  }
  applyTaskOpenSeed(presenter, seed, whenLoaded)
  applyWorkflowSeeds(presenter, seed)
  applyParallelGroupSeed(presenter, seed, whenLoaded)
  applyPendingLaunchSeed(presenter, seed, whenLoaded)
  applyNeedsYouApprovalSeed(presenter, seed, whenLoaded)
}
