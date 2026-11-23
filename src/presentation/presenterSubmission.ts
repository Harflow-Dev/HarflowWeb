import type { StartTaskUseCase } from '../application'
import { asModelId, type StartTaskOutcome, type TaskId } from '../model'
import {
  isRepositoryPathMissing,
  normalizeRepositoryPath,
} from './repositoryPath'
import type { NewTaskScreenState } from './screenState'

export type SubmissionHost = {
  isDisposed(): boolean
  getState(): NewTaskScreenState
  getSubmissionEpoch(): number
  setSubmissionEpoch(value: number): void
  publishPartial(partial: Partial<NewTaskScreenState>): void
}

/** Starts a task when the composer is submittable. */
export function submitNewTask(host: SubmissionHost, startTask: StartTaskUseCase): void {
  const state = host.getState()
  if (
    host.isDisposed() ||
    !state.canSubmit ||
    state.submission.kind === 'pending' ||
    state.submission.kind === 'unknown'
  ) {
    return
  }
  // Paths typed and started without leaving the field are checked at Start.
  if (commitPathIfNeeded(host, state)) return
  const next = host.getState()
  if (!next.canSubmit) return
  const repositoryId = next.selectedRepositoryId
  const harnessId = next.selectedHarnessId
  if (repositoryId === null || harnessId === null) return
  const modelId = resolveModelId(next)
  const request = {
    prompt: next.prompt,
    repositoryId,
    harnessId,
    modelId,
    access: next.selectedAccess,
  }
  const submissionGen = host.getSubmissionEpoch() + 1
  host.setSubmissionEpoch(submissionGen)
  host.publishPartial({
    submission: { kind: 'pending' },
    openMenu: null,
    modelSuggestionsOpen: false,
  })
  void startTask.execute(request).then((outcome) => {
    applyNewTaskSubmission(host, outcome, submissionGen)
  })
}

export function applyNewTaskSubmission(
  host: SubmissionHost,
  outcome: StartTaskOutcome,
  gen: number,
): void {
  if (host.isDisposed() || gen !== host.getSubmissionEpoch()) return
  if (outcome.kind === 'accepted') {
    const taskId: TaskId = outcome.taskId
    host.publishPartial({ submission: { kind: 'accepted', taskId }, prompt: '' })
    return
  }
  if (outcome.kind === 'refused') {
    host.publishPartial({
      submission: {
        kind: 'refused',
        code: outcome.code,
        reason: outcome.reason,
      },
    })
    return
  }
  host.publishPartial({ submission: { kind: 'unknown', message: outcome.message } })
}

function commitPathIfNeeded(
  host: SubmissionHost,
  state: NewTaskScreenState,
): boolean {
  if (state.context.kind !== 'ready') return false
  const existing = state.context.composer.existingRepositoryPaths ?? []
  if (existing.length === 0) return false
  const path = normalizeRepositoryPath(state.repositoryPath)
  if (path === '') return false
  if (!isRepositoryPathMissing(path, existing)) return false
  host.publishPartial({
    repositoryPathInvalid: true,
    selectedRepositoryId: null,
  })
  return true
}

function resolveModelId(state: NewTaskScreenState) {
  const text = state.modelText.trim()
  if (text !== '') return asModelId(text)
  if (state.selectedModelId !== null) return state.selectedModelId
  if (state.context.kind === 'ready') {
    const harness = state.context.composer.harnesses.find(
      (h) => h.id === state.selectedHarnessId,
    )
    if (harness?.defaultModelId !== null && harness?.defaultModelId !== undefined) {
      return harness.defaultModelId
    }
  }
  return asModelId('default')
}
