import type {
  ParallelGroupId,
  ParallelGroupLoad,
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowRunLoad,
} from '../../model'
import { createKeyedObservation } from './mockObservation'
import {
  deferredParallelGroupLoading,
  parallelGroupLoadFor,
} from './parallelGroupFixtures'
import {
  deferredWorkflowEditorLoading,
  deferredWorkflowRunLoading,
  workflowSurfaceDeferred,
} from './workflowDeferredLoading'
import { workflowEditorLoadForScenario } from './workflowEditingFixtures'
import { workflowExecutionLoadForScenario } from './workflowExecutionFixtures'
import { workflowRunLoadFor } from './workflowRunFixtures'
import type { MockEngineObserveOptions } from './mockEngineObserve'

export function mockObserveWorkflowListSurfaces(options: MockEngineObserveOptions) {
  const { getScenario, listeners } = options
  return {
    observeWorkflowRun(
      workflowId: WorkflowId,
      onUpdate: (load: import('../../model').WorkflowRunContextLoad) => void,
    ) {
      return createKeyedObservation(
        listeners.workflowRuns,
        workflowId,
        onUpdate,
        (id) => workflowRunLoadFor(id),
      )
    },
    observeWorkflowEditor(
      workflowId: WorkflowId,
      onUpdate: (load: WorkflowEditorLoad) => void,
    ) {
      return createKeyedObservation(
        listeners.workflowEditors,
        workflowId,
        onUpdate,
        (id): WorkflowEditorLoad => {
          const scenario = getScenario()
          if (workflowSurfaceDeferred(scenario.workflowEditors)) {
            return deferredWorkflowEditorLoading(id, scenario.id, scenario.workflowEditors)
          }
          return workflowEditorLoadForScenario(id, scenario.id)
        },
      )
    },
  }
}

export function mockObserveWorkflowRunSurfaces(options: MockEngineObserveOptions) {
  const { getScenario, listeners } = options
  return {
    observeWorkflowExecution(
      runId: import('../../model').WorkflowRunId,
      onUpdate: (load: WorkflowRunLoad) => void,
    ) {
      return createKeyedObservation(
        listeners.workflowExecutions,
        runId,
        onUpdate,
        (id): WorkflowRunLoad => {
          const scenario = getScenario()
          if (workflowSurfaceDeferred(scenario.workflowExecutions)) {
            return deferredWorkflowRunLoading(id, scenario.id, scenario.workflowExecutions)
          }
          return workflowExecutionLoadForScenario(id, scenario.id)
        },
      )
    },
    observeParallelGroup(
      groupId: ParallelGroupId,
      onUpdate: (load: ParallelGroupLoad) => void,
    ) {
      return createKeyedObservation(
        listeners.parallelGroups,
        groupId,
        onUpdate,
        (id): ParallelGroupLoad => {
          const scenario = getScenario()
          if (scenario.parallelGroups === 'defer') {
            return deferredParallelGroupLoading(id)
          }
          return parallelGroupLoadFor(id)
        },
      )
    },
  }
}