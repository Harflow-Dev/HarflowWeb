import { asTaskId } from '../../model'
import type {
  ContextLoad,
  ResourcesLoad,
  StatisticsLoad,
  StatisticsRangeId,
  TaskChangesQuery,
  TaskEventsLoad,
  TaskEventsQuery,
  TaskId,
  TaskLoad,
  WorkflowsLoad,
} from '../../model'
import {
  resolveStatisticsLoad,
  resolveTaskChangesLoad,
  resolveTaskEventsLoad,
  resolveTaskLoad,
  taskEventsKey,
  type MockListenerSets,
} from './mockEngineCore'
import { republishSurfaces } from './mockEnginePublishRepublish'
import type { ScenarioDefinition } from './scenarios'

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
