import type { Appearance } from '../model'
import type { PresenterSession } from './presenterSession'
import type { OpenMenu } from './screenState'

/** Appearance / chrome forwards for the new-task surface. */
export function newTaskAppearanceMethods(newTask: PresenterSession) {
  return {
    setAppearance(appearance: Appearance): void {
      newTask.setAppearance(appearance)
    },
    cycleAppearance(): void {
      newTask.cycleAppearance()
    },
    setSidebarCollapsed(collapsed: boolean): void {
      newTask.setSidebarCollapsed(collapsed)
    },
    setPrompt(prompt: string): void {
      newTask.setPrompt(prompt)
    },
    setOpenMenu(menu: OpenMenu): void {
      newTask.setOpenMenu(menu)
    },
  }
}
