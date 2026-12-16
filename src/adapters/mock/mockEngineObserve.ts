/**
 * Mock EnginePort observation surface (subscribe + read paths).
 */
import type { TaskId, TaskLoad } from '../../model'
import type { ScenarioDefinition } from './scenarios'
import type { MockListenerSets } from './mockEngineCore'
import {
  mockObserveAuxSurfaces,
  mockObserveShellSurfaces,
} from './mockEngineObserveCatalog'
import { mockObservePendingSurfaces } from './mockEngineObservePending'
import {
  mockObserveStatisticsSurface,
  mockObserveTaskArtifactsSurface,
  mockObserveTaskEventSurfaces,
} from './mockEngineObserveTasks'
import {
  mockObserveWorkflowListSurfaces,
  mockObserveWorkflowRunSurfaces,
} from './mockEngineObserveWorkflows'
import type { MockRuntimeGateStore } from './mockRuntimeGateStore'
import type { MockTaskStoreStore } from './mockTaskStoreStore'

export type MockEngineObserveOptions = {
  readonly getScenario: () => ScenarioDefinition
  readonly listeners: MockListenerSets
  readonly resolveTask: (taskId: TaskId) => TaskLoad
  readonly runtimeGateStore: MockRuntimeGateStore
  readonly taskStoreStore: MockTaskStoreStore
  /** Persist a cleared/updated context for later observeContext reads. */
  readonly patchContext: (context: ScenarioDefinition['context']) => void
}

export function buildMockEngineObservePort(options: MockEngineObserveOptions) {
  return {
    ...mockObserveShellSurfaces(options),
    ...mockObserveAuxSurfaces(options),
    ...mockObserveStatisticsSurface(options),
    ...mockObserveTaskEventSurfaces(options),
    ...mockObserveTaskArtifactsSurface(),
    ...mockObserveWorkflowListSurfaces(options),
    ...mockObserveWorkflowRunSurfaces(options),
    ...mockObservePendingSurfaces(options),
  }
}