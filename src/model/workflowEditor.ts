import type { WorkflowSavedVersion } from './workflowDraft'
import type { WorkflowId, WorkflowNodeId } from './ids'

/** Editor field as loaded. Edits live in a separate draft; see workflowDraft. */
export type WorkflowEditorField =
  | {
      readonly kind: 'text'
      readonly id: string
      readonly label: string
      readonly value: string
      readonly hideLabel?: boolean
      /** Horizontal row. Omitted fields keep their existing stack or instructions layout. */
      readonly layout?: 'row'
    }
  | { readonly kind: 'choice'; readonly id: string; readonly label: string; readonly value: string }
  | {
      readonly kind: 'fallbacks'
      readonly id: string
      readonly entries: readonly string[]
      readonly hint: string
    }
  | {
      readonly kind: 'switch'
      readonly id: string
      readonly label: string
      readonly hint: string | null
      readonly checked: boolean
    }
  | { readonly kind: 'stepper'; readonly id: string; readonly label: string; readonly value: string }
  | { readonly kind: 'note'; readonly id: string; readonly text: string }
  | {
      /** Run workflow node's child workflow. `unavailableKey` names a missing workflow. */
      readonly kind: 'child-workflow'
      readonly id: string
      readonly label: string
      readonly value: string
      readonly unavailableKey: string | null
      /** Workflow the replace-all confirmation offers, when the engine names one. */
      readonly replacement: string | null
    }

export type WorkflowEditorSection = {
  readonly id: string
  readonly label: string
  readonly fields: readonly WorkflowEditorField[]
}

export type WorkflowNodeVisual =
  | 'terminal'
  | 'agent'
  | 'boundary'
  | 'orchestrator'
  | 'ondemand'

export type WorkflowNodeIcon = 'play' | 'flag' | 'parallel' | 'lock' | 'zap'

export type WorkflowNodeFrame = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type WorkflowEditorNode = {
  readonly id: WorkflowNodeId
  readonly placement: 'path' | 'standalone'
  readonly visual: WorkflowNodeVisual
  readonly title: string
  readonly kindLabel: string
  readonly meta: string | null
  readonly locked: boolean
  readonly frame: WorkflowNodeFrame | null
  readonly icon: WorkflowNodeIcon | null
  readonly preface: string | null
  readonly closing: string | null
  readonly sections: readonly WorkflowEditorSection[]
  /** Warning meta (e.g. "Unavailable workflow"). Omitted means no warning. */
  readonly warning?: string
}

export type WorkflowEditorEdge = {
  readonly id: string
  readonly from: WorkflowNodeId
  readonly to: WorkflowNodeId
  /** Backward route. Dashed, and never attached to the orchestrator. */
  readonly loop: boolean
}

export type WorkflowEditorDefinition = {
  readonly workflowId: WorkflowId
  readonly title: string
  readonly revisionLabel: string
  readonly boardWidth: number
  readonly boardHeight: number
  readonly defaultSelectedId: WorkflowNodeId | null
  readonly nodes: readonly WorkflowEditorNode[]
  readonly edges: readonly WorkflowEditorEdge[]
  /** A new workflow with no saved revision: its name is entered before first save. */
  readonly neverSaved?: boolean
}

export type WorkflowEditorLoad =
  | {
      readonly kind: 'loading'
      /**
       * The workflow's name while the definition loads, when it is already
       * known (Design `workflow-editor/loading-known-title`, owner 2026-12-17).
       * Omitted or null: not read yet, so the title shimmers.
       */
      readonly title?: string | null
    }
  | { readonly kind: 'unavailable'; readonly message: string }
  | {
      readonly kind: 'ready'
      readonly definition: WorkflowEditorDefinition
      /** Omitted means current. */
      readonly savedVersion?: WorkflowSavedVersion
    }
  | { readonly kind: 'failed'; readonly title: string; readonly message: string }

export const WORKFLOW_EDITOR_UNAVAILABLE = 'This workflow is unavailable.'
export const WORKFLOW_NODE_UNAVAILABLE = 'This node is unavailable.'

export function workflowEditorNodes(
  definition: WorkflowEditorDefinition,
): readonly WorkflowEditorNode[] {
  return definition.nodes
}

export function findWorkflowEditorNode(
  definition: WorkflowEditorDefinition,
  id: WorkflowNodeId,
): WorkflowEditorNode | null {
  return definition.nodes.find((node) => node.id === id) ?? null
}

/** True only for a node that belongs to this definition. */
export function workflowEditorHasNode(
  definition: WorkflowEditorDefinition,
  id: WorkflowNodeId,
): boolean {
  return findWorkflowEditorNode(definition, id) !== null
}
