import type { WorkflowEditorDefinition } from './workflowEditor'
import type { WorkflowNodeId } from './ids'

/**
 * One workflow builder run: Edit with agent over the open workflow, or
 * Generate for a new one. Harflow web has no engine builder operation, so
 * sessions are seeded mock facts. `saved` is a generated draft the builder
 * stored; `proposal` is Edit with agent's suggested change.
 */
export type WorkflowBuilderPhase = 'starting' | 'working' | 'proposal' | 'saved' | 'failed' | 'cancelled'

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

/** A harness and model for the workflow builder or one of its fallbacks. */
export type WorkflowBuilderAgent = { readonly harness: string; readonly model: string }

/** Generate: a builder run for a workflow that does not exist yet. */
export type WorkflowGenerateRun = {
  /** The name entered for the new workflow. */
  readonly name: string
  readonly session: WorkflowBuilderSession
  /** The draft the builder saved; null until then. */
  readonly draft: WorkflowEditorDefinition | null
}
