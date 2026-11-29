import type { PresenterSession } from './presenterSession'

/** Submit and Recent work cue forwards for the new-task surface. */
export function newTaskActionMethods(newTask: PresenterSession) {
  return {
    composer(): PresenterSession {
      return newTask
    },
    submit(): void {
      newTask.submit()
    },
    retryOlderRecentWork(): void {
      newTask.retryOlderRecentWork()
    },
    retryWorkRefresh(): void {
      newTask.retryWorkRefresh()
    },
    clearRecentWorkUiCue(nonce?: number): void {
      newTask.clearRecentWorkUiCue(nonce)
    },
    focusRecentWorkSection(): void {
      newTask.focusRecentWorkSection()
    },
  }
}
