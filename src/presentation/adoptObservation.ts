import type { ObservationHandle } from '../model'

/**
 * Store a freshly returned handle only if its operation is still current.
 * A synchronous delivery (or a listener) may have disposed or restarted the
 * session before the handle was returned; that handle would stay live.
 */
export function adoptObservation(
  handle: ObservationHandle,
  isCurrent: () => boolean,
  store: (handle: ObservationHandle) => void,
): boolean {
  if (!isCurrent()) {
    handle.cancel()
    return false
  }
  store(handle)
  return true
}
