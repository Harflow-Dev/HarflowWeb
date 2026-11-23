import { asTaskId } from '../../model'
import type {
  ContextLoad,
  HarnessesLoad,
  NeedsYouLoad,
  ParallelGroupId,
  ParallelGroupLoad,
  PendingLaunchCapabilityLoad,
  PendingLaunchId,
  PendingLaunchInventoryLoad,
  PendingLaunchStatusLoad,
  ResourcesLoad,
  RuntimeGateLoad,
  SettingsGeneralLoad,
  StatisticsLoad,
  StatisticsRangeId,
  TaskChangesLoad,
  TaskChangesQuery,
  TaskEventsLoad,
  TaskEventsQuery,
  TaskId,
  TaskLoad,
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowRunContextLoad,
  WorkflowsLoad,
} from '../../model'
import {
  resolveStatisticsLoad,
  resolveTaskChangesLoad,
  resolveTaskEventsLoad,
  resolveTaskLoad,
  taskChangesKey,
  taskEventsKey,
  type MockListenerSets,
} from './mockEngineCore'
import {
  deferredParallelGroupLoading,
  parallelGroupLoadFor,
} from './parallelGroupFixtures'
import {
  pendingCapabilitySupported,
  pendingCapabilityUnsupported,
  pendingInventoryReady,
  pendingStatusLoadFor,
} from './pendingLaunchFixtures'
import { messagingCapabilityFor } from './messagingCapabilityFixtures'
import type { ScenarioDefinition } from './scenarios'
import { workflowEditorLoadFor } from './workflowEditorFixtures'
import { workflowExecutionLoadForScenario } from './workflowExecutionFixtures'
import { workflowRunLoadFor } from './workflowRunFixtures'

function queryFromChangesKey(key: string): TaskChangesQuery {
  const parts = key.split('\0')
  const taskId = asTaskId(parts[0] ?? '')
  const turnRaw = parts[1] ?? ''
  const repositoryRoot = parts[2] ?? ''
  const scope = parts[3] ?? ''
  const path = parts[4] ?? ''
  const pathBytesB64 = parts[5] ?? ''
  const selectedEntry =
    repositoryRoot &&
    (scope === 'committed_range' || scope === 'working_tree') &&
    (path || pathBytesB64)
      ? {
          repositoryRoot,
          scope: scope as 'committed_range' | 'working_tree',
          path: path || null,
          pathBytesB64: pathBytesB64 || null,
        }
      : null
  return {
    taskId,
    selectedEntry,
    turnTaskId: turnRaw === '' ? null : asTaskId(turnRaw),
  }
}

function republishCatalog(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.context) {
    listener(
      scenario.context === 'defer' ? { kind: 'loading' } : scenario.context,
    )
  }
  for (const listener of listeners.workflows) {
    listener(
      scenario.workflows === 'defer'
        ? { kind: 'loading' }
        : scenario.workflows,
    )
  }
  for (const listener of listeners.resources) {
    listener(
      scenario.resources === 'defer'
        ? { kind: 'loading' }
        : scenario.resources,
    )
  }
  for (const listener of listeners.statistics) {
    listener.send(resolveStatisticsLoad(scenario, listener.key))
  }
}

function republishTasks(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.tasks) {
    listener.send(resolveTaskLoad(scenario, listener.key))
  }
  for (const listener of listeners.taskChanges) {
    listener.send(
      resolveTaskChangesLoad(scenario, queryFromChangesKey(listener.key)),
    )
  }
  for (const listener of listeners.taskEvents) {
    listener.send(
      resolveTaskEventsLoad(scenario, { taskId: asTaskId(listener.key) }),
    )
  }
}

function republishSurfaces(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.harnesses) {
    listener(
      scenario.harnesses === 'defer'
        ? { kind: 'loading' }
        : scenario.harnesses,
    )
  }
  for (const listener of listeners.settingsGeneral) {
    listener(
      scenario.settingsGeneral === 'defer'
        ? { kind: 'loading' }
        : scenario.settingsGeneral,
    )
  }
  for (const listener of listeners.runtimeGate) {
    listener(scenario.runtimeGate)
  }
  for (const listener of listeners.needsYou) {
    listener(
      scenario.needsYou === 'defer' ? { kind: 'loading' } : scenario.needsYou,
    )
  }
  for (const listener of listeners.workflowRuns) {
    listener.send(workflowRunLoadFor(listener.key))
  }
  for (const listener of listeners.workflowEditors) {
    listener.send(
      scenario.workflowEditors === 'defer'
        ? { kind: 'loading' }
        : workflowEditorLoadFor(listener.key),
    )
  }
  for (const listener of listeners.workflowExecutions) {
    listener.send(
      scenario.workflowExecutions === 'defer'
        ? { kind: 'loading' }
        : workflowExecutionLoadForScenario(listener.key, scenario.id),
    )
  }
  for (const listener of listeners.parallelGroups) {
    listener.send(
      scenario.parallelGroups === 'defer'
        ? deferredParallelGroupLoading(listener.key)
        : parallelGroupLoadFor(listener.key),
    )
  }
  republishMessagingCapability(scenario, listeners)
  republishPendingLaunches(scenario, listeners)
}

function republishMessagingCapability(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.messagingCapability) {
    listener(messagingCapabilityFor(scenario))
  }
}

function republishPendingLaunches(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {

  for (const listener of listeners.pendingCapability) {
    if (scenario.pendingLaunchCapability === 'defer') {
      listener({ kind: 'loading' })
    } else {
      listener(
        scenario.pendingLaunchCapability
          ? pendingCapabilitySupported()
          : pendingCapabilityUnsupported(),
      )
    }
  }
  for (const listener of listeners.pendingInventory) {
    if (scenario.pendingLaunchInventory === 'defer') {
      listener({ kind: 'loading' })
    } else if (scenario.pendingLaunchInventory === 'default') {
      listener(pendingInventoryReady())
    } else {
      listener(scenario.pendingLaunchInventory)
    }
  }
  for (const listener of listeners.pendingStatus) {
    listener.send(
      pendingStatusLoadFor(
        listener.key,
        scenario.pendingLaunchStatus,
        scenario.seed?.openPendingLaunchId,
      ),
    )
  }
}

export function republishScenario(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  republishCatalog(scenario, listeners)
  republishTasks(scenario, listeners)
  republishSurfaces(scenario, listeners)
}

export function catalogPublishers(listeners: MockListenerSets) {
  return {
    publishContext(load: ContextLoad) {
      for (const listener of listeners.context) listener(load)
    },
    publishWorkflows(load: WorkflowsLoad) {
      for (const listener of listeners.workflows) listener(load)
    },
    publishResources(load: ResourcesLoad) {
      for (const listener of listeners.resources) listener(load)
    },
    publishTaskEvents(query: TaskEventsQuery, load: TaskEventsLoad) {
      const key = taskEventsKey(query)
      for (const listener of listeners.taskEvents) {
        if (listener.key === key) listener.send(load)
      }
    },
    publishStatistics(range: StatisticsRangeId, load: StatisticsLoad) {
      for (const listener of listeners.statistics) {
        if (listener.key === range) listener.send(load)
      }
    },
    publishTask(taskId: TaskId, load: TaskLoad) {
      for (const listener of listeners.tasks) {
        if (listener.key === taskId) listener.send(load)
      }
    },
  }
}

export function surfacePublishers(listeners: MockListenerSets) {
  return {
    publishHarnesses(load: HarnessesLoad) {
      for (const listener of listeners.harnesses) listener(load)
    },
    publishSettingsGeneral(load: SettingsGeneralLoad) {
      for (const listener of listeners.settingsGeneral) listener(load)
    },
    publishRuntimeGate(load: RuntimeGateLoad) {
      for (const listener of listeners.runtimeGate) listener(load)
    },
    publishNeedsYou(load: NeedsYouLoad) {
      for (const listener of listeners.needsYou) listener(load)
    },
    publishWorkflowRun(workflowId: WorkflowId, load: WorkflowRunContextLoad) {
      for (const listener of listeners.workflowRuns) {
        if (listener.key === workflowId) listener.send(load)
      }
    },
    publishWorkflowEditor(workflowId: WorkflowId, load: WorkflowEditorLoad) {
      for (const listener of listeners.workflowEditors) {
        if (listener.key === workflowId) listener.send(load)
      }
    },
    publishParallelGroup(groupId: ParallelGroupId, load: ParallelGroupLoad) {
      for (const listener of listeners.parallelGroups) {
        if (listener.key === groupId) listener.send(load)
      }
    },
    publishPendingLaunchCapability(load: PendingLaunchCapabilityLoad) {
      for (const listener of listeners.pendingCapability) listener(load)
    },
    publishPendingLaunchInventory(load: PendingLaunchInventoryLoad) {
      for (const listener of listeners.pendingInventory) listener(load)
    },
    publishPendingLaunchStatus(
      launchId: PendingLaunchId,
      load: PendingLaunchStatusLoad,
    ) {
      for (const listener of listeners.pendingStatus) {
        if (listener.key === launchId) listener.send(load)
      }
    },
    publishTaskChanges(query: TaskChangesQuery, load: TaskChangesLoad) {
      const key = taskChangesKey(query)
      for (const listener of listeners.taskChanges) {
        if (listener.key === key) listener.send(load)
      }
    },
  }
}
