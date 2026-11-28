import type { RuntimeGateLoad } from '../../model'
import type { ScenarioDefinition } from './scenarios'

/**
 * Single mutable runtime-gate load for the mock engine. Read by current(),
 * initial observation delivery, and every publish; reset on setScenario.
 */
export type MockRuntimeGateStore = {
  readonly current: () => RuntimeGateLoad
  readonly set: (load: RuntimeGateLoad) => void
  readonly resetToScenario: () => void
}

export function createMockRuntimeGateStore(
  getScenario: () => ScenarioDefinition,
): MockRuntimeGateStore {
  let scenarioId = getScenario().id
  let current = getScenario().runtimeGate
  return {
    current() {
      const scenario = getScenario()
      if (scenario.id !== scenarioId) {
        scenarioId = scenario.id
        current = scenario.runtimeGate
      }
      return current
    },
    set(load) {
      current = load
    },
    resetToScenario() {
      const scenario = getScenario()
      scenarioId = scenario.id
      current = scenario.runtimeGate
    },
  }
}
