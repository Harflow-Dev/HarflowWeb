import { describe, expect, it } from 'vitest'
import {
  CENTERED_CAPPED_DRAFT,
  CENTERED_GROWING_DRAFT,
  CENTERED_READY_DRAFT,
  populatedComposer,
} from '../adapters/mock/fixtures'
import { asModelId, asRepositoryId } from '../model'
import { withNewTaskCanSubmit } from './newTaskCanSubmit'
import {
  modelDisplayName,
  newTaskStatusMessage,
} from './newTaskStatus'
import {
  DEFAULT_APPROVALS,
  DEFAULT_EFFORT,
  DEFAULT_TURNS,
} from './taskOptions'
import type { NewTaskScreenState } from './screenState'
import { REPOSITORY_EMPTY_STATUS, REPOSITORY_MISSING_STATUS } from './repositoryPath'

function base(
  partial: Partial<NewTaskScreenState> = {},
): NewTaskScreenState {
  const composer = populatedComposer()
  return withNewTaskCanSubmit(
    {
      appearance: 'system',
      sidebarCollapsed: false,
      prompt: CENTERED_READY_DRAFT,
      selectedRepositoryId: composer.selectedRepositoryId,
      selectedHarnessId: composer.selectedHarnessId,
      selectedModelId: composer.selectedModelId,
      modelText: '',
      modelSuggestionsOpen: false,
      repositoryPath: composer.repositories.find(
        (r) => r.id === composer.selectedRepositoryId,
      )?.path ?? '',
      repositoryPathInvalid: false,
      repositoryChipTipPath: null,
      repositoryChipFocusPath: null,
      selectedAccess: composer.selectedAccess,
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

describe('centered amendment presentation', () => {
  it('ready: Start enabled with Default when modelText is empty', () => {
    const state = base({ modelText: '', selectedModelId: null })
    expect(newTaskStatusMessage(state)).toBe('Ready to start · Default')
    expect(state.canSubmit).toBe(true)
    expect(modelDisplayName(state)).toBe('Default')
  })

  it('growing and capped drafts stay submittable', () => {
    expect(base({ prompt: CENTERED_GROWING_DRAFT }).canSubmit).toBe(true)
    expect(base({ prompt: CENTERED_CAPPED_DRAFT }).canSubmit).toBe(true)
  })

  it('options open stays submittable', () => {
    const state = base({ optionsOpen: true })
    expect(state.optionsOpen).toBe(true)
    expect(state.canSubmit).toBe(true)
  })

  it('unknown: locks draft and settings, blocks retry, offers Review copy', () => {
    const state = base({
      prompt: CENTERED_CAPPED_DRAFT,
      effort: 'high',
      turns: '12',
      submission: {
        kind: 'unknown',
        message: 'fixture unknown',
      },
    })
    expect(state.canSubmit).toBe(false)
    expect(state.prompt).toBe(CENTERED_CAPPED_DRAFT)
    expect(state.effort).toBe('high')
    expect(newTaskStatusMessage(state)).toBe(
      'The outcome is unknown. Review Recent work before starting again.',
    )
  })
})

describe('repository picker presentation', () => {
  it('empty path asks for a repository', () => {
    const state = base({
      repositoryPath: '',
      selectedRepositoryId: null as unknown as ReturnType<typeof asRepositoryId>,
    })
    expect(newTaskStatusMessage(state)).toBe(REPOSITORY_EMPTY_STATUS)
    expect(state.canSubmit).toBe(false)
  })

  it('invalid path blocks Start with the missing-folder copy', () => {
    const state = base({
      repositoryPath: '/Users/me/Code/HarflowMPC',
      repositoryPathInvalid: true,
      selectedRepositoryId: null,
    })
    expect(newTaskStatusMessage(state)).toBe(REPOSITORY_MISSING_STATUS)
    expect(state.canSubmit).toBe(false)
  })
})

describe('free text model never blocked', () => {
  it('allows a typed model id that is not in the harness list', () => {
    const state = base({
      modelText: 'custom-model-id',
      selectedModelId: asModelId('custom-model-id'),
    })
    expect(state.canSubmit).toBe(true)
    expect(modelDisplayName(state)).toBe('custom-model-id')
  })
})
