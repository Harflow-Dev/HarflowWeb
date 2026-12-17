import type { WorkflowEditorLoad, WorkflowId, WorkflowNodeId } from '../model'
import type { WorkflowEditorDraftState } from './workflowEditorDraft'

export type WorkflowEditorScreenState = {
  readonly workflowId: WorkflowId | null
  readonly load: WorkflowEditorLoad
  /** Per definition. A missing node id stays here and is not replaced. */
  readonly selections: Readonly<Record<string, WorkflowNodeId | null>>
  /** Unsaved drafts per definition. Kept across close and reopen in this session. */
  readonly drafts: Readonly<Record<string, WorkflowEditorDraftState>>
}

export function initialWorkflowEditorState(): WorkflowEditorScreenState {
  return {
    workflowId: null,
    load: { kind: 'loading' },
    selections: {},
    drafts: {},
  }
}
