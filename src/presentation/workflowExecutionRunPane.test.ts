import { describe, expect, it } from 'vitest'
import { createLoadWorkflowExecutionUseCase, type EnginePort } from '../application'
import { asObservationId, type WorkflowRunId, type WorkflowRunLoad } from '../model'
import {
  NIGHTLY_AUDIT_RUN_ID,
  SECURITY_REVIEWER_NODE_ID,
  nightlyAuditRun,
} from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowExecutionSession } from './workflowExecutionSession'

function open(run = nightlyAuditRun()) {
  const sends: Array<(load: WorkflowRunLoad) => void> = []
  const engine = {
    observeWorkflowExecution(id: WorkflowRunId, onUpdate: (load: WorkflowRunLoad) => void) {
      sends.push(onUpdate)
      return { id: asObservationId(`run-${id}`), cancel() {} }
    },
  } as unknown as EnginePort
  const session = new WorkflowExecutionSession(createLoadWorkflowExecutionUseCase(engine))
  session.start()
  session.open(NIGHTLY_AUDIT_RUN_ID)
  const send = (next: typeof run) => sends.at(-1)?.({ kind: 'ready', run: next })
  send(run)
  return { session, send }
}

describe('WorkflowExecutionSession run pane (Design parallel-run-pane)', () => {
  it('starts with the step selected and the pane shown', () => {
    const { session } = open()
    expect(session.getState()).toMatchObject({ noStepSelected: false, runPaneHidden: false })
  })

  it('deselects the step and selects it again', () => {
    const { session } = open()
    session.setRunPane({ stepSelected: false })
    expect(session.getState()).toMatchObject({ noStepSelected: true, selectedNodeId: null })
    session.setRunPane({ stepSelected: true })
    expect(session.getState().noStepSelected).toBe(false)
  })

  it('clears the orchestrator and on-demand choices when the step is toggled', () => {
    const { session } = open()
    session.selectOrchestrator(true)
    session.setRunPane({ stepSelected: false })
    expect(session.getState()).toMatchObject({ orchestratorSelected: false, noStepSelected: true })
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    session.setRunPane({ stepSelected: true })
    expect(session.getState()).toMatchObject({ selectedNodeId: null, noStepSelected: false })
  })

  it('keeps the deselection under an on-demand choice so closing it returns to the run pane', () => {
    const { session } = open()
    session.setRunPane({ stepSelected: false })
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState()).toMatchObject({ selectedNodeId: SECURITY_REVIEWER_NODE_ID, noStepSelected: true })
    session.selectNode(null)
    expect(session.getState()).toMatchObject({ selectedNodeId: null, noStepSelected: true })
  })

  it('hides and shows the pane', () => {
    const { session } = open()
    session.setRunPane({ hidden: true })
    expect(session.getState().runPaneHidden).toBe(true)
    session.setRunPane({ hidden: false })
    expect(session.getState().runPaneHidden).toBe(false)
  })

  it('ignores the choices for a run without an overview and drops them when it goes away', () => {
    const { overview: _omit, ...bare } = nightlyAuditRun()
    const { session, send } = open()
    session.setRunPane({ stepSelected: false, hidden: true })
    send(bare)
    expect(session.getState()).toMatchObject({ noStepSelected: false, runPaneHidden: false })
    session.setRunPane({ stepSelected: false, hidden: true })
    expect(session.getState()).toMatchObject({ noStepSelected: false, runPaneHidden: false })
  })

  it('keeps the choices across a new observation that still has an overview', () => {
    const { session, send } = open()
    session.setRunPane({ stepSelected: false, hidden: true })
    send(nightlyAuditRun())
    expect(session.getState()).toMatchObject({ noStepSelected: true, runPaneHidden: true })
  })

  it('resets the choices when another run opens', () => {
    const { session } = open()
    session.setRunPane({ stepSelected: false, hidden: true })
    session.close()
    expect(session.getState()).toMatchObject({ noStepSelected: false, runPaneHidden: false })
  })
})
