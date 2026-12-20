import { describe, expect, it } from 'vitest'
import { EDITOR_RELEASE_ID, workflowEditorLoadFor } from '../adapters/mock/workflowEditorFixtures'
import {
  asWorkflowNodeId,
  workflowDraftKey,
  type WorkflowEditorDefinition,
} from '../model'
import {
  applyFieldEdit,
  displayDefinition,
  draftFieldValue,
  EMPTY_WORKFLOW_DRAFT,
  findWorkflowField,
  workflowDraftDirty,
  workflowDraftRequest,
  workflowFieldEditable,
  workflowNameMissing,
} from './workflowEditorDraft'
import {
  WORKFLOW_CONFLICT_CHANGED,
  WORKFLOW_CONFLICT_UNREADABLE,
  workflowEditorCounts,
  workflowEditorStatus,
  workflowNodeOrdinal,
} from './workflowEditorStatus'

function release(): WorkflowEditorDefinition {
  const load = workflowEditorLoadFor(EDITOR_RELEASE_ID)
  if (load.kind !== 'ready') throw new Error('release fixture')
  return load.definition
}

const ORCHESTRATOR = asWorkflowNodeId('release-orchestrator')
const REVIEW = asWorkflowNodeId('release-review')
const TURNS = 'release-orchestrator-turns'

function field(definition: WorkflowEditorDefinition, nodeId: typeof REVIEW, fieldId: string) {
  const found = findWorkflowField(definition, nodeId, fieldId)
  if (!found) throw new Error(`missing field ${fieldId}`)
  return found
}

describe('workflow editor draft', () => {
  it('edits text, switches and steppers but not choices or Start and End', () => {
    const definition = release()
    expect(workflowFieldEditable(...pair(field(definition, ORCHESTRATOR, TURNS)))).toBe(true)
    expect(workflowFieldEditable(...pair(field(definition, ORCHESTRATOR, 'release-orchestrator-approvals')))).toBe(true)
    expect(workflowFieldEditable(...pair(field(definition, ORCHESTRATOR, 'release-orchestrator-decisions')))).toBe(true)
    expect(workflowFieldEditable(...pair(field(definition, ORCHESTRATOR, 'release-orchestrator-harness')))).toBe(false)
    const terminal = definition.nodes.find((node) => node.visual === 'terminal' && node.sections.length > 0)
    const terminalField = terminal?.sections.flatMap((section) => section.fields)[0]
    if (terminal && terminalField) expect(workflowFieldEditable(terminal, terminalField)).toBe(false)
  })

  it('drops an edit that returns to the loaded value', () => {
    const definition = release()
    const turns = field(definition, ORCHESTRATOR, TURNS).field
    const edited = applyFieldEdit({}, ORCHESTRATOR, turns, '40')
    expect(edited).toEqual({ [workflowDraftKey(ORCHESTRATOR, TURNS)]: '40' })
    expect(draftFieldValue(edited, ORCHESTRATOR, turns)).toBe('40')
    expect(applyFieldEdit(edited, ORCHESTRATOR, turns, '')).toEqual({})
  })

  it('shows an edited node name on the canvas, but not a blank one', () => {
    const definition = release()
    const renamed = displayDefinition(definition, { [workflowDraftKey(REVIEW, 'name')]: 'Code review' })
    expect(renamed.nodes.find((node) => node.id === REVIEW)?.title).toBe('Code review')
    const blank = displayDefinition(definition, { [workflowDraftKey(REVIEW, 'name')]: '  ' })
    expect(blank.nodes.find((node) => node.id === REVIEW)?.title).toBe('Review')
    expect(displayDefinition(definition, {})).toBe(definition)
  })

  it('is dirty with edits or before first save, and sends a name only for a new workflow', () => {
    const definition = release()
    expect(workflowDraftDirty(definition, EMPTY_WORKFLOW_DRAFT)).toBe(false)
    const draft = { ...EMPTY_WORKFLOW_DRAFT, edits: { x: '1' }, name: 'ignored' }
    expect(workflowDraftDirty(definition, draft)).toBe(true)
    expect(workflowDraftRequest(definition, draft)).toEqual({ name: null, edits: { x: '1' } })
    const fresh = { ...definition, title: '', neverSaved: true }
    expect(workflowDraftDirty(fresh, EMPTY_WORKFLOW_DRAFT)).toBe(true)
    expect(workflowNameMissing(fresh, { ...EMPTY_WORKFLOW_DRAFT, name: '   ' })).toBe(true)
    expect(workflowDraftRequest(fresh, { ...EMPTY_WORKFLOW_DRAFT, name: 'Ship' }).name).toBe('Ship')
  })
})

describe('workflow editor status', () => {
  const definition = release()
  const dirty = { ...EMPTY_WORKFLOW_DRAFT, edits: { x: '1' } }

  it('moves from clean to checking to an answer', () => {
    expect(workflowEditorStatus(definition, EMPTY_WORKFLOW_DRAFT, undefined)).toEqual({ kind: 'clean' })
    expect(workflowEditorStatus(definition, { ...dirty, check: { kind: 'checking' } }, undefined)).toEqual({
      kind: 'checking',
    })
    const answered = (validation: Parameters<typeof withAnswer>[0]) =>
      workflowEditorStatus(definition, withAnswer(validation), undefined)
    expect(answered({ kind: 'valid' })).toEqual({ kind: 'ready' })
    expect(answered({ kind: 'invalid', message: 'bad' })).toEqual({
      kind: 'problem',
      message: 'bad',
      blocksSave: true,
    })
    expect(answered({ kind: 'unavailable', message: 'no answer' })).toEqual({
      kind: 'problem',
      message: 'no answer',
      blocksSave: false,
    })
    expect(answered({ kind: 'missing-children', count: 2, references: [], mayBeMore: true })).toEqual({
      kind: 'missing',
      count: 2,
      references: [],
      mayBeMore: true,
    })
  })

  it('puts a saved-version conflict ahead of everything else', () => {
    expect(workflowEditorStatus(definition, dirty, { kind: 'changed' })).toEqual({
      kind: 'conflict',
      message: WORKFLOW_CONFLICT_CHANGED,
      detail: null,
    })
    expect(workflowEditorStatus(definition, dirty, { kind: 'unreadable', detail: 'gone' })).toEqual({
      kind: 'conflict',
      message: WORKFLOW_CONFLICT_UNREADABLE,
      detail: 'gone',
    })
    expect(workflowEditorStatus(definition, dirty, { kind: 'current' })).toEqual({ kind: 'checking' })
  })

  it('asks for a name before first save', () => {
    const fresh = { ...definition, title: '', neverSaved: true }
    expect(workflowEditorStatus(fresh, EMPTY_WORKFLOW_DRAFT, undefined)).toEqual({ kind: 'name-required' })
  })

  it('counts path nodes other than Start and End, and numbers them from 1', () => {
    expect(workflowEditorCounts(definition)).toMatch(/^\d+ nodes · \d+ on demand$/)
    const first = definition.nodes.find((node) => node.placement === 'path' && node.visual !== 'terminal')
    expect(first && workflowNodeOrdinal(definition, first.id)).toBe(1)
    expect(workflowNodeOrdinal(definition, 'nope')).toBe(0)
  })

  function withAnswer(validation: import('../model').WorkflowValidation) {
    return { ...dirty, check: { kind: 'answered' as const, validation } }
  }
})

function pair(found: ReturnType<typeof findWorkflowField> & object) {
  return [found.node, found.field] as const
}
