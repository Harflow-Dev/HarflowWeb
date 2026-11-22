import type { ResourcesLoad } from '../model'

export type ResourcesScreenState = {
  readonly load: ResourcesLoad
  /** True while an explicit Retry / refresh observation is in flight. */
  readonly retryInFlight: boolean
}

export function initialResourcesState(): ResourcesScreenState {
  return { load: { kind: 'loading' }, retryInFlight: false }
}
