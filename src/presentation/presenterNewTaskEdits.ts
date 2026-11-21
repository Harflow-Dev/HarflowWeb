import type { AccessLevel, HarnessId, ModelId, RepositoryId } from '../model'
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
  })
}

export function applyOptionsOpen(host: EditHost, open: boolean): void {
  if (host.optionsLocked() && open) return
  const state = host.getState()
  host.publish({
    optionsOpen: open,
    openMenu: open ? null : state.openMenu,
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
  host.publish({ selectedRepositoryId: id, openMenu: null })
}

export function applyHarness(host: EditHost, id: HarnessId): void {
  const state = host.getState()
  if (host.optionsLocked() || state.context.kind !== 'ready') return
  const harness = state.context.composer.harnesses.find((h) => h.id === id)
  if (!harness || !harness.available) return
  const modelId = harness.defaultModelId ?? harness.models[0]?.id ?? null
  const accessOk = harness.accessLevels.includes(state.selectedAccess)
  host.publish({
    selectedHarnessId: id,
    selectedModelId: modelId,
    selectedAccess: accessOk
      ? state.selectedAccess
      : (harness.accessLevels[0] ?? 'read_only'),
  })
}

export function applyModel(host: EditHost, id: ModelId): void {
  if (host.optionsLocked()) return
  host.publish({ selectedModelId: id, openMenu: null })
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
