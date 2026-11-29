import type { TaskStoreFact } from '../model'
import type { RuntimeGateDetailRow } from './runtimeGateFieldsShared'
import type { TaskStoreRefusalFact, TaskStoreScreenState } from './taskStoreState'
import { storeAttentionShows, storeGateShows } from './storeGate'
import type { RuntimeGateScreenState } from './runtimeGateState'

export type StoreGateScreenView =
  | { readonly kind: 'hidden' }
  | {
      readonly kind: 'gate'
      readonly title: string
      readonly body: string
      readonly rows: readonly RuntimeGateDetailRow[]
      readonly actionLabel: 'Open Settings'
      readonly stateKind: 'store_unusable'
      readonly engineStyle: true
    }

export type StoreGateChrome = {
  readonly storeGate: StoreGateScreenView
  readonly attentionVisible: boolean
  readonly settingsOverGate: boolean
  /**
   * Nav items: false when settingsOverGate (even if store gate shows);
   * true when store gate without overlay OR runtime gate.
   */
  readonly navigationDisabled: boolean
}

export function storeGateScreenView(
  store: TaskStoreScreenState,
): StoreGateScreenView {
  const refusal = store.retainedRefusal
  if (refusal === null) return { kind: 'hidden' }
  return {
    kind: 'gate',
    title: storeGateTitle(refusal),
    body: refusal.message,
    rows: storeGateRows(refusal),
    actionLabel: 'Open Settings',
    stateKind: 'store_unusable',
    engineStyle: true,
  }
}

export function storeGateChrome(
  runtime: RuntimeGateScreenState,
  store: TaskStoreScreenState,
  settingsOverGate: boolean,
  runtimeGateShowing: boolean,
): StoreGateChrome {
  const gateShows = storeGateShows(runtime, store)
  return {
    storeGate: gateShows ? storeGateScreenView(store) : { kind: 'hidden' },
    attentionVisible: storeAttentionShows(runtime, store),
    settingsOverGate,
    navigationDisabled:
      runtimeGateShowing || (gateShows && !settingsOverGate),
  }
}

function storeGateTitle(refusal: TaskStoreRefusalFact): string {
  if (refusal.kind === 'interrupted') return 'Recovery was interrupted'
  return 'Task store needs attention'
}

function storeGateRows(
  refusal: TaskStoreRefusalFact,
): readonly RuntimeGateDetailRow[] {
  return [
    { label: 'State root', value: refusal.stateRoot },
    { label: 'Reason', value: refusal.reason },
  ]
}

/** Announce text for StatusRegion (stage 2). */
export function storeGateAnnounceText(view: StoreGateScreenView): string | null {
  if (view.kind !== 'gate') return null
  return `${view.title}. ${view.body}`
}

export function storeGateAnnounceKey(view: StoreGateScreenView): string | null {
  if (view.kind !== 'gate') return null
  return `${view.stateKind}:${view.title}:${view.body}`
}

/** Fact kind for announce freshness while sticky through inspecting. */
export function storeGateStatusKind(
  store: TaskStoreScreenState,
): TaskStoreFact['kind'] | null {
  if (store.retainedRefusal === null) return null
  if (store.load.kind === 'ready') return store.load.fact.kind
  return store.retainedRefusal.kind
}
