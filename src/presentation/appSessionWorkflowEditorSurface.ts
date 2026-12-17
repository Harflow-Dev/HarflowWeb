import type { WorkflowId, WorkflowNodeId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { WorkflowEditorCommand } from './workflowEditorDraft'
import { closePendingLaunches } from './appNavigation'

type Emit = () => void
type SetRoute = (route: 'workflows') => void

/** Workflow editor surface API. */
export function appSessionWorkflowEditorSurface(
  children: AppChildSessions,
  setRoute: SetRoute,
  emit: Emit,
) {
  return {
    openWorkflowEditor(id: WorkflowId): void {
      closePendingLaunches(children.pendingLaunches)
      setRoute('workflows')
      children.workflowEditor.open(id)
      emit()
    },
    closeWorkflowEditor(): void {
      children.workflowEditor.close()
    },
    selectWorkflowNode(id: WorkflowNodeId): void {
      children.workflowEditor.select(id)
    },
    editWorkflow(command: WorkflowEditorCommand): void {
      children.workflowEditor.edit(command)
    },
  }
}
