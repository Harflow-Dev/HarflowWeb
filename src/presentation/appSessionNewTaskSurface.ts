import type { AppChildSessions } from './appChildSessions'
import { newTaskAppearanceMethods } from './appSessionNewTaskAppearance'
import { newTaskDraftMethods } from './appSessionNewTaskDraft'

/** New-task / composer chrome forwarded from the app session. */
export function appSessionNewTaskSurface(children: AppChildSessions) {
  const newTask = children.newTask
  return {
    ...newTaskAppearanceMethods(newTask),
    ...newTaskDraftMethods(newTask),
  }
}
