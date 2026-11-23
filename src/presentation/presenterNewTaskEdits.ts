import { asModelId, type AccessLevel, type HarnessId, type ModelId, type RepositoryId } from '../model'
import {
  isRepositoryPathMissing,
  normalizeRepositoryPath,
} from './repositoryPath'
import type { NewTaskScreenState, OpenMenu } from './screenState'
import type { ApprovalsMode, EffortLevel } from './taskOptions'

type EditHost = {
  getState(): NewTaskScreenState
  optionsLocked(): boolean
  publish(partial: Partial<NewTaskScreenState>): void
}

/** Prompt and options-panel edits for the new-task composer. */
export function applyNewTaskPrompt(host: EditHost, prompt: string): void {
  if (host.optionsLocked()) return
  const state = host.getState()
  const clearOutcome =
    state.submission.kind === 'accepted' || state.submission.kind === 'refused'
  host.publish({
    prompt,
    ...(clearOutcome ? { submission: { kind: 'idle' as const } } : {}),
  })
}

export function applyOpenMenu(host: EditHost, menu: OpenMenu): void {
  if (host.optionsLocked() && menu !== null) return
  const state = host.getState()
  host.publish({
    openMenu: menu,
    optionsOpen: menu === null ? state.optionsOpen : false,
    modelSuggestionsOpen: false,
    ...(menu !== 'repository'
      ? { repositoryChipTipPath: null, repositoryChipFocusPath: null }
      : {}),
  })
}

export function applyOptionsOpen(host: EditHost, open: boolean): void {
  if (host.optionsLocked() && open) return
  const state = host.getState()
  host.publish({
    optionsOpen: open,
    openMenu: open ? null : state.openMenu,
    modelSuggestionsOpen: false,
  })
}

export function applyEffort(host: EditHost, effort: EffortLevel): void {
  if (!host.optionsLocked()) host.publish({ effort })
}

export function applyTurns(host: EditHost, turns: string): void {
  if (!host.optionsLocked()) host.publish({ turns })
}

export function applyApprovals(host: EditHost, approvals: ApprovalsMode): void {
  if (!host.optionsLocked()) host.publish({ approvals })
}

export function applyRepository(host: EditHost, id: RepositoryId): void {
  if (host.optionsLocked()) return
  const state = host.getState()
  const path =
    state.context.kind === 'ready'
      ? (state.context.composer.repositories.find((r) => r.id === id)?.path ?? '')
      : ''
  host.publish({
    selectedRepositoryId: id,
    repositoryPath: path,
    repositoryPathInvalid: false,
    openMenu: null,
  })
}

export function applyRepositoryPath(host: EditHost, path: string): void {
  if (host.optionsLocked()) return
  const state = host.getState()
  const id = repositoryIdForPath(state, path)
  host.publish({
    repositoryPath: path,
    repositoryPathInvalid: false,
    selectedRepositoryId: id,
    repositoryChipTipPath: null,
    repositoryChipFocusPath: null,
  })
}

/** Commit the path field (blur or Return) — check existence then. */
export function applyRepositoryPathCommit(host: EditHost): void {
  if (host.optionsLocked()) return
  const state = host.getState()
  const path = normalizeRepositoryPath(state.repositoryPath)
  const matchedId = repositoryIdForPath(state, state.repositoryPath)
  if (matchedId !== null) {
    host.publish({
      repositoryPathInvalid: false,
      selectedRepositoryId: matchedId,
    })
    return
  }
  // Blank field: keep any id selection (id-based pick, or option with no path).
  if (path === '') {
    host.publish({ repositoryPathInvalid: false })
    return
  }
  const selected = state.selectedRepositoryId
  const selectedOption =
    state.context.kind === 'ready' && selected !== null
      ? state.context.composer.repositories.find((r) => r.id === selected)
      : undefined
  if (selectedOption !== undefined && selectedOption.path === undefined) {
    const existing =
      state.context.kind === 'ready'
        ? (state.context.composer.existingRepositoryPaths ?? [])
        : []
    host.publish({
      repositoryPathInvalid:
        existing.length > 0 && isRepositoryPathMissing(path, existing),
    })
    return
  }
  const existing =
    state.context.kind === 'ready'
      ? (state.context.composer.existingRepositoryPaths ?? [])
      : []
  const invalid =
    existing.length > 0 && isRepositoryPathMissing(path, existing)
  // Non-empty typed path that does not match the selected option — clear id.
  host.publish({
    repositoryPathInvalid: invalid,
    selectedRepositoryId: null,
  })
}

export function applyRecentRepository(host: EditHost, path: string): void {
  if (host.optionsLocked()) return
  const state = host.getState()
  const id = repositoryIdForPath(state, path)
  host.publish({
    repositoryPath: path,
    repositoryPathInvalid: false,
    selectedRepositoryId: id,
    repositoryChipTipPath: null,
    repositoryChipFocusPath: null,
    openMenu: null,
  })
}

export function applyHarness(host: EditHost, id: HarnessId): void {
  const state = host.getState()
  if (host.optionsLocked() || state.context.kind !== 'ready') return
  const harness = state.context.composer.harnesses.find((h) => h.id === id)
  if (!harness || !harness.available) return
  const accessOk = harness.accessLevels.includes(state.selectedAccess)
  // Harnesses that do not accept a model option stay on Default (empty text).
  const modelId =
    harness.acceptsModel === false
      ? null
      : (harness.defaultModelId ?? harness.models[0]?.id ?? null)
  host.publish({
    selectedHarnessId: id,
    selectedModelId: modelId,
    modelText: modelId ?? '',
    modelSuggestionsOpen: false,
    selectedAccess: accessOk
      ? state.selectedAccess
      : (harness.accessLevels[0] ?? 'read_only'),
  })
}

export function applyModel(host: EditHost, id: ModelId): void {
  if (host.optionsLocked()) return
  host.publish({
    selectedModelId: id,
    modelText: id,
    modelSuggestionsOpen: false,
    openMenu: null,
  })
}

/** Empty text = Default; free text writes any model id. */
export function applyModelText(host: EditHost, text: string): void {
  if (host.optionsLocked()) return
  host.publish({
    modelText: text,
    selectedModelId: text.trim() === '' ? null : asModelId(text.trim()),
  })
}

export function applyModelSuggestionsOpen(host: EditHost, open: boolean): void {
  if (host.optionsLocked() && open) return
  host.publish({ modelSuggestionsOpen: open })
}

export function applyDefaultModel(host: EditHost): void {
  if (host.optionsLocked()) return
  host.publish({
    modelText: '',
    selectedModelId: null,
    modelSuggestionsOpen: false,
  })
}

export function applyAccess(host: EditHost, access: AccessLevel): void {
  const state = host.getState()
  if (host.optionsLocked() || state.context.kind !== 'ready') return
  const harness = state.context.composer.harnesses.find(
    (h) => h.id === state.selectedHarnessId,
  )
  if (harness && !harness.accessLevels.includes(access)) return
  const opt = state.context.composer.accessOptions.find((a) => a.id === access)
  if (!opt?.available) return
  host.publish({ selectedAccess: access, openMenu: null })
}

function repositoryIdForPath(
  state: NewTaskScreenState,
  path: string,
): RepositoryId | null {
  if (state.context.kind !== 'ready') return null
  const normalized = normalizeRepositoryPath(path)
  if (normalized === '') return null
  const match = state.context.composer.repositories.find(
    (r) => r.path !== undefined && normalizeRepositoryPath(r.path) === normalized,
  )
  return match?.id ?? null
}
