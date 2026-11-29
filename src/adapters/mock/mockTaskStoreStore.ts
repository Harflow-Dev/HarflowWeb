import type { TaskStoreLoad } from '../../model'
import type { ScenarioDefinition } from './scenarios'

/**
 * Single mutable task-store load for the mock engine. Read by current(),
 * initial observation delivery, and every publish; reset on setScenario.
 */
export type MockTaskStoreStore = {
  readonly current: () => TaskStoreLoad
  readonly set: (load: TaskStoreLoad) => void
  readonly resetToScenario: () => void
}

export function createMockTaskStoreStore(
  getScenario: () => ScenarioDefinition,
): MockTaskStoreStore {
  let scenarioId = getScenario().id
  let current = getScenario().taskStore
  return {
    current() {
      const scenario = getScenario()
      if (scenario.id !== scenarioId) {
        scenarioId = scenario.id
        current = scenario.taskStore
      }
      return current
    },
    set(load) {
      current = load
    },
    resetToScenario() {
      const scenario = getScenario()
      scenarioId = scenario.id
      current = scenario.taskStore
    },
  }
}
