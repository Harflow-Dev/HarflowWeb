import type { RuntimeGateLoad } from '../../model'
import type { MockListenerSets } from './mockEngineCore'
import type { ScenarioDefinition } from './scenarios'

export function republishRuntimeGate(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.runtimeGate) {
    listener(scenario.runtimeGate)
  }
}

export function runtimeGatePublishers(listeners: MockListenerSets) {
  return {
    publishRuntimeGate(load: RuntimeGateLoad) {
      for (const listener of listeners.runtimeGate) listener(load)
    },
  }
}
