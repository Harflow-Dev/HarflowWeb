import type { MockListenerSets } from './mockEngineCore'
import {
  deferredParallelGroupLoading,
  parallelGroupLoadFor,
} from './parallelGroupFixtures'
import { messagingCapabilityFor } from './messagingCapabilityFixtures'
import { republishRuntimeGate } from './mockEnginePublishRuntimeGate'
import {
  pendingCapabilitySupported,
  pendingCapabilityUnsupported,
  pendingInventoryReady,
  pendingStatusLoadFor,
} from './pendingLaunchFixtures'
import type { ScenarioDefinition } from './scenarios'
import { workflowEditorLoadFor } from './workflowEditorFixtures'
import { workflowExecutionLoadForScenario } from './workflowExecutionFixtures'
import { workflowRunLoadFor } from './workflowRunFixtures'
import {
  deferredWorkflowEditorLoading,
  deferredWorkflowRunLoading,
  workflowSurfaceDeferred,
} from './workflowDeferredLoading'

function republishAuxSurfaces(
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
  for (const listener of listeners.taskStore) {
    listener(scenario.taskStore)
  }
  republishRuntimeGate(scenario, listeners)
  for (const listener of listeners.needsYou) {
    listener(
      scenario.needsYou === 'defer' ? { kind: 'loading' } : scenario.needsYou,
    )
  }
}

function republishWorkflowSurfaces(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  for (const listener of listeners.workflowRuns) {
    listener.send(workflowRunLoadFor(listener.key))
  }
  for (const listener of listeners.workflowEditors) {
    listener.send(
      workflowSurfaceDeferred(scenario.workflowEditors)
        ? deferredWorkflowEditorLoading(listener.key, scenario.id, scenario.workflowEditors)
        : workflowEditorLoadFor(listener.key),
    )
  }
  for (const listener of listeners.workflowExecutions) {
    listener.send(
      workflowSurfaceDeferred(scenario.workflowExecutions)
        ? deferredWorkflowRunLoading(listener.key, scenario.id, scenario.workflowExecutions)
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

export function republishSurfaces(
  scenario: ScenarioDefinition,
  listeners: MockListenerSets,
): void {
  republishAuxSurfaces(scenario, listeners)
  republishWorkflowSurfaces(scenario, listeners)
  republishMessagingCapability(scenario, listeners)
  republishPendingLaunches(scenario, listeners)
}
