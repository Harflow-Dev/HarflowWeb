import type { TaskStoreFact, TaskStoreLoad } from '../model'
import type { RuntimeGateScreenState } from './runtimeGateState'
import { runtimeGateBlocksWork } from './appSessionRuntimeGate'
import type { TaskStoreScreenState } from './taskStoreState'

/**
 * Store gate precedence: any non-ready runtime (loading/unavailable/gate of
 * every kind) → no store gate, no attention, store not read. Ready → store
 * gate from TaskStoreSession retainedRefusal / fact rules.
 */
export function storeGateShows(
  runtime: RuntimeGateScreenState,
  store: TaskStoreScreenState,
): boolean {
  if (runtimeGateBlocksWork(runtime)) return false
  return store.retainedRefusal !== null
}

/** Attention link while runtime is ready. */
export function storeAttentionShows(
  runtime: RuntimeGateScreenState,
  store: TaskStoreScreenState,
): boolean {
  if (runtimeGateBlocksWork(runtime)) return false
  return storeAttentionShowsForLoad(store.load)
}

export function storeAttentionShowsForLoad(load: TaskStoreLoad): boolean {
  if (load.kind === 'loading') return false
  return storeAttentionShowsForFact(load.fact)
}

export function storeAttentionShowsForFact(fact: TaskStoreFact): boolean {
  return (
    fact.kind === 'incompatible' ||
    fact.kind === 'interrupted' ||
    fact.kind === 'inspecting' ||
    fact.kind === 'inspect_failed'
  )
}
