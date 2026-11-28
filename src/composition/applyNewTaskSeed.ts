import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, AppScreenState } from '../presentation'
import { applyComposerChromeSeed } from './applyComposerSeed'
import { applyNeedsYouApprovalSeed } from './applyNeedsYouApprovalSeed'
import { applyParallelGroupSeed } from './applyParallelGroupSeed'
import { applyPendingLaunchSeed } from './applyPendingLaunchSeed'
import { whenLoaded } from './applySeedWhenLoaded'
import { applyTaskOpenSeed } from './applyTaskOpenSeed'
import { applyWorkflowSeeds } from './applyWorkflowSeeds'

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
  const gate = state.runtimeGate.load
  if (gate.kind === 'ready') return true
  return (
    gate.kind === 'gate' &&
    gate.state.kind === 'deep_link_held' &&
    seed.openTaskId !== undefined
  )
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
  applyTaskOpenSeed(presenter, seed, whenLoaded)
  applyWorkflowSeeds(presenter, seed)
  applyParallelGroupSeed(presenter, seed, whenLoaded)
  applyPendingLaunchSeed(presenter, seed, whenLoaded)
  applyNeedsYouApprovalSeed(presenter, seed, whenLoaded)
}
