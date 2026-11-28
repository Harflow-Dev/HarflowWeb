import type { RuntimeGateLoad } from '../model'

export type RuntimeGateScreenState = {
  readonly load: RuntimeGateLoad
  /** True while an explicit Install / Update / Retry is in flight. */
  readonly actionInFlight: boolean
  /**
   * Retained failed/unknown action message drawn as status until a new
   * observation replaces the gate or clears the outcome.
   */
  readonly retainedStatus: string | null
  /** Unknown outcome blocks Retry until a new observation arrives. */
  readonly unknownBlocksRetry: boolean
}

export function initialRuntimeGateState(): RuntimeGateScreenState {
  return {
    load: { kind: 'loading' },
    actionInFlight: false,
    retainedStatus: null,
    unknownBlocksRetry: false,
  }
}
