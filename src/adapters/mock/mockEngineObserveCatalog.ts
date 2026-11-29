import type {
  ContextLoad,
  HarnessesLoad,
  NeedsYouLoad,
  ResourcesLoad,
  RuntimeGateLoad,
  SettingsGeneralLoad,
  TaskStoreLoad,
  WorkflowsLoad,
} from '../../model'
import { asObservationId, type ObservationHandle } from '../../model'
import { createObservation } from './mockObservation'
import { messagingCapabilityFor } from './messagingCapabilityFixtures'
import type { MockEngineObserveOptions } from './mockEngineObserve'
import { mockObserveRecentWorkOlder } from './mockEngineObserveRecentWork'
import { mockObserveWorkRefresh } from './mockEngineObserveWorkRefresh'

export function mockObserveShellSurfaces(options: MockEngineObserveOptions) {
  const { getScenario, listeners } = options
  return {
    observeContext(onUpdate: (load: ContextLoad) => void) {
      return createObservation(listeners.context, onUpdate, () => {
        const scenario = getScenario()
        return scenario.context === 'defer'
          ? { kind: 'loading' as const }
          : scenario.context
      })
    },
    ...mockObserveRecentWorkOlder(options),
    ...mockObserveWorkRefresh(options),
    observeWorkflows(onUpdate: (load: WorkflowsLoad) => void) {
      return createObservation(listeners.workflows, onUpdate, () => {
        const scenario = getScenario()
        return scenario.workflows === 'defer'
          ? { kind: 'loading' as const }
          : scenario.workflows
      })
    },
    observeResources(onUpdate: (load: ResourcesLoad) => void) {
      return createObservation(listeners.resources, onUpdate, () => {
        const scenario = getScenario()
        return scenario.resources === 'defer'
          ? { kind: 'loading' as const }
          : scenario.resources
      })
    },
  }
}

export function mockObserveAuxSurfaces(options: MockEngineObserveOptions) {
  const { getScenario, listeners } = options
  return {
    ...mockObserveTaskStore(options),
    observeHarnesses(onUpdate: (load: HarnessesLoad) => void) {
      return createObservation(listeners.harnesses, onUpdate, () => {
        const scenario = getScenario()
        return scenario.harnesses === 'defer'
          ? { kind: 'loading' as const }
          : scenario.harnesses
      })
    },
    observeSettingsGeneral(onUpdate: (load: SettingsGeneralLoad) => void) {
      return createObservation(listeners.settingsGeneral, onUpdate, () => {
        const scenario = getScenario()
        return scenario.settingsGeneral === 'defer'
          ? { kind: 'loading' as const }
          : scenario.settingsGeneral
      })
    },
    observeRuntimeGate(onUpdate: (load: RuntimeGateLoad) => void) {
      const { runtimeGateStore } = options
      return createObservation(listeners.runtimeGate, onUpdate, () =>
        runtimeGateStore.current(),
      )
    },
    observeNeedsYou(onUpdate: (load: NeedsYouLoad) => void) {
      return createObservation(listeners.needsYou, onUpdate, () => {
        const scenario = getScenario()
        return scenario.needsYou === 'defer'
          ? { kind: 'loading' as const }
          : scenario.needsYou
      })
    },
    observeMessagingCapability(
      onUpdate: (load: import('../../model').MessagingCapabilityLoad) => void,
    ) {
      return createObservation(listeners.messagingCapability, onUpdate, () =>
        messagingCapabilityFor(getScenario()),
      )
    },
  }
}

export function mockObserveTaskStore(options: MockEngineObserveOptions) {
  const { listeners } = options
  return {
    observeTaskStore(onUpdate: (load: TaskStoreLoad) => void) {
      const { taskStoreStore } = options
      return createObservation(listeners.taskStore, onUpdate, () =>
        taskStoreStore.current(),
      )
    },
    inspectTaskStore(): ObservationHandle {
      const { taskStoreStore, listeners: sets, getScenario } = options
      const prior = taskStoreStore.current()
      const inspecting: TaskStoreLoad = {
        kind: 'ready',
        fact: { kind: 'inspecting' },
      }
      taskStoreStore.set(inspecting)
      for (const listener of sets.taskStore) listener(inspecting)
      let active = true
      queueMicrotask(() => {
        if (!active) return
        active = false
        const next =
          prior.kind === 'ready' && prior.fact.kind !== 'inspecting'
            ? prior
            : getScenario().taskStore
        taskStoreStore.set(next)
        for (const listener of sets.taskStore) listener(next)
      })
      return {
        id: asObservationId('inspect-task-store'),
        cancel() {
          if (!active) return
          active = false
          // Cancelled before the answer: restore the prior fact.
          taskStoreStore.set(prior)
          for (const listener of sets.taskStore) listener(prior)
        },
      }
    },
  }
}
