import { EMPTY_WORKFLOW_GENERATE, type WorkflowGenerateState } from './workflowGenerate'
import type { WorkflowId, WorkflowRunContextLoad, WorkflowRunDraft, WorkflowsLoad } from '../model'

export type WorkflowsScreenState = {
  readonly load: WorkflowsLoad
  readonly runWorkflowId: WorkflowId | null
  readonly drafts: Readonly<Record<string, WorkflowRunDraft>>
  readonly runContext: WorkflowRunContextLoad
  /** New workflow menu and Generate page (presentation only). */
  readonly generate: WorkflowGenerateState
}

export function initialWorkflowsState(): WorkflowsScreenState {
  return {
    load: { kind: 'loading' },
    runWorkflowId: null,
    drafts: {},
    runContext: { kind: 'loading' },
    generate: EMPTY_WORKFLOW_GENERATE,
  }
}
