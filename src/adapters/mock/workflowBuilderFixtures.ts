/**
 * Edit with agent fixtures (HarflowDesign e2bfeba, screens-workflow-editor.js
 * "edit-with-agent" and states-workflow-gaps.js group "Edit with agent").
 * Transcript text and the failure reason are fixture text: Harflow web has no
 * engine workflow builder operation.
 */
import {
  asWorkflowNodeId,
  type WorkflowBuilderEntry,
  type WorkflowBuilderPhase,
  type WorkflowBuilderProposal,
  type WorkflowBuilderSession,
  type WorkflowEditorDefinition,
} from '../../model'
import { brief, editorEdge, node, nodeFrame } from './workflowEditorBuilders'
import { releaseDefinition } from './workflowEditorRelease'

export const WORKFLOW_BUILDER_REQUEST = 'Add a security review that runs only when dependencies change'
export const WORKFLOW_BUILDER_LABEL = 'Claude Code · Opus 5.5'
export const WORKFLOW_BUILDER_FAILURE = 'The builder stopped: the harness reported a usage limit.'

const SECURITY_REVIEW_ID = asWorkflowNodeId('release-security-review')
const END_ID = 'release-end'

const PROPOSAL_ENTRIES: readonly WorkflowBuilderEntry[] = [
  { kind: 'request', text: WORKFLOW_BUILDER_REQUEST },
  {
    kind: 'agent',
    parts: [
      'I added a Security review node after Review and connected it to End. Its connection from Review uses the condition ',
      { code: 'dependency files changed' },
      ', so the orchestrator skips it for releases without dependency updates. I removed the direct Review to End connection.',
    ],
  },
  {
    kind: 'tool',
    summary: 'Updated the workflow draft: 1 node and 2 connections added, 1 removed',
    elapsed: '0:09',
  },
  { kind: 'status', tone: 'done', text: 'Proposal ready · 1 node added · 1 connection removed' },
]

type EditPhase = Exclude<WorkflowBuilderPhase, 'proposal' | 'saved'>

const PHASE_ENTRIES: Record<EditPhase, readonly WorkflowBuilderEntry[]> = {
  starting: [
    { kind: 'request', text: WORKFLOW_BUILDER_REQUEST },
    { kind: 'status', tone: 'running', text: 'Starting workflow builder…' },
  ],
  working: [
    { kind: 'request', text: WORKFLOW_BUILDER_REQUEST },
    { kind: 'agent', parts: ['I’m reading the current workflow and the release checklist nodes.'] },
    { kind: 'tool', summary: 'Read the workflow draft', elapsed: '0:03' },
    { kind: 'status', tone: 'running', text: 'Working' },
  ],
  failed: [
    { kind: 'request', text: WORKFLOW_BUILDER_REQUEST },
    { kind: 'status', tone: 'failed', text: 'Failed' },
    { kind: 'reason', text: WORKFLOW_BUILDER_FAILURE },
  ],
  cancelled: [
    { kind: 'request', text: WORKFLOW_BUILDER_REQUEST },
    { kind: 'status', tone: 'cancelled', text: 'Cancelled' },
  ],
}

/** Builder run in one phase over Release checklist. */
export function workflowBuilderSession(
  phase: Exclude<WorkflowBuilderPhase, 'saved'>,
  canvasChanged = false,
): WorkflowBuilderSession {
  return {
    phase,
    builderLabel: WORKFLOW_BUILDER_LABEL,
    entries: phase === 'proposal' ? PROPOSAL_ENTRIES : PHASE_ENTRIES[phase],
    proposal: phase === 'proposal' ? releaseProposal() : null,
    canvasChanged,
  }
}

/** Security review added after Review; the direct Review to End connection removed. */
export function releaseProposal(): WorkflowBuilderProposal {
  return {
    definition: proposedRelease(releaseDefinition()),
    addedNodeIds: [SECURITY_REVIEW_ID],
    addedEdgeIds: ['p1', 'p2'],
    removedEdgeIds: ['e8'],
    notes: ['On dependency change', 'Removed: Review to End'],
  }
}

function proposedRelease(definition: WorkflowEditorDefinition): WorkflowEditorDefinition {
  const securityReview = node({
    id: SECURITY_REVIEW_ID,
    placement: 'path',
    visual: 'agent',
    title: 'Security review',
    kindLabel: 'Review',
    meta: 'Claude Code',
    frame: nodeFrame(1066, 229, 128, 82),
    icon: null,
    sections: brief('Security review', 'Review', 'Claude Code'),
  })
  const nodes = definition.nodes.map((entry) =>
    entry.id === END_ID && entry.frame ? { ...entry, frame: { ...entry.frame, x: 1250 } } : entry,
  )
  return {
    ...definition,
    boardWidth: 1324,
    defaultSelectedId: null,
    nodes: [...nodes, securityReview],
    edges: [
      ...definition.edges,
      editorEdge('p1', 'release-review', SECURITY_REVIEW_ID),
      editorEdge('p2', SECURITY_REVIEW_ID, END_ID),
    ],
  }
}
