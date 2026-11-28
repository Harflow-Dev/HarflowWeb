import type { AccessLevel, HarnessId, ModelId } from '../model'
import type { PresenterSession } from './presenterSession'

/** Model / harness / access forwards for the new-task surface. */
export function newTaskModelMethods(newTask: PresenterSession) {
  return {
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
    selectAccess(access: AccessLevel): void {
      newTask.selectAccess(access)
    },
  }
}
