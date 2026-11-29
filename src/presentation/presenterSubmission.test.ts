import { describe, expect, it } from 'vitest'
import { populatedComposer } from '../adapters/mock/fixtures'
import { asHarnessId, asModelId, asRepositoryId, asTaskId } from '../model'
import type { StartTaskUseCase } from '../application'
import { withNewTaskCanSubmit } from './newTaskCanSubmit'
import { resolveModelId, submitNewTask } from './presenterSubmission'
import type { NewTaskScreenState } from './screenState'
import {
  DEFAULT_APPROVALS,
  DEFAULT_EFFORT,
  DEFAULT_TURNS,
} from './taskOptions'

function baseState(
  partial: Partial<NewTaskScreenState> = {},
): NewTaskScreenState {
  const composer = populatedComposer()
  return withNewTaskCanSubmit(
    {
      appearance: 'system',
      sidebarCollapsed: false,
      prompt: 'Review the delivery queue',
      selectedRepositoryId: asRepositoryId('repo-mac'),
      selectedHarnessId: asHarnessId('claude'),
      selectedModelId: asModelId('opus-5.5'),
      modelText: 'opus-5.5',
      modelSuggestionsOpen: false,
      repositoryPath: '/Users/me/Code/HarflowMac',
      repositoryPathInvalid: false,
      repositoryChipTipPath: null,
      repositoryChipFocusPath: null,
      selectedAccess: 'edit_repo',
      openMenu: null,
      optionsOpen: false,
      effort: DEFAULT_EFFORT,
      turns: DEFAULT_TURNS,
      approvals: DEFAULT_APPROVALS,
      canSubmit: false,
      submission: { kind: 'idle' },
      workRefresh: { kind: 'idle' },
      recentWorkFirstPage: null,
      recentWorkSession: null,
      recentWorkUiCue: null,
      context: {
        kind: 'ready',
        composer,
        sidebar: {
          needsYouCount: 0,
          coverageIncomplete: false,
          coverageNote: null,
          refreshFailure: null,
          running: [],
          recentListing: { kind: 'empty' },
        },
      },
    },
    partial,
  )
}

function hostOf(initial: NewTaskScreenState) {
  let state = initial
  let epoch = 0
  const requests: Parameters<StartTaskUseCase['execute']>[0][] = []
  const startTask: StartTaskUseCase = {
    async execute(request) {
      requests.push(request)
      return { kind: 'accepted', taskId: asTaskId('t1') }
    },
  }
  return {
    requests,
    startTask,
    host: {
      isDisposed: () => false,
      getState: () => state,
      getSubmissionEpoch: () => epoch,
      setSubmissionEpoch: (value: number) => {
        epoch = value
      },
      publishPartial: (partial: Partial<NewTaskScreenState>) => {
        state = withNewTaskCanSubmit(state, partial)
      },
    },
  }
}

describe('submitNewTask', () => {
  it('sends a selected repository id and never a path', () => {
    const state = baseState()
    const { host, startTask, requests } = hostOf(state)
    submitNewTask(host, startTask)
    expect(requests).toHaveLength(1)
    expect(requests[0]?.repositoryId).toBe(asRepositoryId('repo-mac'))
    expect(
      Object.prototype.hasOwnProperty.call(requests[0], 'repositoryPath'),
    ).toBe(false)
    expect(String(requests[0]?.repositoryId).includes('/')).toBe(false)
  })

  it('sends null modelId for Default (empty text)', () => {
    const state = baseState({ modelText: '', selectedModelId: null })
    expect(resolveModelId(state)).toBeNull()
    const { host, startTask, requests } = hostOf(state)
    submitNewTask(host, startTask)
    expect(requests[0]?.modelId).toBeNull()
  })

  it('sends free-text model ids as typed', () => {
    const state = baseState({
      modelText: 'custom-model',
      selectedModelId: asModelId('custom-model'),
    })
    const { host, startTask, requests } = hostOf(state)
    submitNewTask(host, startTask)
    expect(requests[0]?.modelId).toBe(asModelId('custom-model'))
  })

  it('sends null modelId when the harness does not accept a model', () => {
    const composer = populatedComposer()
    const state = baseState({
      selectedHarnessId: asHarnessId('vibe'),
      selectedModelId: null,
      modelText: '',
      selectedAccess: 'edit_repo',
      context: {
        kind: 'ready',
        composer,
        sidebar: {
          needsYouCount: 0,
          coverageIncomplete: false,
          coverageNote: null,
          refreshFailure: null,
          running: [],
          recentListing: { kind: 'empty' },
        },
      },
    })
    const { host, startTask, requests } = hostOf(state)
    submitNewTask(host, startTask)
    expect(requests[0]?.harnessId).toBe(asHarnessId('vibe'))
    expect(requests[0]?.modelId).toBeNull()
  })
})
