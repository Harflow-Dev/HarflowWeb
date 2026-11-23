import type {
  LoadRuntimeGateUseCase,
  PerformRuntimeGateActionUseCase,
} from '../application'
import type {
  ObservationHandle,
  RuntimeGateAction,
  RuntimeGateLoad,
} from '../model'
import {
  initialRuntimeGateState,
  type RuntimeGateScreenState,
} from './runtimeGateState'

export type RuntimeGateListener = (state: RuntimeGateScreenState) => void

/**
 * Managed-runtime gate session. Actions are explicit and single-flight;
 * failure observations stay until a later observation replaces them.
 */
export class RuntimeGateSession {
  private state = initialRuntimeGateState()
  private observationEpoch = 0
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
    this.publish({ load: { kind: 'ready' }, actionInFlight: false })
    this.observation = this.loadRuntimeGate.observe((load) =>
      this.applyLoad(load, gen),
    )
  }

  /**
   * Explicit Install / Update / Retry setup / Retry loading.
   * Ignored while in flight or when the current gate does not offer the action.
   */
  runAction(action: RuntimeGateAction): void {
    if (this.disposed || this.state.actionInFlight) return
    if (!this.actionAllowed(action)) return
    const gen = this.observationEpoch
    this.publish({ ...this.state, actionInFlight: true })
    void this.performAction.perform(action).then(
      () => this.clearInFlight(gen),
      () => this.clearInFlight(gen),
    )
  }

  dispose(): void {
    this.disposed = true
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
  }

  private actionAllowed(action: RuntimeGateAction): boolean {
    const load = this.state.load
    if (load.kind !== 'gate') return false
    return allowedAction(load.state.kind, action, load.state)
  }

  private applyLoad(load: RuntimeGateLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    this.publish({ load, actionInFlight: false })
  }

  private clearInFlight(gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    if (!this.state.actionInFlight) return
    this.publish({ ...this.state, actionInFlight: false })
  }

  private publish(next: RuntimeGateScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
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
