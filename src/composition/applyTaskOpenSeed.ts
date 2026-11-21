import type { NewTaskScenarioSeed } from '../adapters/mock'
import { asTaskId } from '../model'
import type { AppPresenter, AppScreenState } from '../presentation'
import { applyTaskApprovalSeed } from './applyTaskApprovalSeed'
import { applyTaskChangesSeed } from './applyTaskChangesSeed'
import { applyTaskEventsSeed } from './applyTaskEventsSeed'
import { applyTaskMessagingSeed } from './applyTaskMessagingSeed'
import { applyTaskOpenChromeSeed } from './applyTaskOpenChromeSeed'
import { applyTaskOverflowSeed } from './applyTaskOverflowSeed'

type LoadProbe = {
  readonly open: boolean
  readonly kind: 'loading' | 'unavailable' | 'ready'
}

type WhenLoaded = (
  presenter: AppPresenter,
  probe: (state: AppScreenState) => LoadProbe,
  apply: () => void,
) => void

function afterTaskReady(
  presenter: AppPresenter,
  whenLoaded: WhenLoaded,
  taskId: ReturnType<typeof asTaskId>,
  apply: () => void,
): void {
  whenLoaded(
    presenter,
    (state) => ({
      open: state.task.selectedTaskId === taskId,
      kind: state.task.load.kind,
    }),
    apply,
  )
}

/**
 * Opens a task, optional Events pane, and M05 command chrome after load settles.
 */
export function applyTaskOpenSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
  whenLoaded: WhenLoaded,
): void {
  if (seed.openTaskId === undefined) return
  const taskId = asTaskId(seed.openTaskId)
  presenter.openTask(taskId)
  if (seed.paneTab !== undefined) {
    const tab = seed.paneTab
    afterTaskReady(presenter, whenLoaded, taskId, () =>
      presenter.setTaskPaneTab(tab),
    )
  }
  if (seed.eventsPaneOpen === true) {
    if (seed.openPaneWhileLoading === true) {
      presenter.setTaskChangesPaneOpen(true)
      if (seed.paneTab !== undefined) {
        presenter.setTaskPaneTab(seed.paneTab)
      }
    } else {
      afterTaskReady(presenter, whenLoaded, taskId, () =>
        presenter.setTaskChangesPaneOpen(true),
      )
    }
  }
  applyTaskOpenChromeSeed(presenter, seed, whenLoaded, taskId)
  applyTaskEventsSeed(presenter, seed, whenLoaded)
  applyTaskMessagingSeed(presenter, seed, whenLoaded)
  applyTaskApprovalSeed(presenter, seed, whenLoaded)
  applyTaskOverflowSeed(presenter, seed, whenLoaded)
  applyTaskChangesSeed(presenter, seed, whenLoaded)
}
