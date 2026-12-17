/**
 * Generate fixtures (HarflowDesign e2bfeba, states-workflow-gaps.js groups
 * "New workflow" and "Generate", approved 2026-11-15). The name, the request,
 * the builder and fallback agents, the refusal and the failure reason are
 * fixture text: Harflow web has no engine workflow builder operation.
 */
import {
  asWorkflowId,
  type WorkflowBuilderAgent,
  type WorkflowBuilderEntry,
  type WorkflowEditorDefinition,
  type WorkflowGenerateRun,
} from '../../model'
import { WORKFLOW_BUILDER_FAILURE, WORKFLOW_BUILDER_LABEL } from './workflowBuilderFixtures'
import { releaseDefinition } from './workflowEditorRelease'

export const WORKFLOW_GENERATE_NAME = 'dependency-audit'
export const WORKFLOW_GENERATE_REQUEST =
  'Create a workflow that checks dependencies every night and opens a pull request for outdated packages.'
export const WORKFLOW_GENERATE_REFUSAL = 'The workflow agent is already starting or running.'
export const WORKFLOW_GENERATE_BUILDER: WorkflowBuilderAgent = { harness: 'Claude Code', model: 'Opus 5.5' }
export const WORKFLOW_GENERATE_FALLBACKS: readonly WorkflowBuilderAgent[] = [
  { harness: 'Codex', model: 'gpt-6-astra' },
]

export type WorkflowGeneratePhase = 'starting' | 'working' | 'saved' | 'failed'

const ENTRIES: Record<WorkflowGeneratePhase, readonly WorkflowBuilderEntry[]> = {
  starting: [
    { kind: 'request', text: WORKFLOW_GENERATE_REQUEST },
    { kind: 'status', tone: 'running', text: 'Starting workflow builder…' },
  ],
  working: [
    { kind: 'request', text: WORKFLOW_GENERATE_REQUEST },
    { kind: 'agent', parts: ['I’m laying out the nightly checks and the pull request step.'] },
    { kind: 'tool', summary: 'Drafted the workflow nodes', elapsed: '0:06' },
    { kind: 'status', tone: 'running', text: 'Working' },
  ],
  saved: [
    { kind: 'request', text: WORKFLOW_GENERATE_REQUEST },
    { kind: 'tool', summary: 'Saved the workflow draft', elapsed: '0:11' },
    { kind: 'status', tone: 'done', text: 'Draft saved · 6 nodes' },
  ],
  failed: [
    { kind: 'request', text: WORKFLOW_GENERATE_REQUEST },
    { kind: 'status', tone: 'failed', text: 'Failed' },
    { kind: 'reason', text: WORKFLOW_BUILDER_FAILURE },
  ],
}

/** A builder run generating dependency-audit, in one phase. */
export function workflowGenerateRun(phase: WorkflowGeneratePhase): WorkflowGenerateRun {
  return {
    name: WORKFLOW_GENERATE_NAME,
    session: {
      phase,
      builderLabel: WORKFLOW_BUILDER_LABEL,
      entries: ENTRIES[phase],
      proposal: null,
      canvasChanged: false,
    },
    draft: phase === 'saved' ? generatedDraft() : null,
  }
}

/**
 * The saved draft. Like the drawing, it stands in with the Release checklist
 * graph, without its on-demand nodes.
 */
function generatedDraft(): WorkflowEditorDefinition {
  const release = releaseDefinition()
  return {
    ...release,
    workflowId: asWorkflowId('wf-dependency-audit'),
    title: WORKFLOW_GENERATE_NAME,
    revisionLabel: 'New workflow',
    defaultSelectedId: null,
    nodes: release.nodes.filter((entry) => entry.placement === 'path' || entry.locked),
  }
}
