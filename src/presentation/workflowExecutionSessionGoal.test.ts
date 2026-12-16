import { describe, expect, it } from 'vitest'
import { createLoadWorkflowExecutionUseCase, type EnginePort } from '../application'
import {
  asObservationId,
  type WorkflowRunGoalRevision,
  type WorkflowRunId,
  type WorkflowRunLoad,
} from '../model'
import { NIGHTLY_AUDIT_RUN_ID, nightlyAuditRun } from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowExecutionSession } from './workflowExecutionSession'

const REVISABLE: WorkflowRunGoalRevision = {
  revision: 2,
  history: [],
  control: { allowed: true },
  answeredElsewhere: null,
}

function opened(): {
  readonly session: WorkflowExecutionSession
  readonly send: (load: WorkflowRunLoad) => void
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

function ready(goalRevision?: WorkflowRunGoalRevision): WorkflowRunLoad {
  const run = nightlyAuditRun()
  return { kind: 'ready', run: goalRevision ? { ...run, goalRevision } : run }
}

describe('WorkflowExecutionSession goal form (Design 461e10c, Messages and goal)', () => {
  it('opens, edits and closes the form only while the run allows a revision', () => {
    const { session, send } = opened()
    session.setGoalForm({ draft: 'Too early', failure: null })
    expect(session.getState().goalForm).toBeNull()
    send(ready(REVISABLE))
    session.setGoalForm({ draft: 'Draft', failure: null })
    expect(session.getState().goalForm).toEqual({ draft: 'Draft', failure: null })
    session.setGoalForm({ draft: 'Draft two', failure: null })
    expect(session.getState().goalForm?.draft).toBe('Draft two')
    session.setGoalForm(null)
    expect(session.getState().goalForm).toBeNull()
  })

  it('ignores the form for a run without revision facts or with a refused control', () => {
    const { session, send } = opened()
    send(ready())
    session.setGoalForm({ draft: 'Draft', failure: null })
    expect(session.getState().goalForm).toBeNull()
    send(ready({ ...REVISABLE, control: { allowed: false, reason: 'Waiting.' } }))
    session.setGoalForm({ draft: 'Draft', failure: null })
    expect(session.getState().goalForm).toBeNull()
  })

  it('drops an open form once the run refuses a revision or the caller answers', () => {
    const { session, send } = opened()
    send(ready(REVISABLE))
    session.setGoalForm({ draft: 'Draft', failure: null })
    send(ready({ ...REVISABLE, control: { allowed: false, reason: 'Waiting.' } }))
    expect(session.getState().goalForm).toBeNull()
    send(ready(REVISABLE))
    session.setGoalForm({ draft: 'Draft', failure: null })
    send(
      ready({ ...REVISABLE, answeredElsewhere: { callerAnswer: 'Caller', savedDraft: 'Draft' } }),
    )
    expect(session.getState().goalForm).toBeNull()
  })

  it('keeps the form across an observation that still allows a revision, and resets on reopen', () => {
    const { session, send } = opened()
    send(ready(REVISABLE))
    session.setGoalForm({ draft: 'Draft', failure: 'Refused.' })
    send(ready(REVISABLE))
    expect(session.getState().goalForm).toEqual({ draft: 'Draft', failure: 'Refused.' })
    session.close()
    session.open(NIGHTLY_AUDIT_RUN_ID)
    expect(session.getState().goalForm).toBeNull()
  })
})
