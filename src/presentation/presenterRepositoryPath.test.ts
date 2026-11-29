import { describe, expect, it } from 'vitest'
import { populatedComposer } from '../adapters/mock/fixtures'
import {
  REPO_PATH_INVALID,
  REPO_PATH_MCP,
} from '../adapters/mock/repositoryPickerFixtures'
import {
  applyRepositoryPath,
  applyRepositoryPathCommit,
} from './presenterNewTaskEdits'
import { withNewTaskCanSubmit } from './newTaskCanSubmit'
import { repositoryPillLabel } from './newTaskStatus'
import {
  DEFAULT_APPROVALS,
  DEFAULT_EFFORT,
  DEFAULT_TURNS,
} from './taskOptions'
import type { NewTaskScreenState } from './screenState'

function hostState(partial: Partial<NewTaskScreenState> = {}) {
  const composer = populatedComposer()
  let state = withNewTaskCanSubmit(
    {
      appearance: 'system',
      sidebarCollapsed: false,
      prompt: 'Review the delivery queue',
      selectedRepositoryId: composer.selectedRepositoryId,
      selectedHarnessId: composer.selectedHarnessId,
      selectedModelId: composer.selectedModelId,
      modelText: '',
      modelSuggestionsOpen: false,
      repositoryPath: REPO_PATH_MCP,
      repositoryPathInvalid: false,
      repositoryChipTipPath: null,
      repositoryChipFocusPath: null,
      selectedAccess: composer.selectedAccess,
      openMenu: 'repository',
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
  return {
    getState: () => state,
    optionsLocked: () => false,
    publish: (next: Partial<NewTaskScreenState>) => {
      state = withNewTaskCanSubmit(state, next)
    },
  }
}

describe('repository path commit', () => {
  it('does not mark invalid while typing', () => {
    const host = hostState()
    applyRepositoryPath(host, REPO_PATH_INVALID)
    expect(host.getState().repositoryPathInvalid).toBe(false)
    expect(host.getState().repositoryPath).toBe(REPO_PATH_INVALID)
  })

  it('marks invalid only when the field is committed', () => {
    const host = hostState({ repositoryPath: REPO_PATH_INVALID })
    applyRepositoryPathCommit(host)
    expect(host.getState().repositoryPathInvalid).toBe(true)
  })

  it('clears the invalid mark when the path changes', () => {
    const host = hostState({
      repositoryPath: REPO_PATH_INVALID,
      repositoryPathInvalid: true,
    })
    applyRepositoryPath(host, REPO_PATH_MCP)
    expect(host.getState().repositoryPathInvalid).toBe(false)
  })

  it('keeps the repository id when the committed path is blank', () => {
    const host = hostState({ repositoryPath: '' })
    const id = host.getState().selectedRepositoryId
    applyRepositoryPathCommit(host)
    expect(host.getState().selectedRepositoryId).toBe(id)
    expect(host.getState().repositoryPathInvalid).toBe(false)
  })

  it('blocks Start when a pathless selection has an invalid typed path', () => {
    const composer = populatedComposer()
    const pathless = {
      ...composer,
      repositories: composer.repositories.map((r) =>
        r.id === composer.selectedRepositoryId
          ? { id: r.id, label: r.label }
          : r,
      ),
    }
    const host = hostState({
      context: {
        kind: 'ready',
        composer: pathless,
        sidebar: {
          needsYouCount: 0,
          coverageIncomplete: false,
          coverageNote: null,
          refreshFailure: null,
          running: [],
          recentListing: { kind: 'empty' },
        },
      },
      repositoryPath: REPO_PATH_INVALID,
    })
    const id = host.getState().selectedRepositoryId
    applyRepositoryPathCommit(host)
    expect(host.getState().selectedRepositoryId).toBe(id)
    expect(host.getState().repositoryPathInvalid).toBe(true)
    expect(host.getState().canSubmit).toBe(false)
    expect(repositoryPillLabel(host.getState())).toBe(
      pathless.repositories.find((r) => r.id === id)?.label,
    )
  })
})
