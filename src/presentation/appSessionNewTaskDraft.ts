import type {
  AccessLevel,
  HarnessId,
  ModelId,
  RepositoryId,
} from '../model'
import type { PresenterSession } from './presenterSession'

/** Draft / picker forwards for the new-task surface. */
export function newTaskDraftMethods(newTask: PresenterSession) {
  return {
    composer(): PresenterSession {
      return newTask
    },
    selectRepository(id: RepositoryId): void {
      newTask.selectRepository(id)
    },
    setRepositoryPath(path: string): void {
      newTask.setRepositoryPath(path)
    },
    commitRepositoryPath(): void {
      newTask.commitRepositoryPath()
    },
    selectRecentRepository(path: string): void {
      newTask.selectRecentRepository(path)
    },
    selectHarness(id: HarnessId): void {
      newTask.selectHarness(id)
    },
    selectModel(id: ModelId): void {
      newTask.selectModel(id)
    },
    setModelText(text: string): void {
      newTask.setModelText(text)
    },
    setModelSuggestionsOpen(open: boolean): void {
      newTask.setModelSuggestionsOpen(open)
    },
    selectDefaultModel(): void {
      newTask.selectDefaultModel()
    },
    seedRepositoryChipTip(path: string | null): void {
      newTask.seedRepositoryChipTip(path)
    },
    seedRepositoryChipFocus(path: string | null): void {
      newTask.seedRepositoryChipFocus(path)
    },
    selectAccess(access: AccessLevel): void {
      newTask.selectAccess(access)
    },
    submit(): void {
      newTask.submit()
    },
    retryOlderRecentWork(): void {
      newTask.retryOlderRecentWork()
    },
    clearRecentWorkUiCue(nonce?: number): void {
      newTask.clearRecentWorkUiCue(nonce)
    },
    focusRecentWorkSection(): void {
      newTask.focusRecentWorkSection()
    },
  }
}
