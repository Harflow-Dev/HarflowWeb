/**
 * Workflow editing fixtures (HarflowDesign e2bfeba,
 * v2/scripts/states-workflow-gaps.js "Validation and saving" and
 * v2/scripts/states-workflow-naming.js). Engine answers are mock facts:
 * Harflow web has no engine validate, save, delete or generate operation.
 */
import {
  WORKFLOW_VALIDATOR_NO_ANSWER,
  asWorkflowNodeId,
  type ValidateWorkflowDraftRequest,
  type WorkflowEditorDefinition,
  type WorkflowEditorLoad,
  type WorkflowEditorNode,
  type WorkflowId,
  type WorkflowValidation,
} from '../../model'
import { node, nodeFrame, text } from './workflowEditorBuilders'
import { EDITOR_RELEASE_ID } from './workflowEditorIds'
import { workflowEditorLoadFor } from './workflowEditorFixtures'
import { workflowEditingState } from './scenarioIdsWorkflowEditing'

export const WORKFLOW_INVALID_MESSAGE = 'Node ‘Review’ has no outgoing connection.'
export const WORKFLOW_LOAD_FAILED_MESSAGE = 'The workflow file could not be read.'
export const WORKFLOW_UNREADABLE_DETAIL = 'Workflow ‘release-checklist’ was not found.'
export const MISSING_CHILD_NODE_IDS = ['release-implement', 'release-tests'] as const

/** Editor load for a workflow, varied by the workflow editing scenario. */
export function workflowEditorLoadForScenario(
  id: WorkflowId,
  scenarioId: string,
): WorkflowEditorLoad {
  const load = workflowEditorLoadFor(id)
  const state = workflowEditingState(scenarioId)
  if (state === null || id !== EDITOR_RELEASE_ID || load.kind !== 'ready') return load
  if (state === 'load-failed') {
    return { kind: 'failed', title: load.definition.title, message: WORKFLOW_LOAD_FAILED_MESSAGE }
  }
  if (state === 'conflict') return { ...load, savedVersion: { kind: 'changed' } }
  if (state === 'conflict-unreadable') {
    return { ...load, savedVersion: { kind: 'unreadable', detail: WORKFLOW_UNREADABLE_DETAIL } }
  }
  if (state.startsWith('missing-child')) {
    return { kind: 'ready', definition: withMissingChildren(load.definition) }
  }
  if (state.startsWith('name-') || state === 'more-actions-unsaved') {
    return { kind: 'ready', definition: { ...load.definition, title: '', neverSaved: true } }
  }
  return load
}

/**
 * Mock validator. States that show Checking never answer, and a never-saved
 * workflow is never reported valid (the design demonstrates no successful check).
 */
export function mockValidateWorkflowDraft(
  scenarioId: string,
  request: ValidateWorkflowDraftRequest,
): Promise<WorkflowValidation> {
  const state = workflowEditingState(scenarioId)
  if (state === 'checking' || state?.startsWith('name-') || request.draft.name !== null) {
    return new Promise(() => {})
  }
  if (state === 'invalid') return Promise.resolve({ kind: 'invalid', message: WORKFLOW_INVALID_MESSAGE })
  if (state === 'validate-unavailable') {
    return Promise.resolve({ kind: 'unavailable', message: WORKFLOW_VALIDATOR_NO_ANSWER })
  }
  if (state?.startsWith('missing-child')) return Promise.resolve(missingChildren())
  return Promise.resolve({ kind: 'valid' })
}

function missingChildren(): WorkflowValidation {
  return {
    kind: 'missing-children',
    count: 2,
    references: [
      { path: 'Release checklist → Security sweep', nodeId: asWorkflowNodeId(MISSING_CHILD_NODE_IDS[0]) },
      { path: 'Release checklist → Checks → Security sweep', nodeId: null },
    ],
    mayBeMore: true,
  }
}

function withMissingChildren(definition: WorkflowEditorDefinition): WorkflowEditorDefinition {
  return {
    ...definition,
    defaultSelectedId: asWorkflowNodeId(MISSING_CHILD_NODE_IDS[0]),
    nodes: definition.nodes.map((entry) =>
      (MISSING_CHILD_NODE_IDS as readonly string[]).includes(entry.id) ? missingChildNode(entry) : entry,
    ),
  }
}

function missingChildNode(original: WorkflowEditorNode): WorkflowEditorNode {
  const frame = original.frame ?? nodeFrame(0, 0, 172, 82)
  return {
    ...node({
      id: original.id,
      placement: 'path',
      visual: 'agent',
      title: 'Security sweep',
      kindLabel: 'Run workflow',
      meta: null,
      frame,
      icon: null,
      sections: [
        { id: 'node', label: 'NODE', fields: [text('name', 'Node name', 'Security sweep')] },
        {
          id: 'workflow',
          label: 'WORKFLOW',
          fields: [
            {
              kind: 'child-workflow',
              id: 'workflow',
              label: 'Workflow',
              value: 'Unavailable workflow',
              unavailableKey: 'security-sweep',
              replacement: 'Dependency audit',
            },
          ],
        },
      ],
    }),
    warning: 'Unavailable workflow',
  }
}
