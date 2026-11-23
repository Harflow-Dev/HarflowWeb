import type { RuntimeGateLoad } from '../model'

export type RuntimeGateScreenState = {
  readonly load: RuntimeGateLoad
  /** True while an explicit Install / Update / Retry is in flight. */
  readonly actionInFlight: boolean
}

export function initialRuntimeGateState(): RuntimeGateScreenState {
  return { load: { kind: 'ready' }, actionInFlight: false }
}
