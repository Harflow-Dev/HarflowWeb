import { isSubmittablePrompt } from '../model'
import { resolveModelLabel } from './modelLabel'
import {
  REPOSITORY_EMPTY_STATUS,
  REPOSITORY_MISSING_STATUS,
  normalizeRepositoryPath,
  repositoryPathName,
} from './repositoryPath'
import type { NewTaskScreenState } from './screenState'
import {
  taskOptionsCustomized,
  taskOptionsProblem,
} from './taskOptions'

export function newTaskOptionsAreCustomized(state: NewTaskScreenState): boolean {
  return taskOptionsCustomized(state.effort, state.turns, state.approvals)
}

const QUALIFICATION_HINT = 'Choose a qualified harness and model.'

export const MODEL_NOT_ACCEPTED_STATUS =
  'This harness does not accept a model option. Choose Default explicitly.'

/**
 * Composer status copy. Validation and an empty draft outrank a prior
 * accepted/refused outcome so a new draft does not keep the old message.
 * Qualification and refuse copy follow the centered redraw (HarflowDesign
 * 854caae); refuse maps the contract code and reason.
 */
export function newTaskStatusMessage(state: NewTaskScreenState): string {
  if (state.submission.kind === 'pending') return 'Starting task…'
  if (state.submission.kind === 'unknown') {
    return 'The outcome is unknown. Review Recent work before starting again.'
  }
  if (state.repositoryPathInvalid) return REPOSITORY_MISSING_STATUS
  const options = taskOptionsProblem({
    effort: state.effort,
    turns: state.turns,
    approvals: state.approvals,
    harnessId: state.selectedHarnessId,
    access: state.selectedAccess,
  })
  if (options) return options
  if (!isSubmittablePrompt(state.prompt)) {
    if (state.submission.kind === 'accepted') return 'Task created.'
    return 'Describe a task to continue.'
  }
  if (repositoryNeedsChoice(state)) return REPOSITORY_EMPTY_STATUS
  if (state.submission.kind === 'refused') {
    return `Start was refused (${state.submission.code}): ${state.submission.reason}`
  }
  if (
    state.context.kind === 'ready' &&
    state.context.composer.qualification !== 'ready'
  ) {
    return QUALIFICATION_HINT
  }
  if (modelNotAccepted(state)) return MODEL_NOT_ACCEPTED_STATUS
  return `Ready to start · ${modelDisplayName(state)}`
}

function modelNotAccepted(state: NewTaskScreenState): boolean {
  if (state.context.kind !== 'ready') return false
  if (state.modelText.trim() === '') return false
  const harness = state.context.composer.harnesses.find(
    (h) => h.id === state.selectedHarnessId,
  )
  return harness?.acceptsModel === false
}

export function newTaskQualificationHint(
  state: NewTaskScreenState,
): string | null {
  if (state.context.kind !== 'ready') return null
  if (state.context.composer.qualification === 'ready') return null
  return QUALIFICATION_HINT
}

/** Display name for Ready to start · {model}. */
export function modelDisplayName(state: NewTaskScreenState): string {
  if (state.context.kind !== 'ready') {
    return resolveModelLabel(null, state.modelText, state.selectedModelId)
  }
  const harness = state.context.composer.harnesses.find(
    (h) => h.id === state.selectedHarnessId,
  )
  return resolveModelLabel(harness, state.modelText, state.selectedModelId)
}

function repositoryNeedsChoice(state: NewTaskScreenState): boolean {
  const path = normalizeRepositoryPath(state.repositoryPath)
  if (path !== '') return false
  return state.selectedRepositoryId === null
}

/** Closed repository pill label. */
export function repositoryPillLabel(state: NewTaskScreenState): string {
  // While the typed path is invalid, keep showing the selected repository name.
  if (
    state.repositoryPathInvalid &&
    state.selectedRepositoryId !== null &&
    state.context.kind === 'ready'
  ) {
    const selected = state.context.composer.repositories.find(
      (r) => r.id === state.selectedRepositoryId,
    )
    if (selected !== undefined) return selected.label
  }
  const path = normalizeRepositoryPath(state.repositoryPath)
  if (path !== '') {
    return repositoryPathName(path) || 'Choose repository'
  }
  if (state.context.kind === 'ready') {
    const repo = state.context.composer.repositories.find(
      (r) => r.id === state.selectedRepositoryId,
    )
    if (repo !== undefined) return repo.label
  }
  return 'Choose repository'
}
