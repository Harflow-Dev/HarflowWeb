import { describe, expect, it } from 'vitest'
import { createLoadWorkflowExecutionUseCase, type EnginePort } from '../application'
import { asObservationId, type WorkflowRunId, type WorkflowRunLoad } from '../model'
import {
  NIGHTLY_AUDIT_RUN_ID,
  SECURITY_REVIEWER_NODE_ID,
  nightlyAuditRun,
} from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowExecutionSession } from './workflowExecutionSession'

function manualSession(): {
  session: WorkflowExecutionSession
  send: (load: WorkflowRunLoad) => void
} {
  let send: (load: WorkflowRunLoad) => void = () => {}
  const engine = {
    observeWorkflowExecution(id: WorkflowRunId, onUpdate: (load: WorkflowRunLoad) => void) {
      send = onUpdate
      return { id: asObservationId(`run-${id}`), cancel() {} }
    },
  } as unknown as EnginePort
  const session = new WorkflowExecutionSession(createLoadWorkflowExecutionUseCase(engine))
  session.open(NIGHTLY_AUDIT_RUN_ID)
  return { session, send: (load) => send(load) }
}

describe('WorkflowExecutionSession orchestrator selection', () => {
  it('selects the orchestrator instead of a node, and a node instead of the orchestrator', () => {
    const { session, send } = manualSession()
    send({ kind: 'ready', run: nightlyAuditRun() })
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    session.selectOrchestrator(true)
    expect(session.getState().orchestratorSelected).toBe(true)
    expect(session.getState().selectedNodeId).toBeNull()
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState().orchestratorSelected).toBe(false)
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
  })

  it('ignores the choice before the run is ready or without a conversation', () => {
    const { session, send } = manualSession()
    session.selectOrchestrator(true)
    expect(session.getState().orchestratorSelected).toBe(false)
    const run = nightlyAuditRun()
    send({ kind: 'ready', run: { ...run, orchestrator: { ...run.orchestrator, conversation: null } } })
    session.selectOrchestrator(true)
    expect(session.getState().orchestratorSelected).toBe(false)
  })

  it('drops the choice when a later observation loses the conversation', () => {
    const { session, send } = manualSession()
    const run = nightlyAuditRun()
    send({ kind: 'ready', run })
    session.selectOrchestrator(true)
    send({ kind: 'ready', run })
    expect(session.getState().orchestratorSelected).toBe(true)
    send({ kind: 'ready', run: { ...run, orchestrator: { ...run.orchestrator, conversation: null } } })
    expect(session.getState().orchestratorSelected).toBe(false)
  })

  it('resets the choice when the run closes', () => {
    const { session, send } = manualSession()
    send({ kind: 'ready', run: nightlyAuditRun() })
    session.selectOrchestrator(true)
    session.close()
    expect(session.getState().orchestratorSelected).toBe(false)
  })
})
