import type { NewTaskScenarioSeed } from '../adapters/mock'
import { asHarnessId } from '../model'
import type { AppPresenter, ApprovalsMode, EffortLevel, OpenMenu } from '../presentation'

/** Draft, options, model, and repository chrome for New task preview seeds. */
export function applyComposerChromeSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.sidebarCollapsed === true) presenter.setSidebarCollapsed(true)
  if (seed.prompt !== undefined) presenter.setPrompt(seed.prompt)
  if (seed.effort !== undefined) {
    presenter.setEffort(seed.effort as EffortLevel)
  }
  if (seed.turns !== undefined) presenter.setTurns(seed.turns)
  if (seed.approvals !== undefined) {
    presenter.setApprovals(seed.approvals as ApprovalsMode)
  }
  applyHarnessAndModelSeed(presenter, seed)
  applyRepositoryChromeSeed(presenter, seed)
  if (seed.optionsOpen === true) presenter.setOptionsOpen(true)
  if (seed.openMenu !== undefined) {
    presenter.setOpenMenu(seed.openMenu as OpenMenu)
  }
  if (seed.modelSuggestionsOpen === true) {
    presenter.setModelSuggestionsOpen(true)
  }
  if (seed.autoSubmit === true) presenter.submit()
}

function applyHarnessAndModelSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.selectedHarnessId !== undefined) {
    const state = presenter.getState().newTask
    const harness =
      state.context.kind === 'ready'
        ? state.context.composer.harnesses.find(
            (h) => h.id === asHarnessId(seed.selectedHarnessId!),
          )
        : undefined
    if (harness?.available === true) {
      presenter.selectHarness(asHarnessId(seed.selectedHarnessId))
    }
  }
  if (seed.modelText !== undefined) {
    if (seed.modelText === '') {
      // Explicit Default in model-picker specimens — clear free text and id.
      presenter.selectDefaultModel()
    } else {
      presenter.setModelText(seed.modelText)
    }
  }
}

function applyRepositoryChromeSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.repositoryPath !== undefined) {
    presenter.setRepositoryPath(seed.repositoryPath)
  }
  if (seed.repositoryPathInvalid === true) {
    presenter.commitRepositoryPath()
  }
  if (seed.repositoryChipTipPath !== undefined) {
    presenter.seedRepositoryChipTip(seed.repositoryChipTipPath)
  }
  if (seed.repositoryChipFocusPath !== undefined) {
    presenter.seedRepositoryChipFocus(seed.repositoryChipFocusPath)
  }
}
