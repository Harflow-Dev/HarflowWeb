import type { PendingLaunchesScreenState, PendingLaunchStopOutcome } from './pendingLaunchesState'

export type PendingStopFlight = {
  epoch: number
  inFlight: boolean
}

export function initialPendingStopFlight(): PendingStopFlight {
  return { epoch: 0, inFlight: false }
}

export type PendingStopHost = {
  isDisposed(): boolean
  getState(): PendingLaunchesScreenState
  publish(next: PendingLaunchesScreenState): void
  readonly flight: PendingStopFlight
}

/**
 * Request Stop with an async performer. The outcome applies even while reads
 * are suspended for a gate; real dispose bumps the flight epoch and discards it.
 */
export function requestPendingLaunchStop(
  host: PendingStopHost,
  perform: () => Promise<PendingLaunchStopOutcome>,
): void {
  if (host.isDisposed() || host.getState().selectedLaunchId === null) return
  if (host.getState().stopOutcome !== null || host.flight.inFlight) return
  const gen = host.flight.epoch + 1
  host.flight.epoch = gen
  host.flight.inFlight = true
  host.publish({ ...host.getState(), stopConfirm: false })
  void perform().then((outcome) => {
    if (host.isDisposed() || gen !== host.flight.epoch) return
    host.flight.inFlight = false
    host.publish({
      ...host.getState(),
      stopOutcome: outcome,
      stopConfirm: false,
    })
  })
}

/** Bump the stop flight so a late answer cannot apply after real teardown. */
export function discardPendingStopFlight(flight: PendingStopFlight): void {
  flight.epoch += 1
  flight.inFlight = false
}
