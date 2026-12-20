import { describe, expect, it } from 'vitest'
import {
  createLoadWorkflowExecutionUseCase,
  type EnginePort,
} from '../application'
import {
  asObservationId,
  asWorkflowNodeId,
  asWorkflowRunId,
  type WorkflowRunId,
  type WorkflowRunLoad,
} from '../model'
import {
  NIGHTLY_AUDIT_RUN_ID,
  SECURITY_REVIEWER_NODE_ID,
  nightlyAuditRun,
  workflowExecutionLoadFor,
} from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowExecutionSession } from './workflowExecutionSession'

function port(options?: { readonly auto?: boolean }): {
  engine: EnginePort
  saved: Array<{ id: WorkflowRunId; send: (load: WorkflowRunLoad) => void }>
} {
  const saved: Array<{ id: WorkflowRunId; send: (load: WorkflowRunLoad) => void }> = []
  const engine = {
    observeWorkflowExecution(id: WorkflowRunId, onUpdate: (load: WorkflowRunLoad) => void) {
      saved.push({ id, send: onUpdate })
      if (options?.auto !== false) {
        queueMicrotask(() => onUpdate(workflowExecutionLoadFor(id)))
      }
      return { id: asObservationId(`run-${id}`), cancel() {} }
    },
  } as unknown as EnginePort
  return { engine, saved }
}

function sessionFor(engine: EnginePort): WorkflowExecutionSession {
  return new WorkflowExecutionSession(createLoadWorkflowExecutionUseCase(engine))
}

describe('WorkflowExecutionSession', () => {
  it('shows only the requested run and ignores a mismatched payload', async () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    const missing = asWorkflowRunId('run-missing')
    session.open(missing)
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    await Promise.resolve()
    expect(session.getState().runId).toBe(missing)
    expect(session.getState().load.kind).toBe('loading')
    callback?.({ kind: 'unavailable', message: 'This workflow run is unavailable.' })
    expect(session.getState().load).toEqual({
      kind: 'unavailable',
      message: 'This workflow run is unavailable.',
    })
    session.open(NIGHTLY_AUDIT_RUN_ID)
    saved[1]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    const ready = session.getState().load
    expect(ready.kind).toBe('ready')
    if (ready.kind === 'ready') {
      expect(ready.run.runId).toBe(NIGHTLY_AUDIT_RUN_ID)
      expect(ready.run.definitionId).not.toBe(ready.run.runId)
      expect(ready.run.title).toBe('Nightly dependency audit')
    }
    saved[0]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    expect(session.getState().runId).toBe(NIGHTLY_AUDIT_RUN_ID)
  })

  it('keeps the workflow name already read while the run reads again', async () => {
    const { engine } = port()
    const session = sessionFor(engine)
    session.start()
    session.open(NIGHTLY_AUDIT_RUN_ID)
    expect(session.getState().load).toEqual({ kind: 'loading' })
    await Promise.resolve()
    expect(session.getState().load.kind).toBe('ready')
    session.suspend()
    expect(session.getState().load).toEqual({
      kind: 'loading',
      title: 'Nightly dependency audit',
    })
    session.resume()
    expect(session.getState().load).toEqual({
      kind: 'loading',
      title: 'Nightly dependency audit',
    })
    await Promise.resolve()
    expect(session.getState().load.kind).toBe('ready')
  })

  it('rejects a stale callback after the run closes', async () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const callback = saved[0]?.send
    session.close()
    callback?.({ kind: 'ready', run: nightlyAuditRun() })
    expect(session.getState().runId).toBeNull()
    expect(session.getState().load.kind).toBe('loading')
    expect(session.getState().selectedNodeId).toBeNull()
  })

  it('keeps the run choices through a loading observation and re-checks them on ready', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const send = saved[0]!.send
    send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    session.setRunPane({ hidden: true })
    session.setRunPane({ stepSelected: false })
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    const before = session.getState()
    expect(before.runPaneHidden).toBe(true)
    expect(before.noStepSelected).toBe(true)
    send({ kind: 'loading' })
    const loading = session.getState()
    expect(loading.load.kind).toBe('loading')
    expect(loading.selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    expect(loading.runPaneHidden).toBe(true)
    expect(loading.noStepSelected).toBe(true)
    send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    const ready = session.getState()
    expect(ready.selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    expect(ready.runPaneHidden).toBe(true)
    expect(ready.noStepSelected).toBe(true)
  })

  it('keeps the goal form and the orchestrator choice through a loading observation', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const send = saved[0]!.send
    const run = {
      ...nightlyAuditRun(),
      goalRevision: {
        revision: 2,
        history: [],
        control: { allowed: true as const },
        answeredElsewhere: null,
      },
    }
    send({ kind: 'ready', run })
    session.setGoalForm({ draft: 'New goal', failure: null })
    session.selectOrchestrator(true)
    expect(session.getState().goalForm).not.toBeNull()
    expect(session.getState().orchestratorSelected).toBe(true)
    send({ kind: 'loading' })
    expect(session.getState().goalForm).toEqual({ draft: 'New goal', failure: null })
    expect(session.getState().orchestratorSelected).toBe(true)
    send({ kind: 'ready', run })
    expect(session.getState().goalForm).toEqual({ draft: 'New goal', failure: null })
    expect(session.getState().orchestratorSelected).toBe(true)
  })

  it('keeps a same-run choice and clears it when the run opens again', async () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    const missing = asWorkflowNodeId('run-missing-node')
    session.open(NIGHTLY_AUDIT_RUN_ID)
    expect(session.getState().selectedNodeId).toBeNull()
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState().selectedNodeId).toBeNull()
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    const ready = session.getState().load
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState().load).toBe(ready)
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    if (ready.kind === 'ready') {
      expect(ready.run.selectedNodeId).not.toBe(SECURITY_REVIEWER_NODE_ID)
    }
    callback?.({
      kind: 'ready',
      run: { ...nightlyAuditRun(), progressLabel: 'Step 2 of 4 · 07:05' },
    })
    const updated = session.getState().load
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    expect(updated.kind).toBe('ready')
    if (updated.kind === 'ready') {
      expect(updated.run.progressLabel).toBe('Step 2 of 4 · 07:05')
      expect(updated.run.selectedNodeId).toBe(nightlyAuditRun().selectedNodeId)
      expect(updated.run.runId).toBe(NIGHTLY_AUDIT_RUN_ID)
    }
    session.selectNode(missing)
    expect(session.getState().selectedNodeId).toBe(missing)
    const held = session.getState().load
    expect(held.kind).toBe('ready')
    if (held.kind === 'ready') {
      expect(held.run.onDemand[0]?.nodeId).toBe(SECURITY_REVIEWER_NODE_ID)
      expect(held.run.selectedNodeId).not.toBe(missing)
    }
    session.close()
    callback?.({ kind: 'ready', run: nightlyAuditRun() })
    expect(session.getState().runId).toBeNull()
    expect(session.getState().selectedNodeId).toBeNull()
    session.open(NIGHTLY_AUDIT_RUN_ID)
    saved[1]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    expect(session.getState().selectedNodeId).toBeNull()
    expect(session.getState().load.kind).toBe('ready')
  })

  it('clears a selection whose node is gone and does not reopen it', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    const run = nightlyAuditRun()
    callback?.({
      kind: 'ready',
      run: {
        ...run,
        nodes: run.nodes.filter((node) => node.id !== SECURITY_REVIEWER_NODE_ID),
        onDemand: [],
      },
    })
    expect(session.getState().selectedNodeId).toBeNull()
    callback?.({ kind: 'ready', run })
    expect(session.getState().selectedNodeId).toBeNull()
  })

  it('clears a selection whose inspector is gone and does not reopen it', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    const run = nightlyAuditRun()
    callback?.({
      kind: 'ready',
      run: { ...run, onDemand: [] },
    })
    expect(session.getState().selectedNodeId).toBeNull()
    const cleared = session.getState().load
    expect(cleared.kind).toBe('ready')
    if (cleared.kind === 'ready') {
      expect(cleared.run.nodes.some((node) => node.id === SECURITY_REVIEWER_NODE_ID)).toBe(
        true,
      )
      expect(cleared.run.onDemand).toHaveLength(0)
    }
    callback?.({
      kind: 'ready',
      run: {
        ...run,
        onDemand: run.onDemand.map((item) =>
          item.call === null
            ? item
            : { ...item, call: { ...item.call, result: 'Done · restored · 01:12' } },
        ),
      },
    })
    expect(session.getState().selectedNodeId).toBeNull()
    const restored = session.getState().load
    expect(restored.kind).toBe('ready')
    if (restored.kind === 'ready') {
      expect(restored.run.onDemand[0]?.call?.result).toBe('Done · restored · 01:12')
    }
  })

  it('keeps the selection and shows changed inspector text', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    const run = nightlyAuditRun()
    callback?.({
      kind: 'ready',
      run: {
        ...run,
        onDemand: run.onDemand.map((item) =>
          item.call === null
            ? item
            : { ...item, call: { ...item.call, result: 'Done · refreshed · 01:40' } },
        ),
      },
    })
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    const updated = session.getState().load
    expect(updated.kind).toBe('ready')
    if (updated.kind === 'ready') {
      expect(updated.run.onDemand[0]?.call?.result).toBe('Done · refreshed · 01:40')
      expect(updated.run.onDemand[0]?.call?.result).not.toBe('Done · no advisories · 01:12')
    }
  })

  it('keeps Parallel across a same-run update and falls back without borrowing', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    const callback = saved[0]?.send
    callback?.(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    expect(session.getState().viewMode).toBe('graph')
    session.setViewMode('parallel')
    expect(session.getState().viewMode).toBe('parallel')
    const run = nightlyAuditRun()
    const parallel = run.parallel
    if (!parallel) throw new Error('missing parallel')
    callback?.({
      kind: 'ready',
      run: {
        ...run,
        progressLabel: 'Step 2 of 4 · 07:05',
        parallel: {
          ...parallel,
          lanes: parallel.lanes.map((lane) =>
            lane.id === 'lane-scan-npm'
              ? { ...lane, statusMeta: 'Running 03:10' }
              : lane,
          ),
        },
      },
    })
    expect(session.getState().viewMode).toBe('parallel')
    const updated = session.getState().load
    expect(updated.kind).toBe('ready')
    if (updated.kind === 'ready') {
      expect(updated.run.parallel?.lanes[1]?.statusMeta).toBe('Running 03:10')
    }
    callback?.({ kind: 'ready', run: { ...run, parallel: null } })
    expect(session.getState().viewMode).toBe('graph')
    session.setViewMode('parallel')
    expect(session.getState().viewMode).toBe('graph')
  })

  it('resets to Graph when the run closes and opens again', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    saved[0]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.setViewMode('parallel')
    session.selectNode(SECURITY_REVIEWER_NODE_ID)
    expect(session.getState().viewMode).toBe('parallel')
    expect(session.getState().selectedNodeId).toBe(SECURITY_REVIEWER_NODE_ID)
    session.close()
    expect(session.getState().viewMode).toBe('graph')
    expect(session.getState().selectedNodeId).toBeNull()
    session.open(NIGHTLY_AUDIT_RUN_ID)
    saved[1]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    expect(session.getState().viewMode).toBe('graph')
    expect(session.getState().selectedNodeId).toBeNull()
  })

  it('resets to Graph on a direct reopen of the same run', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    saved[0]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.setViewMode('parallel')
    expect(session.getState().viewMode).toBe('parallel')
    session.open(NIGHTLY_AUDIT_RUN_ID)
    expect(session.getState().viewMode).toBe('graph')
    saved[1]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    expect(session.getState().viewMode).toBe('graph')
  })

  it('records open while suspended and attaches the read on resume', () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(NIGHTLY_AUDIT_RUN_ID)
    expect(saved).toHaveLength(1)
    saved[0]?.send(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    session.suspend()
    const other = asWorkflowRunId('run-gate-held-open')
    session.open(other)
    expect(saved).toHaveLength(1)
    expect(session.getState().runId).toBe(other)
    expect(session.getState().load.kind).toBe('loading')
    session.resume()
    expect(saved).toHaveLength(2)
    expect(saved[1]?.id).toBe(other)
  })
})
