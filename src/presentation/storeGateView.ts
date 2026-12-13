import type { RuntimeGateDetailRow } from './runtimeGateFieldsShared'
import type { RuntimeGateScreenState } from './runtimeGateState'
import { stripCodeSpanMarks } from './splitCodeSpans'
import { storeAttentionShows, storeGateShows } from './storeGate'
import type { TaskStoreRefusalFact, TaskStoreScreenState } from './taskStoreState'
import { settingsOpensOverRuntimeGate } from './settingsOverRuntimeGate'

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
   * Nav items and task rows: false when settingsOverGate; true under a
   * runtime gate or the store gate without the overlay.
   */
  readonly navigationDisabled: boolean
  /**
   * Footer / rail Settings: disabled only under a runtime gate that has no
   * approved Settings row (settingsOverRuntimeGate.ts). Under the store gate
   * (with or without overlay) Settings stays reachable.
   */
  readonly settingsNavigationDisabled: boolean
  /**
   * Settings is open over a runtime gate: the sidebar shows "Back to runtime
   * setup" (Design `461e10c`, owner answers (a) and (b)).
   */
  readonly backToRuntimeSetup: boolean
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
    settingsNavigationDisabled:
      runtimeGateShowing && !settingsOpensOverRuntimeGate(runtime),
    backToRuntimeSetup: runtimeGateShowing && settingsOverGate,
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

/** Announce text for StatusRegion. */
export function storeGateAnnounceText(view: StoreGateScreenView): string | null {
  if (view.kind !== 'gate') return null
  return stripCodeSpanMarks(`${view.title}. ${view.body}`)
}

/**
 * Gate kind + title only: the refusal kind changes the title, while sticky
 * inspecting / inspect_failed keep the gate and must not re-announce it.
 */
export function storeGateAnnounceKey(view: StoreGateScreenView): string | null {
  if (view.kind !== 'gate') return null
  return `${view.stateKind}:${view.title}`
}
