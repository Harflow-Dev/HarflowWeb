import type { WorkflowEditorDefinition } from './workflowEditor'
import type { WorkflowNodeId } from './ids'

/**
 * Edit with agent: one workflow builder run over the open workflow. Harflow
 * web has no engine builder operation, so sessions are seeded mock facts.
 */
export type WorkflowBuilderPhase = 'starting' | 'working' | 'proposal' | 'failed' | 'cancelled'

/** One transcript entry. Agent text may hold inline code spans. */
export type WorkflowBuilderEntry =
  | { readonly kind: 'request'; readonly text: string }
  | {
      readonly kind: 'agent'
      readonly parts: readonly (string | { readonly code: string })[]
    }
  | { readonly kind: 'tool'; readonly summary: string; readonly elapsed: string }
  | {
      readonly kind: 'status'
      readonly tone: 'running' | 'done' | 'failed' | 'cancelled'
      readonly text: string
    }
  | { readonly kind: 'reason'; readonly text: string }

/** Changes the builder suggests, shown on the canvas before they are applied. */
export type WorkflowBuilderProposal = {
  /** The workflow as it would be after the proposal, removed connections included. */
  readonly definition: WorkflowEditorDefinition
  readonly addedNodeIds: readonly WorkflowNodeId[]
  readonly addedEdgeIds: readonly string[]
  readonly removedEdgeIds: readonly string[]
  /** Captions under the first added node, such as its condition. */
  readonly notes: readonly string[]
}

export type WorkflowBuilderSession = {
  readonly phase: WorkflowBuilderPhase
  /** Builder harness and model, e.g. "Claude Code · Opus 5.5". */
  readonly builderLabel: string
  readonly entries: readonly WorkflowBuilderEntry[]
  readonly proposal: WorkflowBuilderProposal | null
  /** The canvas was edited after the request, so the proposal no longer matches it. */
  readonly canvasChanged: boolean
}
