import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter } from '../presentation'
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
 */
export function applyNewTaskSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed | undefined,
): void {
  if (seed === undefined) return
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
