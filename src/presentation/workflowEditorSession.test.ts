import { describe, expect, it } from 'vitest'
import {
  createLoadWorkflowEditorUseCase,
  type EnginePort,
} from '../application'
import {
  asObservationId,
  asWorkflowId,
  asWorkflowNodeId,
  findWorkflowEditorNode,
  WORKFLOW_VALIDATOR_NO_ANSWER,
  workflowDraftKey,
  type ValidateWorkflowDraftRequest,
  type WorkflowEditorLoad,
  type WorkflowId,
  type WorkflowValidation,
} from '../model'
import {
  EDITOR_NIGHTLY_ID,
  EDITOR_RELEASE_ID,
  workflowEditorLoadFor,
} from '../adapters/mock/workflowEditorFixtures'
import { workflowBuilderSession } from '../adapters/mock/workflowBuilderFixtures'
import { WorkflowEditorSession } from './workflowEditorSession'

function port(options?: { readonly auto?: boolean }): {
  engine: EnginePort
  saved: Array<{ id: WorkflowId; send: (load: WorkflowEditorLoad) => void }>
} {
  const saved: Array<{ id: WorkflowId; send: (load: WorkflowEditorLoad) => void }> = []
  const engine = {
    observeWorkflowEditor(id: WorkflowId, onUpdate: (load: WorkflowEditorLoad) => void) {
      saved.push({ id, send: onUpdate })
      if (options?.auto !== false) {
        const load = workflowEditorLoadFor(id)
        queueMicrotask(() => onUpdate(load))
      }
      return { id: asObservationId(`editor-${id}`), cancel() {} }
    },
  } as unknown as EnginePort
  return { engine, saved }
}

function sessionFor(engine: EnginePort): WorkflowEditorSession {
  return new WorkflowEditorSession(createLoadWorkflowEditorUseCase(engine))
}

describe('WorkflowEditorSession', () => {
  it('keeps each definition selection and ignores a foreign payload on the current callback', async () => {
    const { engine, saved } = port()
    const session = sessionFor(engine)
    session.open(EDITOR_RELEASE_ID)
    await Promise.resolve()
    session.select(asWorkflowNodeId('release-plan'))
    const releaseSelection = session.getState().selections[EDITOR_RELEASE_ID]
    const stale = saved[0]
    session.open(EDITOR_NIGHTLY_ID)
    expect(session.getState().load.kind).toBe('loading')
    stale?.send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
    expect(session.getState().load.kind).toBe('loading')
    expect(session.getState().selections[EDITOR_RELEASE_ID]).toBe(releaseSelection)
    await Promise.resolve()
    const nightly = session.getState().load
    expect(nightly.kind).toBe('ready')
    if (nightly.kind === 'ready') {
      expect(nightly.definition.workflowId).toBe(EDITOR_NIGHTLY_ID)
      expect(nightly.definition.title).toBe('Nightly dependency audit')
    }
    expect(session.getState().selections[EDITOR_NIGHTLY_ID]).toBe(
      asWorkflowNodeId('nightly-audit'),
    )
    expect(session.getState().selections[EDITOR_RELEASE_ID]).toBe(
      asWorkflowNodeId('release-plan'),
    )
    saved[1]?.send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
    const shown = session.getState().load
    expect(shown.kind).toBe('ready')
    if (shown.kind === 'ready') {
      expect(shown.definition.title).toBe('Nightly dependency audit')
    }
  })

  it('keeps the workflow name already read while the editor reads again, and not another workflow\'s', async () => {
    const { engine } = port()
    const session = sessionFor(engine)
    session.open(EDITOR_RELEASE_ID)
    expect(session.getState().load).toEqual({ kind: 'loading' })
    await Promise.resolve()
    expect(session.getState().load.kind).toBe('ready')
    session.start()
    expect(session.getState().load).toEqual({
      kind: 'loading',
      title: 'Release checklist',
    })
    await Promise.resolve()
    session.open(EDITOR_NIGHTLY_ID)
    expect(session.getState().load).toEqual({ kind: 'loading' })
  })

  it('rejects a disposed callback and an unmapped id', async () => {
    const { engine, saved } = port()
    const session = sessionFor(engine)
    session.open(EDITOR_RELEASE_ID)
    await Promise.resolve()
    const stale = saved[0]
    session.dispose()
    stale?.send({ kind: 'unavailable', message: 'late' })
    expect(session.getState().load.kind).toBe('ready')

    const next = sessionFor(engine)
    next.open(asWorkflowId('wf-docs-links'))
    await Promise.resolve()
    expect(next.getState().load).toEqual({
      kind: 'unavailable',
      message: 'This workflow is unavailable.',
    })
    next.select(asWorkflowNodeId('release-review'))
    expect(next.getState().selections[EDITOR_RELEASE_ID]).toBeUndefined()
  })

  it('keeps a removed node id and does not select a substitute', async () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    const review = asWorkflowNodeId('release-review')
    session.open(EDITOR_RELEASE_ID)
    const ready = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    saved[0]?.send(ready)
    expect(session.getState().selections[EDITOR_RELEASE_ID]).toBe(review)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    saved[0]?.send({
      kind: 'ready',
      definition: {
        ...ready.definition,
        defaultSelectedId: asWorkflowNodeId('release-plan'),
        nodes: ready.definition.nodes.filter((node) => node.id !== review),
        edges: ready.definition.edges.filter(
          (edge) => edge.from !== review && edge.to !== review,
        ),
      },
    })
    expect(session.getState().selections[EDITOR_RELEASE_ID]).toBe(review)
    const shown = session.getState().load
    if (shown.kind === 'ready') {
      expect(findWorkflowEditorNode(shown.definition, review)).toBeNull()
      expect(shown.definition.nodes.some((node) => node.title === 'Plan')).toBe(true)
    }
    session.select(asWorkflowNodeId('not-a-node'))
    expect(session.getState().selections[EDITOR_RELEASE_ID]).toBe(review)
  })

  it('keeps the selected orchestrator when a stale Release payload arrives', async () => {
    const { engine, saved } = port({ auto: false })
    const session = sessionFor(engine)
    session.open(EDITOR_NIGHTLY_ID)
    saved[0]?.send(workflowEditorLoadFor(EDITOR_NIGHTLY_ID))
    const orchestrator = asWorkflowNodeId('nightly-orchestrator')
    session.select(orchestrator)
    saved[0]?.send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
    expect(session.getState().selections[EDITOR_NIGHTLY_ID]).toBe(orchestrator)
    const shown = session.getState().load
    expect(shown.kind).toBe('ready')
    if (shown.kind !== 'ready') return
    expect(shown.definition.workflowId).toBe(EDITOR_NIGHTLY_ID)
    const node = findWorkflowEditorNode(shown.definition, orchestrator)
    expect(node?.locked).toBe(true)
    expect(node?.sections.map((section) => section.label)).toEqual([
      'AGENT',
      'INSTRUCTIONS',
      'LIMITS',
    ])
    const instructions = node?.sections.find((section) => section.id === 'instructions')?.fields[0]
    expect(instructions && 'value' in instructions ? instructions.value : '').toContain('lockfile')
    expect(
      shown.definition.edges.some((edge) => edge.from === orchestrator || edge.to === orchestrator),
    ).toBe(false)
  })
})

type Pending = {
  readonly request: ValidateWorkflowDraftRequest
  readonly resolve: (validation: WorkflowValidation) => void
  readonly reject: (error: unknown) => void
}

function validatingPort(): { engine: EnginePort; pending: Pending[]; send: (load: WorkflowEditorLoad) => void } {
  const pending: Pending[] = []
  let send: (load: WorkflowEditorLoad) => void = () => {}
  const engine = {
    observeWorkflowEditor(id: WorkflowId, onUpdate: (load: WorkflowEditorLoad) => void) {
      send = onUpdate
      return { id: asObservationId(`editor-${id}`), cancel() {} }
    },
    validateWorkflowDraft(request: ValidateWorkflowDraftRequest) {
      return new Promise<WorkflowValidation>((resolve, reject) => {
        pending.push({ request, resolve, reject })
      })
    },
  } as unknown as EnginePort
  return { engine, pending, send: (load) => send(load) }
}

const ORCHESTRATOR = asWorkflowNodeId('release-orchestrator')
const TURNS = 'release-orchestrator-turns'

function openRelease() {
  const port = validatingPort()
  const session = sessionFor(port.engine)
  session.open(EDITOR_RELEASE_ID)
  port.send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
  const draft = () => session.getState().drafts[EDITOR_RELEASE_ID]
  return { ...port, session, draft }
}

async function settle(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}

describe('WorkflowEditorSession draft', () => {
  it('keeps an edit, asks the validator and shows only the newest answer', async () => {
    const { session, pending, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    expect(draft()?.edits).toEqual({ [workflowDraftKey(ORCHESTRATOR, TURNS)]: '40' })
    expect(draft()?.check).toEqual({ kind: 'checking' })
    expect(pending[0]?.request).toEqual({
      workflowId: EDITOR_RELEASE_ID,
      draft: { name: null, edits: { [workflowDraftKey(ORCHESTRATOR, TURNS)]: '40' } },
    })
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '41' })
    pending[0]?.resolve({ kind: 'invalid', message: 'old' })
    await settle()
    expect(draft()?.check).toEqual({ kind: 'checking' })
    pending[1]?.resolve({ kind: 'valid' })
    await settle()
    expect(draft()?.check).toEqual({ kind: 'answered', validation: { kind: 'valid' } })
  })

  it('reports a validator that throws as unavailable', async () => {
    const { session, pending, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    pending[0]?.reject(new Error('down'))
    await settle()
    await settle()
    expect(draft()?.check).toEqual({
      kind: 'answered',
      validation: { kind: 'unavailable', message: WORKFLOW_VALIDATOR_NO_ANSWER },
    })
  })

  it('ignores choices and wrong value kinds, and returns to clean without asking', () => {
    const { session, pending, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: 'release-orchestrator-harness', value: 'Codex' })
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: true })
    expect(draft()).toBeUndefined()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '' })
    expect(draft()?.edits).toEqual({})
    expect(draft()?.check).toEqual({ kind: 'idle' })
    expect(pending).toHaveLength(1)
  })

  it('discards to the saved revision and opens and closes dialogs', () => {
    const { session, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    session.edit({ kind: 'missing-menu', open: true })
    session.edit({ kind: 'dialog', dialog: 'discard' })
    expect(draft()?.dialog).toBe('discard')
    expect(draft()?.missingMenuOpen).toBe(false)
    session.edit({ kind: 'discard' })
    expect(draft()?.edits).toEqual({})
    expect(draft()?.dialog).toBeNull()
  })

  it('takes a name only for a never-saved workflow, and asks nothing while it is blank', () => {
    const { session, pending, send, draft } = openRelease()
    session.edit({ kind: 'name', value: 'Renamed' })
    expect(draft()).toBeUndefined()
    const ready = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    send({ kind: 'ready', definition: { ...ready.definition, title: '', neverSaved: true } })
    session.edit({ kind: 'name', value: '  ' })
    expect(draft()?.check).toEqual({ kind: 'idle' })
    expect(pending).toHaveLength(0)
    session.edit({ kind: 'name', value: 'Ship it' })
    expect(pending[0]?.request.draft.name).toBe('Ship it')
    session.edit({ kind: 'dialog', dialog: 'discard' })
    expect(draft()?.dialog).toBeNull()
  })

  it('keeps an answer that arrives while the editor is closed', async () => {
    const { session, pending, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    session.close()
    pending[0]?.resolve({ kind: 'valid' })
    await settle()
    expect(draft()?.check).toEqual({ kind: 'answered', validation: { kind: 'valid' } })
  })

  it('asks again on reopen when the answer was lost to a disposal', async () => {
    const { session, pending, send, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    session.dispose()
    pending[0]?.resolve({ kind: 'valid' })
    await settle()
    session.start()
    send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
    expect(pending).toHaveLength(2)
    expect(draft()?.check).toEqual({ kind: 'checking' })
    pending[1]?.resolve({ kind: 'invalid', message: 'bad' })
    await settle()
    expect(draft()?.check).toEqual({
      kind: 'answered',
      validation: { kind: 'invalid', message: 'bad' },
    })
  })

  it('checks a retained draft again against a newly published definition', async () => {
    const { session, pending, send, draft } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    send(workflowEditorLoadFor(EDITOR_RELEASE_ID))
    expect(pending).toHaveLength(1)
    const ready = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    send({ kind: 'ready', definition: { ...ready.definition, title: 'Release v2' } })
    expect(pending).toHaveLength(2)
    expect(draft()?.check).toEqual({ kind: 'checking' })
    pending[0]?.resolve({ kind: 'valid' })
    await settle()
    expect(draft()?.check).toEqual({ kind: 'checking' })
    pending[1]?.resolve({ kind: 'invalid', message: 'new' })
    await settle()
    expect(draft()?.check).toEqual({
      kind: 'answered',
      validation: { kind: 'invalid', message: 'new' },
    })
  })

  it('publishes a changed definition together with its invalidated check', async () => {
    const { session, pending, send } = openRelease()
    session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    pending[0]?.resolve({ kind: 'valid' })
    await settle()
    const seen: Array<{ title: string | null; check: string | null }> = []
    session.subscribe((state) => {
      const load = state.load
      seen.push({
        title: load.kind === 'ready' ? load.definition.title : null,
        check: state.drafts[EDITOR_RELEASE_ID]?.check.kind ?? null,
      })
    })
    seen.length = 0
    const ready = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    send({ kind: 'ready', definition: { ...ready.definition, title: 'Release v2' } })
    expect(seen).toEqual([{ title: 'Release v2', check: 'checking' }])
  })

  it('keeps each workflow check apart when answers arrive in reverse order and both reopen', async () => {
    const pending: Pending[] = []
    const sends = new Map<WorkflowId, (load: WorkflowEditorLoad) => void>()
    const engine = {
      observeWorkflowEditor(id: WorkflowId, onUpdate: (load: WorkflowEditorLoad) => void) {
        sends.set(id, onUpdate)
        return { id: asObservationId(`editor-${id}`), cancel() {} }
      },
      validateWorkflowDraft(request: ValidateWorkflowDraftRequest) {
        return new Promise<WorkflowValidation>((resolve, reject) => {
          pending.push({ request, resolve, reject })
        })
      },
    } as unknown as EnginePort
    const session = sessionFor(engine)
    const other = asWorkflowId('editor-other')
    const base = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    if (base.kind !== 'ready') throw new Error('release fixture')
    const loads = new Map<WorkflowId, WorkflowEditorLoad>([
      [EDITOR_RELEASE_ID, base],
      [other, { kind: 'ready', definition: { ...base.definition, workflowId: other } }],
    ])
    for (const id of [EDITOR_RELEASE_ID, other]) {
      session.open(id)
      sends.get(id)?.(loads.get(id)!)
      session.edit({ kind: 'field', nodeId: ORCHESTRATOR, fieldId: TURNS, value: '40' })
    }
    session.close()
    pending[1]?.resolve({ kind: 'invalid', message: 'b' })
    pending[0]?.resolve({ kind: 'valid' })
    await settle()
    const check = (id: WorkflowId) => session.getState().drafts[id]?.check
    expect(check(EDITOR_RELEASE_ID)).toEqual({ kind: 'answered', validation: { kind: 'valid' } })
    expect(check(other)).toEqual({ kind: 'answered', validation: { kind: 'invalid', message: 'b' } })
    for (const id of [EDITOR_RELEASE_ID, other]) {
      session.open(id)
      sends.get(id)?.(loads.get(id)!)
    }
    expect(pending).toHaveLength(2)
    expect(check(EDITOR_RELEASE_ID)).toEqual({ kind: 'answered', validation: { kind: 'valid' } })
    expect(check(other)).toEqual({ kind: 'answered', validation: { kind: 'invalid', message: 'b' } })
  })

  it('retries a failed load', () => {
    const { session, send } = openRelease()
    send({ kind: 'failed', title: 'Release checklist', message: 'unreadable' })
    expect(session.getState().load.kind).toBe('failed')
    session.edit({ kind: 'retry' })
    expect(session.getState().load.kind).toBe('loading')
  })
})

describe('WorkflowEditorSession More actions and Edit with agent', () => {
  it('opens More actions, closes it with a dialog and keeps a seeded delete failure', () => {
    const { session, draft } = openRelease()
    session.edit({ kind: 'more-menu', open: true })
    expect(draft()?.moreMenuOpen).toBe(true)
    session.edit({ kind: 'dialog', dialog: 'delete' })
    expect(draft()?.dialog).toBe('delete')
    expect(draft()?.moreMenuOpen).toBe(false)
    session.edit({ kind: 'dialog', dialog: null })
    session.edit({ kind: 'delete-failed', message: 'busy' })
    expect(draft()?.deleteFailure).toBe('busy')
  })

  it('offers no delete for a never-saved workflow', () => {
    const { session, send, draft } = openRelease()
    const ready = workflowEditorLoadFor(EDITOR_RELEASE_ID)
    if (ready.kind !== 'ready') throw new Error('release fixture')
    send({ kind: 'ready', definition: { ...ready.definition, title: '', neverSaved: true } })
    session.edit({ kind: 'dialog', dialog: 'delete' })
    session.edit({ kind: 'delete-failed', message: 'busy' })
    expect(draft()).toBeUndefined()
  })

  it('keeps the request text, shows a seeded builder run and returns to the canvas', () => {
    const { session, pending, draft } = openRelease()
    session.edit({ kind: 'dialog', dialog: 'agent-request' })
    session.edit({ kind: 'agent-request', value: 'Add a review' })
    expect(draft()?.agentRequest).toBe('Add a review')
    session.edit({ kind: 'builder-shown', session: workflowBuilderSession('working') })
    expect(draft()?.builder?.phase).toBe('working')
    expect(draft()?.dialog).toBeNull()
    session.edit({ kind: 'builder-return' })
    expect(draft()?.builder).toBeNull()
    expect(pending).toHaveLength(0)
  })
})
