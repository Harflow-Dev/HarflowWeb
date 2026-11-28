import type { RepositoryId } from '../model'
import type { PresenterSession } from './presenterSession'

/** Repository picker forwards for the new-task surface. */
export function newTaskRepositoryMethods(newTask: PresenterSession) {
  return {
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
    seedRepositoryChipTip(path: string | null): void {
      newTask.seedRepositoryChipTip(path)
    },
    seedRepositoryChipFocus(path: string | null): void {
      newTask.seedRepositoryChipFocus(path)
    },
  }
}
