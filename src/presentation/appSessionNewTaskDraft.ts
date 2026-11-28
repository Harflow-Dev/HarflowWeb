import type { PresenterSession } from './presenterSession'
import { newTaskActionMethods } from './appSessionNewTaskActions'
import { newTaskModelMethods } from './appSessionNewTaskModel'
import { newTaskRepositoryMethods } from './appSessionNewTaskRepository'

/** Draft / picker forwards for the new-task surface. */
export function newTaskDraftMethods(newTask: PresenterSession) {
  return {
    ...newTaskActionMethods(newTask),
    ...newTaskRepositoryMethods(newTask),
    ...newTaskModelMethods(newTask),
  }
}
