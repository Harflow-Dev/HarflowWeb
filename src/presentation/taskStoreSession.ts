import type {
  InspectTaskStoreUseCase,
  LoadTaskStoreUseCase,
} from '../application'
import type { ObservationHandle, TaskStoreFact, TaskStoreLoad } from '../model'
import {
  initialTaskStoreState,
  isTaskStoreRefusal,
  type TaskStoreScreenState,
} from './taskStoreState'

export type TaskStoreListener = (state: TaskStoreScreenState) => void

/**
 * Task store observation. Starts only while the runtime gate is confirmed
 * ready. Sticky refusal retains incompatible/interrupted through inspecting
 * and inspect_failed; clears on compatible/missing/unknown; resets on dispose.
 */
export class TaskStoreSession {
  private state = initialTaskStoreState()
  private observationEpoch = 0
  private disposed = true
  private observing = false
  private observation: ObservationHandle | null = null
  private inspectHandle: ObservationHandle | null = null
  private readonly listeners = new Set<TaskStoreListener>()
  private readonly loadTaskStore: LoadTaskStoreUseCase
  private readonly inspectTaskStore: InspectTaskStoreUseCase

  constructor(
    loadTaskStore: LoadTaskStoreUseCase,
    inspectTaskStore: InspectTaskStoreUseCase,
  ) {
    this.loadTaskStore = loadTaskStore
    this.inspectTaskStore = inspectTaskStore
  }

  subscribe(listener: TaskStoreListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): TaskStoreScreenState {
    return this.state
  }

  isObserving(): boolean {
    return this.observing
  }

  start(): void {
    if (this.observing) return
    this.disposed = false
    this.observing = true
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.inspectHandle?.cancel()
    this.inspectHandle = null
    // Silent loading: sync facts notify via applyLoad only. Avoids a brief
    // "no gate" publish that would start route surfaces before a refusal.
    this.state = {
      load: { kind: 'loading' },
      retainedRefusal: null,
      inspectInFlight: false,
    }
    const handle = this.loadTaskStore.observe((load) =>
      this.applyLoad(load, gen),
    )
    // Disposed or restarted during synchronous delivery: handle is stale.
    if (gen !== this.observationEpoch) {
      handle.cancel()
      return
    }
    this.observation = handle
  }

  dispose(): void {
    this.disposed = true
    this.observing = false
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
    this.inspectHandle?.cancel()
    this.inspectHandle = null
    this.state = initialTaskStoreState()
  }

  /**
   * Explicit Inspect. Single-flight; only while observing. Late answers
   * after dispose are dropped by observation epoch.
   */
  inspect(): void {
    if (this.disposed || !this.observing) return
    if (this.state.inspectInFlight) return
    this.inspectHandle?.cancel()
    const gen = this.observationEpoch
    this.publish({ ...this.state, inspectInFlight: true })
    // A listener may have disposed or restarted the session.
    if (this.disposed || gen !== this.observationEpoch) return
    const handle = this.inspectTaskStore.inspect()
    if (this.disposed || gen !== this.observationEpoch) {
      handle.cancel()
      return
    }
    // The answer may already have arrived synchronously.
    if (this.state.inspectInFlight) this.inspectHandle = handle
  }

  private applyLoad(load: TaskStoreLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    const retainedRefusal = nextRetainedRefusal(
      this.state.retainedRefusal,
      load,
    )
    const stillInspecting =
      load.kind === 'ready' && load.fact.kind === 'inspecting'
    const inspectInFlight = stillInspecting
      ? this.state.inspectInFlight
      : false
    if (!inspectInFlight) {
      this.inspectHandle?.cancel()
      this.inspectHandle = null
    }
    this.publish({ load, retainedRefusal, inspectInFlight })
  }

  private publish(next: TaskStoreScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}

function nextRetainedRefusal(
  current: TaskStoreScreenState['retainedRefusal'],
  load: TaskStoreLoad,
): TaskStoreScreenState['retainedRefusal'] {
  if (load.kind === 'loading') return current
  return retainedRefusalForFact(current, load.fact)
}

function retainedRefusalForFact(
  current: TaskStoreScreenState['retainedRefusal'],
  fact: TaskStoreFact,
): TaskStoreScreenState['retainedRefusal'] {
  if (isTaskStoreRefusal(fact)) return fact
  if (fact.kind === 'inspecting' || fact.kind === 'inspect_failed') {
    return current
  }
  return null
}
