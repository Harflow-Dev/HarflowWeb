import { idleObservation } from '../adapters/mock/mockObservation'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import type { EnginePort } from '../application'
import {
  asObservationId,
  asTaskId,
  type ObservationHandle,
  type StartTaskRequest,
} from '../model'

export function noopObservation(id: string): ObservationHandle {
  return { id: asObservationId(id), cancel() {} }
}

function stubGateAndStorePorts(): Pick<
  EnginePort,
  | 'observeTaskStore'
  | 'inspectTaskStore'
  | 'observeRuntimeGate'
  | 'performRuntimeGateAction'
> {
  return {
    observeTaskStore(onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'ready', fact: { kind: 'compatible' } }),
      )
      return noopObservation('task-store')
    },
    inspectTaskStore: () => noopObservation('inspect-task-store'),
    observeRuntimeGate(onUpdate) {
      queueMicrotask(() => onUpdate({ kind: 'ready' }))
      return noopObservation('runtime-gate')
    },
    async performRuntimeGateAction() {
      return { kind: 'unknown' as const, message: 'stub' }
    },
  }
}

/** Minimal EnginePort for presentation tests; override only the surface under test. */
export function stubEnginePort(overrides: Partial<EnginePort>): EnginePort {
  return {
    observeContext: () => noopObservation('ctx'),
    observeWorkflows: () => noopObservation('wf'),
    observeWorkflowRun: () => noopObservation('workflow-run'),
    observeWorkflowEditor: () => noopObservation('workflow-editor'),
    observeWorkflowExecution: () => noopObservation('workflow-execution'),
    observeResources: () => noopObservation('res'),
    observeParallelGroup: () => noopObservation('parallel-group'),
    ...stubCapabilityPorts(),
    observeStatistics: () => noopObservation('stats'),
    observeTask: () => noopObservation('task'),
    observeTaskChanges: () => noopObservation('changes'),
    observeTaskEventsOlder: () => idleObservation(),
    readTaskArtifacts: () => idleObservation(),
    observeRecentWorkOlder: () => idleObservation(),
    observeWorkRefresh: () => noopObservation('work-refresh'),
    observeTaskEvents: () => noopObservation('events'),
    observeHarnesses: () => noopObservation('harnesses'),
    observeSettingsGeneral: () => noopObservation('settings-general'),
    ...stubGateAndStorePorts(),
    observeNeedsYou: () => noopObservation('needs'),
    async startTask(_request: StartTaskRequest) {
      return { kind: 'accepted', taskId: asTaskId('unused') }
    },
    async respondTaskApproval() {
      return { kind: 'unknown', message: 'stub' }
    },
    async refreshTaskApproval() {
      return null
    },
    async answerWorkflowAttentionCheckpoint() {
      return { kind: 'unknown' as const }
    },
    async refreshWorkflowAttentionCheckpoint() {
      return { kind: 'failed' as const }
    },
    async validateWorkflowDraft() {
      return { kind: 'valid' as const }
    },
    ...overrides,
  }
}

export async function flushMicrotasks(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}
