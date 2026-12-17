import { describe, expect, it } from 'vitest'
import { idleObservation } from '../adapters/mock/mockObservation'
import { stubCapabilityPorts } from '../adapters/mock/stubCapabilityPorts'
import { createLoadHarnessesUseCase, type EnginePort } from '../application'
import {
  asObservationId,
  asTaskId,
  type HarnessesLoad,
  type ObservationHandle,
  type StartTaskRequest,
} from '../model'
import {
  populatedHarnessesLoad,
  unavailableHarnessesLoad,
} from '../adapters/mock/harnessFixtures'
import { HarnessesSession } from './harnessesSession'

function createCapturingPort(): {
  port: EnginePort
  capture: () => ((load: HarnessesLoad) => void) | null
} {
  let latest: ((load: HarnessesLoad) => void) | null = null
  const port: EnginePort = {
    observeContext() {
      return noopHandle('ctx')
    },
    observeWorkflows() {
      return noopHandle('wf')
    },
    observeWorkflowRun() {
      return noopHandle('workflow-run')
    },
    observeWorkflowEditor() {
      return noopHandle('workflow-editor')
    },
    observeWorkflowExecution() {
      return noopHandle('workflow-execution')
    },
    observeResources() {
      return noopHandle('res')
    },
    async validateWorkflowDraft() {
      return { kind: 'valid' as const }
    },
    observeParallelGroup() {
      return noopHandle('parallel-group')
    },
    ...stubCapabilityPorts(),
    observeStatistics() {
      return noopHandle('stats')
    },
    observeTask() {
      return noopHandle('task')
    },
    observeTaskChanges() {
      return noopHandle('changes')
    },
    readTaskArtifacts() {
      return idleObservation()
    },
    observeTaskEventsOlder() {
      return idleObservation()
    },
    observeRecentWorkOlder() {
      return idleObservation()
    },
    observeWorkRefresh() {
      return idleObservation()
    },
    observeTaskEvents() {
      return noopHandle('events')
    },
    observeHarnesses(onUpdate) {
      latest = onUpdate
      return {
        id: asObservationId('harnesses'),
        cancel() {
          if (latest === onUpdate) latest = null
        },
      }
    },
    observeSettingsGeneral() {
      return {
        id: asObservationId('unused-settings-general'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeTaskStore(onUpdate) {
      queueMicrotask(() =>
        onUpdate({ kind: 'ready', fact: { kind: 'compatible' } }),
      )
      return {
        id: asObservationId('unused-task-store'),
        cancel() {
          /* no-op */
        },
      }
    },
    inspectTaskStore() {
      return {
        id: asObservationId('unused-inspect-task-store'),
        cancel() {
          /* no-op */
        },
      }
    },
    observeRuntimeGate(onUpdate) {
      queueMicrotask(() => onUpdate({ kind: 'ready' }))
      return {
        id: asObservationId('unused-runtime-gate'),
        cancel() {
          /* no-op */
        },
      }
    },
    async performRuntimeGateAction() {
      return { kind: 'unknown' as const, message: 'stub' }
    },
    observeNeedsYou() {
      return noopHandle('needs')
    },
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
  }
  return { port, capture: () => latest }
}

function noopHandle(id: string): ObservationHandle {
  return {
    id: asObservationId(id),
    cancel() {
      /* no-op */
    },
  }
}

describe('HarnessesSession', () => {
  it('rejects a captured callback after replacement and disposal', () => {
    const { port, capture } = createCapturingPort()
    const session = new HarnessesSession(createLoadHarnessesUseCase(port))
    session.start()
    const first = capture()
    expect(first).toEqual(expect.any(Function))
    first!(populatedHarnessesLoad())
    expect(session.getState().load.kind).toBe('ready')

    session.start()
    expect(session.getState().load.kind).toBe('loading')
    first!(populatedHarnessesLoad())
    expect(session.getState().load.kind).toBe('loading')

    const second = capture()
    second!(unavailableHarnessesLoad())
    expect(session.getState().load).toEqual(unavailableHarnessesLoad())
    first!(populatedHarnessesLoad())
    expect(session.getState().load.kind).toBe('unavailable')

    session.dispose()
    second!(populatedHarnessesLoad())
    expect(session.getState().load.kind).toBe('unavailable')
  })

  it('clears ready facts when the current observation becomes unavailable', () => {
    const { port, capture } = createCapturingPort()
    const session = new HarnessesSession(createLoadHarnessesUseCase(port))
    session.start()
    const current = capture()
    current!(populatedHarnessesLoad())
    expect(JSON.stringify(session.getState())).toContain('Claude Code')
    current!(unavailableHarnessesLoad())
    const encoded = JSON.stringify(session.getState())
    expect(encoded).not.toContain('Claude Code')
    expect(encoded).not.toContain('Installed')
    expect(encoded).not.toContain('Ready')
    expect(session.getState().load).toEqual(unavailableHarnessesLoad())
  })

  it('collapses an expanded id missing from a ready observation and keeps a present one', () => {
    const { port, capture } = createCapturingPort()
    const session = new HarnessesSession(createLoadHarnessesUseCase(port))
    session.start()
    session.setExpandedId('claude-code')
    expect(session.getState().expandedId).toBe('claude-code')
    capture()!(populatedHarnessesLoad())
    expect(session.getState().expandedId).toBe('claude-code')

    session.setExpandedId('no-such-harness')
    capture()!(populatedHarnessesLoad())
    expect(session.getState().expandedId).toBeNull()

    session.setExpandedId('no-such-harness')
    capture()!(unavailableHarnessesLoad())
    expect(session.getState().expandedId).toBe('no-such-harness')
  })

  it('drops chrome for a harness the ready observation no longer lists', () => {
    const { port, capture } = createCapturingPort()
    const session = new HarnessesSession(createLoadHarnessesUseCase(port))
    session.start()
    const refusal = { message: 'refused', code: 'allowlist_error' }
    session.setExpandedId('claude-code')
    session.applyChrome({
      dialog: { kind: 'remove-harness', harnessId: 'gone', harnessLabel: 'Gone' },
      approvalDraft: 'github/*',
      approvalRefusal: { harnessId: 'claude-code', refusal },
      actionFailure: { harnessId: 'gone', refusal },
    })
    capture()!(populatedHarnessesLoad())
    const state = session.getState()
    expect(state.dialog).toBeNull()
    expect(state.actionFailure).toBeNull()
    expect(state.approvalDraft).toBe('github/*')
    expect(state.approvalRefusal?.harnessId).toBe('claude-code')
  })

  it('clears the typed value and refusal when the panel changes, and closes a dialog', () => {
    const { port, capture } = createCapturingPort()
    const session = new HarnessesSession(createLoadHarnessesUseCase(port))
    session.start()
    capture()!(populatedHarnessesLoad())
    session.setExpandedId('claude-code')
    session.applyChrome({
      approvalDraft: 'github/*',
      approvalRefusal: {
        harnessId: 'claude-code',
        refusal: { message: 'refused', code: 'human_only' },
      },
      dialog: {
        kind: 'remove-approval',
        harnessId: 'claude-code',
        harnessLabel: 'Claude Code',
        entry: 'linear/get_issue',
      },
    })
    session.closeDialog()
    expect(session.getState().dialog).toBeNull()
    expect(session.getState().approvalDraft).toBe('github/*')
    session.setExpandedId(null)
    expect(session.getState().approvalDraft).toBeNull()
    expect(session.getState().approvalRefusal).toBeNull()
  })
})
