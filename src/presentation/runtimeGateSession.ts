import type {
  LoadRuntimeGateUseCase,
  PerformRuntimeGateActionUseCase,
} from '../application'
import type {
  ObservationHandle,
  RuntimeGateAction,
  RuntimeGateActionOutcome,
  RuntimeGateLoad,
} from '../model'
import {
  initialRuntimeGateState,
  type RuntimeGateScreenState,
} from './runtimeGateState'

export type RuntimeGateListener = (state: RuntimeGateScreenState) => void

/**
 * Managed-runtime gate session. Actions are explicit and single-flight by
 * action identity; failure/unknown outcomes stay until the gate state changes.
 */
export class RuntimeGateSession {
  private state = initialRuntimeGateState()
  private observationEpoch = 0
  private actionFlightId = 0
  private inFlightActionId: number | null = null
  /** After accepted, keep the flight until observation moves on. */
  private acceptedAwaitingMove = false
  private lastGateIdentity: string | null = null
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<RuntimeGateListener>()
  private readonly loadRuntimeGate: LoadRuntimeGateUseCase
  private readonly performAction: PerformRuntimeGateActionUseCase

  constructor(
    loadRuntimeGate: LoadRuntimeGateUseCase,
    performAction: PerformRuntimeGateActionUseCase,
  ) {
    this.loadRuntimeGate = loadRuntimeGate
    this.performAction = performAction
  }

  subscribe(listener: RuntimeGateListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): RuntimeGateScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.inFlightActionId = null
    this.acceptedAwaitingMove = false
    this.lastGateIdentity = null
    // Keep the current load until observation answers. Constructor seeds
    // loading (fail-closed); restart must not flash the checking gate over
    // an already-ready shell (dispose → start). Block work until confirmed.
    this.publish({
      ...this.state,
      observationConfirmed: false,
      actionInFlight: false,
    })
    this.observation = this.loadRuntimeGate.observe((load) =>
      this.applyLoad(load, gen),
    )
  }

  /**
   * Explicit Install / Update / Retry setup / Retry loading.
   * Ignored while in flight, while unknown blocks retry, or when the current
   * gate does not offer the action.
   */
  runAction(action: RuntimeGateAction): void {
    if (this.disposed || this.inFlightActionId !== null) return
    if (this.state.unknownBlocksRetry) return
    if (this.state.load.kind === 'unavailable') {
      if (action !== 'retry_setup') return
      this.reobserve()
      return
    }
    if (!this.actionAllowed(action)) return
    const flightId = ++this.actionFlightId
    this.inFlightActionId = flightId
    this.acceptedAwaitingMove = false
    this.publish({ ...this.state, actionInFlight: true })
    void this.performAction.perform(action).then(
      (outcome) => this.settleAction(flightId, outcome),
      () =>
        this.settleAction(flightId, {
          kind: 'unknown',
          message: 'Runtime gate action failed unexpectedly.',
        }),
    )
  }

  dispose(): void {
    this.disposed = true
    this.observationEpoch += 1
    this.actionFlightId += 1
    this.inFlightActionId = null
    this.acceptedAwaitingMove = false
    this.observation?.cancel()
    this.observation = null
  }

  private reobserve(): void {
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.inFlightActionId = null
    this.acceptedAwaitingMove = false
    this.lastGateIdentity = null
    this.publish({
      load: { kind: 'loading' },
      observationConfirmed: this.state.observationConfirmed,
      actionInFlight: false,
      retainedStatus: null,
      unknownBlocksRetry: false,
    })
    this.observation = this.loadRuntimeGate.observe((load) =>
      this.applyLoad(load, gen),
    )
  }

  private actionAllowed(action: RuntimeGateAction): boolean {
    const load = this.state.load
    if (
      this.state.retainedStatus !== null &&
      !this.state.unknownBlocksRetry &&
      action === 'retry_setup'
    ) {
      return true
    }
    if (load.kind !== 'gate') return false
    return allowedAction(load.state.kind, action, load.state)
  }

  private applyLoad(load: RuntimeGateLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    const identity = gateIdentity(load)
    const previous = this.lastGateIdentity
    this.lastGateIdentity = identity
    const stateChanged = previous !== null && previous !== identity
    if (stateChanged) {
      this.retireFlightOnObservationMove(load)
    }
    const clearRetained = stateChanged || previous === null
    this.publish({
      load,
      observationConfirmed: true,
      actionInFlight: this.inFlightActionId !== null,
      retainedStatus: clearRetained ? null : this.state.retainedStatus,
      unknownBlocksRetry: clearRetained ? false : this.state.unknownBlocksRetry,
    })
  }

  private retireFlightOnObservationMove(next: RuntimeGateLoad): void {
    // Installing/updating are progress for the in-flight action — keep identity
    // through them (including after accepted, until observation moves on).
    if (isActionProgress(next)) return
    if (this.acceptedAwaitingMove) {
      this.inFlightActionId = null
      this.acceptedAwaitingMove = false
      return
    }
    // Non-progress state change replaces the flight so a new action can start.
    if (this.inFlightActionId !== null) {
      this.inFlightActionId = null
    }
  }

  private settleAction(
    flightId: number,
    outcome: RuntimeGateActionOutcome,
  ): void {
    if (this.disposed) return
    if (this.inFlightActionId !== flightId) return
    if (outcome.kind === 'accepted') {
      this.acceptedAwaitingMove = true
      this.publish({ ...this.state, actionInFlight: true })
      return
    }
    this.inFlightActionId = null
    this.acceptedAwaitingMove = false
    this.publish({
      ...this.state,
      actionInFlight: false,
      retainedStatus: outcome.message,
      unknownBlocksRetry: outcome.kind === 'unknown',
    })
  }

  private publish(next: RuntimeGateScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}

function gateIdentity(load: RuntimeGateLoad): string {
  if (load.kind === 'loading') return 'loading'
  if (load.kind === 'ready') return 'ready'
  if (load.kind === 'unavailable') return `unavailable:${load.message}`
  return JSON.stringify(load.state)
}

function isActionProgress(load: RuntimeGateLoad): boolean {
  return (
    load.kind === 'gate' &&
    (load.state.kind === 'installing' || load.state.kind === 'updating')
  )
}

function allowedAction(
  kind: string,
  action: RuntimeGateAction,
  state: Extract<RuntimeGateLoad, { kind: 'gate' }>['state'],
): boolean {
  if (action === 'install') {
    return kind === 'install_required' || kind === 'deep_link_held'
  }
  if (action === 'update') return kind === 'update_required'
  if (action === 'retry_setup') {
    return kind === 'failed' || kind === 'update_failed'
  }
  if (action === 'retry_listing') {
    return kind === 'listing' && state.kind === 'listing' && state.phase === 'failed'
  }
  return false
}
