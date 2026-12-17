import type { RepositoryId, WorkflowId, WorkflowNodeId, WorkflowOverrideId } from '../model'
import type { AppSessionSurfaces } from './appSessionCollaborators'
import type { WorkflowEditorCommand } from './workflowEditorDraft'
import type { WorkflowGenerateCommand } from './workflowGenerate'
import type { WorkflowRunPaneChange } from './workflowExecutionState'
import type { WorkflowRunGoalForm } from './workflowRunGoal'
import type { WorkflowRunViewMode } from './workflowRunParallel'

/**
 * Public workflow list, editor and run methods delegated to the surfaces
 * collaborator. Split from AppSessionCollaborators to keep both under the file
 * size target.
 */
export abstract class AppSessionWorkflowCollaborators {
  protected abstract readonly surfaces: AppSessionSurfaces

  openWorkflowRun(id: WorkflowId): void {
    this.surfaces.openWorkflowRun(id)
  }
  generateWorkflow(command: WorkflowGenerateCommand): void {
    this.surfaces.generateWorkflow(command)
  }
  closeWorkflowRun(): void {
    this.surfaces.closeWorkflowRun()
  }
  setWorkflowRunTask(task: string): void {
    this.surfaces.setWorkflowRunTask(task)
  }
  setWorkflowRunGoal(goal: string): void {
    this.surfaces.setWorkflowRunGoal(goal)
  }
  setWorkflowRunGoalOpen(open: boolean): void {
    this.surfaces.setWorkflowRunGoalOpen(open)
  }
  selectWorkflowRunRepository(id: RepositoryId): void {
    this.surfaces.selectWorkflowRunRepository(id)
  }
  selectWorkflowRunOverride(id: WorkflowOverrideId): void {
    this.surfaces.selectWorkflowRunOverride(id)
  }
  openWorkflowEditor(id: WorkflowId): void {
    this.surfaces.openWorkflowEditor(id)
  }
  closeWorkflowEditor(): void {
    this.surfaces.closeWorkflowEditor()
  }
  selectWorkflowNode(id: WorkflowNodeId): void {
    this.surfaces.selectWorkflowNode(id)
  }
  editWorkflow(command: WorkflowEditorCommand): void {
    this.surfaces.editWorkflow(command)
  }
  selectWorkflowRunNode(id: WorkflowNodeId | null): void {
    this.surfaces.selectWorkflowRunNode(id)
  }
  selectWorkflowRunOrchestrator(selected: boolean): void {
    this.surfaces.selectWorkflowRunOrchestrator(selected)
  }
  setWorkflowRunViewMode(mode: WorkflowRunViewMode): void {
    this.surfaces.setWorkflowRunViewMode(mode)
  }
  setWorkflowRunPane(change: WorkflowRunPaneChange): void {
    this.surfaces.setWorkflowRunPane(change)
  }
  setWorkflowExecutionGoalForm(form: WorkflowRunGoalForm | null): void {
    this.surfaces.setWorkflowExecutionGoalForm(form)
  }
}
