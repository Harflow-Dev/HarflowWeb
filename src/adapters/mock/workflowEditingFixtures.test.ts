import { describe, expect, it } from 'vitest'
import { WORKFLOW_VALIDATOR_NO_ANSWER, workflowDraftKey, asWorkflowNodeId } from '../../model'
import { WORKFLOW_EDITING_SCENARIOS } from './scenarioCatalogWorkflowEditing'
import { WORKFLOW_EDITING_SCENARIO_IDS, workflowEditingState } from './scenarioIdsWorkflowEditing'
import {
  MISSING_CHILD_NODE_IDS,
  WORKFLOW_INVALID_MESSAGE,
  WORKFLOW_LOAD_FAILED_MESSAGE,
  WORKFLOW_UNREADABLE_DETAIL,
  mockValidateWorkflowDraft,
  workflowEditorLoadForScenario,
} from './workflowEditingFixtures'
import { EDITOR_NIGHTLY_ID, EDITOR_RELEASE_ID, workflowEditorLoadFor } from './workflowEditorFixtures'
import { releaseProposal, workflowBuilderSession } from './workflowBuilderFixtures'
import { workflowScene } from '../../presentation'

const EDITS = { [workflowDraftKey(asWorkflowNodeId('release-orchestrator'), 'release-orchestrator-turns')]: '40' }
const request = { workflowId: EDITOR_RELEASE_ID, draft: { name: null, edits: EDITS } }

async function answer(scenarioId: string, name: string | null = null): Promise<unknown> {
  const pending = Symbol('pending')
  const result = mockValidateWorkflowDraft(scenarioId, { ...request, draft: { name, edits: EDITS } })
  return Promise.race([result, new Promise((resolve) => setTimeout(() => resolve(pending), 0))]).then(
    (value) => (value === pending ? 'pending' : value),
  )
}

describe('workflow editing fixtures', () => {
  it('has one catalog entry for every scenario id', () => {
    expect(WORKFLOW_EDITING_SCENARIOS.map((scenario) => scenario.id)).toEqual([...WORKFLOW_EDITING_SCENARIO_IDS])
    expect(workflowEditingState('workflow-editor-name-entry-long-minimum')).toBe('name-entry-long')
    expect(workflowEditingState('workflow-editor-node-selected')).toBeNull()
  })

  it('varies only the Release load', () => {
    expect(workflowEditorLoadForScenario(EDITOR_NIGHTLY_ID, 'workflow-editor-load-failed')).toEqual(
      workflowEditorLoadFor(EDITOR_NIGHTLY_ID),
    )
    expect(workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-load-failed')).toEqual({
      kind: 'failed',
      title: 'Release checklist',
      message: WORKFLOW_LOAD_FAILED_MESSAGE,
    })
    expect(workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-conflict')).toMatchObject({
      savedVersion: { kind: 'changed' },
    })
    expect(workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-conflict-unreadable')).toMatchObject({
      savedVersion: { kind: 'unreadable', detail: WORKFLOW_UNREADABLE_DETAIL },
    })
    const fresh = workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-name-entry-empty')
    expect(fresh).toMatchObject({ kind: 'ready', definition: { title: '', neverSaved: true } })
  })

  it('marks the two Run workflow nodes as unavailable', () => {
    const load = workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-missing-child')
    if (load.kind !== 'ready') throw new Error('missing child fixture')
    const flagged = load.definition.nodes.filter((node) => node.warning === 'Unavailable workflow')
    expect(flagged.map((node) => node.id)).toEqual([...MISSING_CHILD_NODE_IDS])
    expect(flagged.every((node) => node.kindLabel === 'Run workflow')).toBe(true)
    expect(load.definition.defaultSelectedId).toBe(MISSING_CHILD_NODE_IDS[0])
  })

  it('answers the validator per scenario', async () => {
    expect(await answer('workflow-editor-invalid')).toEqual({ kind: 'invalid', message: WORKFLOW_INVALID_MESSAGE })
    expect(await answer('workflow-editor-validate-unavailable')).toEqual({
      kind: 'unavailable',
      message: WORKFLOW_VALIDATOR_NO_ANSWER,
    })
    expect(await answer('workflow-editor-missing-child')).toMatchObject({
      kind: 'missing-children',
      count: 2,
      mayBeMore: true,
    })
    expect(await answer('workflow-editor-save-failed')).toEqual({ kind: 'valid' })
    expect(await answer('workflow-editor-node-selected')).toEqual({ kind: 'valid' })
    expect(await answer('workflow-editor-checking')).toBe('pending')
    expect(await answer('workflow-editor-node-selected', 'New name')).toBe('pending')
  })
})

describe('workflow builder fixtures', () => {
  it('proposes Security review after Review with every connection routed', () => {
    const proposal = releaseProposal()
    const added = proposal.definition.nodes.find((entry) => entry.id === proposal.addedNodeIds[0])
    expect(added?.title).toBe('Security review')
    const scene = workflowScene(proposal.definition)
    for (const id of [...proposal.addedEdgeIds, ...proposal.removedEdgeIds]) {
      expect(scene.routes.find((route) => route.id === id)).toHaveProperty('d')
    }
  })

  it('has a proposal only in the proposal phase', () => {
    expect(workflowBuilderSession('proposal').proposal).not.toBeNull()
    expect(workflowBuilderSession('failed').proposal).toBeNull()
    expect(workflowBuilderSession('proposal', true).canvasChanged).toBe(true)
  })

  it('loads a never-saved workflow for More actions of an unsaved workflow', () => {
    const load = workflowEditorLoadForScenario(EDITOR_RELEASE_ID, 'workflow-editor-more-actions-unsaved')
    expect(load.kind === 'ready' && load.definition.neverSaved).toBe(true)
  })
})
