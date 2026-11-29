import type {
  HarnessesLoad,
  NeedsYouLoad,
  ParallelGroupId,
  ParallelGroupLoad,
  PendingLaunchCapabilityLoad,
  PendingLaunchId,
  PendingLaunchInventoryLoad,
  PendingLaunchStatusLoad,
  SettingsGeneralLoad,
  TaskChangesLoad,
  TaskChangesQuery,
  TaskStoreLoad,
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowRunContextLoad,
} from '../../model'
import { taskChangesKey, type MockListenerSets } from './mockEngineCore'
import { runtimeGatePublishers } from './mockEnginePublishRuntimeGate'

export function settingsSurfacePublishers(listeners: MockListenerSets) {
  return {
    publishHarnesses(load: HarnessesLoad) {
      for (const listener of listeners.harnesses) listener(load)
    },
    publishSettingsGeneral(load: SettingsGeneralLoad) {
      for (const listener of listeners.settingsGeneral) listener(load)
    },
    publishTaskStore(load: TaskStoreLoad) {
      for (const listener of listeners.taskStore) listener(load)
    },
    publishNeedsYou(load: NeedsYouLoad) {
      for (const listener of listeners.needsYou) listener(load)
    },
  }
}

export function workflowSurfacePublishers(listeners: MockListenerSets) {
  return {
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
    publishTaskChanges(query: TaskChangesQuery, load: TaskChangesLoad) {
      const key = taskChangesKey(query)
      for (const listener of listeners.taskChanges) {
        if (listener.key === key) listener.send(load)
      }
    },
  }
}

export function pendingSurfacePublishers(listeners: MockListenerSets) {
  return {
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
  }
}

export function surfacePublishers(listeners: MockListenerSets) {
  return {
    ...settingsSurfacePublishers(listeners),
    ...runtimeGatePublishers(listeners),
    ...workflowSurfacePublishers(listeners),
    ...pendingSurfacePublishers(listeners),
  }
}
