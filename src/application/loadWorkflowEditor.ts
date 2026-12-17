import type {
  ObservationHandle,
  ValidateWorkflowDraftRequest,
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowValidation,
} from '../model'
import { WORKFLOW_VALIDATOR_NO_ANSWER } from '../model'
import type { EnginePort } from './enginePort'

export type LoadWorkflowEditorUseCase = {
  observe(
    workflowId: WorkflowId,
    onUpdate: (load: WorkflowEditorLoad) => void,
  ): ObservationHandle
  /** A thrown validation is reported as unavailable, never as valid. */
  validate(request: ValidateWorkflowDraftRequest): Promise<WorkflowValidation>
}

/** Editor for one definition id: observe it, and validate its unsaved draft. */
export function createLoadWorkflowEditorUseCase(
  engine: EnginePort,
): LoadWorkflowEditorUseCase {
  return {
    observe(workflowId, onUpdate) {
      return engine.observeWorkflowEditor(workflowId, onUpdate)
    },
    async validate(request) {
      try {
        return await engine.validateWorkflowDraft(request)
      } catch {
        return { kind: 'unavailable', message: WORKFLOW_VALIDATOR_NO_ANSWER }
      }
    },
  }
}
