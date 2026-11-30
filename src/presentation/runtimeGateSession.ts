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
import { adoptObservation } from './adoptObservation'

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
  private inFlightAction: RuntimeGateAction | null = null
  /** After accepted, keep the flight until observation moves on. */
  private acceptedAwaitingMove = false
  private actionOrigin: string | null = null
  private actionOriginLoad: RuntimeGateLoad | null = null
  private matchingProgressObserved = false
  private lastGateIdentity: string | null = null
  private disposed = false
  private observation: ObservationHandle | null = null
  /** Set by recheck() so reobserve bumps recheckGeneration once. */
  private pendingRecheckBump = false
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
    // Keep pending actions across observation restarts.
    // Keep lastGateIdentity across restart so an identical first answer does
    // not clear a retained failure / unknown lock.
    // Keep the current load until observation answers. Constructor seeds
    // loading (fail-closed); restart must not flash the checking gate over
    // an already-ready shell (dispose → start). Block work until confirmed.
    this.publish({
      ...this.state,
      observationConfirmed: false,
      actionInFlight: this.inFlightActionId !== null,
    })
    adoptObservation(
      this.loadRuntimeGate.observe((load) => this.applyLoad(load, gen)),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  /**
   * Explicit re-check for contract_refused / capability_missing.
   * Ignored when disposed, while loading (single-flight), or on any other gate.
   */
  recheck(): void {
    if (
      this.disposed || !this.state.observationConfirmed ||
      this.inFlightActionId !== null
    ) return
    if (offeredOperation(this.state.load) !== 'recheck') return
    this.pendingRecheckBump = true
    this.reobserve()
  }

  /**
   * Explicit Install / Update / Retry setup / Retry loading.
   * Ignored while in flight, while unknown blocks retry, or when the current
   * gate does not offer the action.
   */
  runAction(action: RuntimeGateAction): void {
    if (
      this.disposed || !this.state.observationConfirmed ||
      this.inFlightActionId !== null
    ) return
    if (this.state.load.kind === 'unavailable') {
      if (action !== 'retry_setup') return
      this.reobserve()
      return
    }
    if (this.state.unknownBlocksRetry) return
    if (!this.actionAllowed(action)) return
    const flightId = ++this.actionFlightId
    this.inFlightActionId = flightId
    this.inFlightAction = action
    this.actionOrigin = gateIdentity(this.state.load)
    this.actionOriginLoad = this.state.load
    this.matchingProgressObserved = false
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
    this.clearFlight()
    this.observation?.cancel()
    this.observation = null
  }

  private reobserve(): void {
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    const recheckGeneration = this.pendingRecheckBump
      ? this.state.recheckGeneration + 1
      : this.state.recheckGeneration
    this.pendingRecheckBump = false
    this.publish({
      load: { kind: 'loading' },
      observationConfirmed: false,
      actionInFlight: this.inFlightActionId !== null,
      retainedStatus: this.state.retainedStatus,
      unknownBlocksRetry: this.state.unknownBlocksRetry,
      recheckGeneration,
    })
    adoptObservation(
      this.loadRuntimeGate.observe((load) => this.applyLoad(load, gen)),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  private actionAllowed(action: RuntimeGateAction): boolean {
    const operation = offeredOperation(this.state.load)
    if (operation === 'retry_install' || operation === 'retry_update') {
      return action === 'retry_setup'
    }
    return operation === action
  }

  private applyLoad(load: RuntimeGateLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    const authoritative = isAuthoritative(load)
    const identity = gateIdentity(load)
    const previous = this.lastGateIdentity
    const stateChanged = authoritative && previous !== null && previous !== identity
    if (authoritative) this.lastGateIdentity = identity
    if (isActionProgress(load, this.inFlightAction, this.actionOriginLoad)) {
      this.matchingProgressObserved = true
    }
    if (
      this.acceptedAwaitingMove && (
        this.actionCompleted(load, true, true) ||
        this.acceptedActionSuperseded(load, true)
      )
    ) {
      this.clearFlight()
    }
    const clearRetained = authoritative && (stateChanged || previous === null)
    this.publish({
      load,
      observationConfirmed: true,
      actionInFlight: this.inFlightActionId !== null,
      retainedStatus: clearRetained ? null : this.state.retainedStatus,
      unknownBlocksRetry: clearRetained ? false : this.state.unknownBlocksRetry,
      recheckGeneration: this.state.recheckGeneration,
    })
  }

  private actionCompleted(
    load: RuntimeGateLoad,
    allowReturn: boolean,
    confirmed = this.state.observationConfirmed,
  ): boolean {
    if (!confirmed) return false
    if (load.kind === 'ready') return true
    if (!allowReturn && gateIdentity(load) === this.actionOrigin) return false
    if (
      allowReturn && this.matchingProgressObserved &&
      gateIdentity(load) === this.actionOrigin
    ) return true
    if (load.kind !== 'gate') return false
    const state = load.state
    const updating = isUpdateAction(this.inFlightAction, this.actionOriginLoad)
    const terminal = this.inFlightAction === 'retry_listing'
      ? state.kind === 'listing' && state.phase === 'failed'
      : (state.kind === (updating ? 'update_failed' : 'failed') ||
        (state.kind === 'listing' && state.phase === 'failed'))
    return terminal && (gateIdentity(load) !== this.actionOrigin || this.matchingProgressObserved)
  }

  /** Acceptance can release the UI for a different operation without proving completion. */
  private acceptedActionSuperseded(
    load: RuntimeGateLoad,
    confirmed = this.state.observationConfirmed,
  ): boolean {
    if (!confirmed || load.kind !== 'gate') return false
    if (gateIdentity(load) === this.actionOrigin) return false
    const nextOperation = offeredOperation(load)
    const originOperation = this.actionOriginLoad === null
      ? null : offeredOperation(this.actionOriginLoad)
    return nextOperation !== null && nextOperation !== originOperation
  }

  private clearFlight(): void {
    this.inFlightActionId = null
    this.inFlightAction = null
    this.acceptedAwaitingMove = false
    this.actionOrigin = null
    this.actionOriginLoad = null
    this.matchingProgressObserved = false
  }

  private settleAction(
    flightId: number,
    outcome: RuntimeGateActionOutcome,
  ): void {
    if (this.disposed) return
    if (this.inFlightActionId !== flightId) return
    if (
      this.actionCompleted(this.state.load, outcome.kind === 'accepted') ||
      (outcome.kind === 'accepted' && this.acceptedActionSuperseded(this.state.load))
    ) {
      this.clearFlight()
      this.publish({
        ...this.state,
        actionInFlight: false,
        retainedStatus: null,
        unknownBlocksRetry: false,
      })
      return
    }
    if (outcome.kind === 'accepted') {
      this.acceptedAwaitingMove = true
      this.publish({ ...this.state, actionInFlight: true })
      return
    }
    this.clearFlight()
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

function isAuthoritative(load: RuntimeGateLoad): boolean {
  return load.kind === 'ready' || (load.kind === 'gate' && load.state.kind !== 'checking')
}

function isActionProgress(
  load: RuntimeGateLoad,
  action: RuntimeGateAction | null,
  origin: RuntimeGateLoad | null,
): boolean {
  if (load.kind !== 'gate' || action === null) return false
  if (action === 'retry_listing') {
    return load.state.kind === 'listing' && load.state.phase === 'pending'
  }
  const updating = isUpdateAction(action, origin)
  return load.state.kind === (updating ? 'updating' : 'installing')
}

function isUpdateAction(
  action: RuntimeGateAction | null,
  origin: RuntimeGateLoad | null,
): boolean {
  return action === 'update' || (
    action === 'retry_setup' && origin?.kind === 'gate' &&
    origin.state.kind === 'update_failed'
  )
}

function offeredOperation(load: RuntimeGateLoad): string | null {
  if (load.kind !== 'gate') return null
  switch (load.state.kind) {
    case 'contract_refused':
    case 'capability_missing':
      return 'recheck'
    case 'install_required':
    case 'deep_link_held':
      return 'install'
    case 'update_required':
      return 'update'
    case 'failed':
      return 'retry_install'
    case 'update_failed':
      return 'retry_update'
    case 'listing':
      return load.state.phase === 'failed' ? 'retry_listing' : null
    default:
      return null
  }
}
