import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppPresenter, AppScreenState } from '../presentation'
import type { TaskId } from '../model'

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
  taskId: TaskId,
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

/** Command chrome, follow-up draft, and Events facts reveal after task ready. */
export function applyTaskOpenChromeSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
  whenLoaded: WhenLoaded,
  taskId: TaskId,
): void {
  if (seed.eventsFactsReveal !== undefined) {
    const group = seed.eventsFactsReveal
    const moveFocus = seed.eventsFactsRevealFocus !== false
    afterTaskReady(presenter, whenLoaded, taskId, () =>
      presenter.revealTaskEventsFacts(group, { moveFocus }),
    )
  }
  if (seed.taskCommandChrome !== undefined) {
    const chrome = seed.taskCommandChrome
    afterTaskReady(presenter, whenLoaded, taskId, () =>
      presenter.seedTaskCommandChrome(taskId, chrome),
    )
  }
  if (seed.followUpDraft !== undefined) {
    const draft = seed.followUpDraft
    afterTaskReady(presenter, whenLoaded, taskId, () =>
      presenter.seedFollowUpDraft(draft),
    )
  }
  if (seed.composerEdgeScrollEnd === true) {
    afterTaskReady(presenter, whenLoaded, taskId, () =>
      presenter.seedComposerEdgeScrollEnd(true),
    )
  }
}
