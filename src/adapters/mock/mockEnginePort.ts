/**
 * Mock EnginePort assembly (observe + mutation callbacks).
 */
import type { EnginePort } from '../../application'
import type {
  AnswerWorkflowAttentionCheckpointRequest,
  ApprovalRespondOutcome,
  RespondTaskApprovalRequest,
  RuntimeGateAction,
  StartTaskOutcome,
  StartTaskRequest,
  TaskApprovalRequest,
  TaskId,
  TaskLoad,
  WorkflowCheckpointAnswerOutcome,
  WorkflowCheckpointRefreshResult,
  WorkflowRunId,
} from '../../model'
import { buildMockEngineObservePort } from './mockEngineObserve'
import { mockValidateWorkflowDraft } from './workflowEditingFixtures'
import type { MockListenerSets } from './mockEngineCore'
import { mockPerformRuntimeGateAction } from './mockRuntimeGateAction'
import type { MockRuntimeGateStore } from './mockRuntimeGateStore'
import type { MockTaskStoreStore } from './mockTaskStoreStore'

export function buildMockEnginePort(options: {
  readonly getScenario: Parameters<
    typeof buildMockEngineObservePort
  >[0]['getScenario']
  readonly listeners: MockListenerSets
  readonly runtimeGateStore: MockRuntimeGateStore
  readonly taskStoreStore: MockTaskStoreStore
  readonly patchContext: Parameters<
    typeof buildMockEngineObservePort
  >[0]['patchContext']
  readonly onStart: (request: StartTaskRequest) => Promise<StartTaskOutcome>
  readonly resolveTask: (taskId: TaskId) => TaskLoad
  readonly onRespondApproval: (
    request: RespondTaskApprovalRequest,
  ) => Promise<ApprovalRespondOutcome>
  readonly onRefreshApproval: (
    taskId: TaskId,
    requestId: string,
  ) => Promise<TaskApprovalRequest | null>
  readonly onAnswerCheckpoint: (
    request: AnswerWorkflowAttentionCheckpointRequest,
  ) => Promise<WorkflowCheckpointAnswerOutcome>
  readonly onRefreshCheckpoint: (
    workflowRunId: WorkflowRunId,
  ) => Promise<WorkflowCheckpointRefreshResult>
}): EnginePort {
  const observe = buildMockEngineObservePort(options)
  const {
    listeners,
    onStart,
    onRespondApproval,
    onRefreshApproval,
    onAnswerCheckpoint,
    onRefreshCheckpoint,
    runtimeGateStore,
  } = options
  return {
    ...observe,
    startTask(request) {
      return onStart(request)
    },
    performRuntimeGateAction(action: RuntimeGateAction) {
      return mockPerformRuntimeGateAction(action, {
        current: () => runtimeGateStore.current(),
        publish(load) {
          runtimeGateStore.set(load)
          for (const listener of listeners.runtimeGate) listener(load)
        },
      })
    },
    respondTaskApproval(request) {
      return onRespondApproval(request)
    },
    refreshTaskApproval(taskId, requestId) {
      return onRefreshApproval(taskId, requestId)
    },
    answerWorkflowAttentionCheckpoint(request) {
      return onAnswerCheckpoint(request)
    },
    refreshWorkflowAttentionCheckpoint(workflowRunId) {
      return onRefreshCheckpoint(workflowRunId)
    },
    validateWorkflowDraft(request) {
      return mockValidateWorkflowDraft(options.getScenario().id, request)
    },
  }
}
