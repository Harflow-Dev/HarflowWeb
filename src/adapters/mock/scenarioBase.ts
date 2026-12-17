import {
  asTaskId,
  type ComposerContext,
  type ContextLoad,
} from '../../model'
import { populatedComposer, populatedSidebar } from './fixtures'
import { populatedHarnessesLoad } from './harnessFixtures'
import { waitingNeedsYouLoad } from './needsYouFixtures'
import { populatedResourcesLoad } from './resourceFixtures'
import { populatedSettingsGeneralLoad } from './settingsGeneralFixtures'
import { compatibleTaskStoreLoad } from './taskStoreFixtures'
import { runtimeGateReadyLoad } from './runtimeGateFixtures'
import type {
  DeferredSurface,
  WorkflowDeferredSurface,
  ScenarioDefinition,
  StatisticsScenario,
  TaskChangesScenario,
  TaskEventsScenario,
  TasksScenario,
} from './scenarios'
import { populatedWorkflowsLoad } from './workflowFixtures'

export function readyContext(
  sidebar = populatedSidebar(),
  options?: {
    readonly sidebarListingLoading?: boolean
  },
): ContextLoad {
  return {
    kind: 'ready',
    composer: populatedComposer(),
    sidebar,
    ...(options?.sidebarListingLoading === true
      ? { sidebarListingLoading: true }
      : {}),
  }
}

export const accepted = {
  kind: 'accepted' as const,
  taskId: asTaskId('task-mock-accepted'),
}

const resources = populatedResourcesLoad()
const workflows = populatedWorkflowsLoad()
const statistics: StatisticsScenario = 'default'
const tasks: TasksScenario = 'default'
const taskChanges: TaskChangesScenario = 'default'
const taskEvents: TaskEventsScenario = 'default'
const harnesses = populatedHarnessesLoad()
const needsYou = waitingNeedsYouLoad()
const settingsGeneral = populatedSettingsGeneralLoad()
const taskStore = compatibleTaskStoreLoad()
const runtimeGate = runtimeGateReadyLoad()
const workflowEditors: WorkflowDeferredSurface = 'default'
const workflowExecutions: WorkflowDeferredSurface = 'default'
const parallelGroups: DeferredSurface = 'default'
const messagingCapability = true
const pendingLaunchCapability = false
const pendingLaunchInventory = 'default' as const
const pendingLaunchStatus = 'default' as const

export function base(
  partial: Omit<
    ScenarioDefinition,
    | 'workflows'
    | 'resources'
    | 'statistics'
    | 'tasks'
    | 'taskChanges'
    | 'taskEvents'
    | 'harnesses'
    | 'settingsGeneral'
    | 'taskStore'
    | 'runtimeGate'
    | 'needsYou'
    | 'workflowEditors'
    | 'workflowExecutions'
    | 'parallelGroups'
    | 'messagingCapability'
    | 'pendingLaunchCapability'
    | 'pendingLaunchInventory'
    | 'pendingLaunchStatus'
  > &
    Partial<
      Pick<
        ScenarioDefinition,
        | 'workflows'
        | 'resources'
        | 'statistics'
        | 'tasks'
        | 'taskChanges'
        | 'taskEvents'
        | 'harnesses'
        | 'settingsGeneral'
        | 'taskStore'
        | 'runtimeGate'
        | 'needsYou'
        | 'workflowEditors'
        | 'workflowExecutions'
        | 'parallelGroups'
        | 'messagingCapability'
    | 'pendingLaunchCapability'
        | 'pendingLaunchInventory'
        | 'pendingLaunchStatus'
        | 'seed'
      >
    >,
): ScenarioDefinition {
  return {
    workflows,
    resources,
    statistics,
    tasks,
    taskChanges,
    taskEvents,
    harnesses,
    settingsGeneral,
    taskStore,
    runtimeGate,
    needsYou,
    workflowEditors,
    workflowExecutions,
    parallelGroups,
    messagingCapability,
    pendingLaunchCapability,
    pendingLaunchInventory,
    pendingLaunchStatus,
    ...partial,
  }
}

export function readyWithComposer(
  composer: ComposerContext,
  sidebar = populatedSidebar(),
): ContextLoad {
  return {
    kind: 'ready',
    composer,
    sidebar,
  }
}
