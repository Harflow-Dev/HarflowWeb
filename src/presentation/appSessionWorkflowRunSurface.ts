import type {
  RepositoryId,
  WorkflowId,
  WorkflowNodeId,
  WorkflowOverrideId,
} from '../model'
import type { AppChildSessions } from './appChildSessions'
import { closePendingLaunches } from './appNavigation'
import type { WorkflowRunPaneChange } from './workflowExecutionState'
import type { WorkflowGenerateCommand } from './workflowGenerate'
import type { WorkflowRunGoalForm } from './workflowRunGoal'
import type { WorkflowRunViewMode } from './workflowRunParallel'

type Emit = () => void
type SetRoute = (route: 'workflows') => void

/** Workflow run surface API. */
export function appSessionWorkflowRunSurface(
  children: AppChildSessions,
  setRoute: SetRoute,
  emit: Emit,
) {
  return {
    openWorkflowRun(id: WorkflowId): void {
      closePendingLaunches(children.pendingLaunches)
      setRoute('workflows')
      children.workflows.openRun(id)
      emit()
    },
    generateWorkflow(command: WorkflowGenerateCommand): void {
      children.workflows.generate(command)
    },
    closeWorkflowRun(): void {
      children.workflows.closeRun()
    },
    setWorkflowRunTask(task: string): void {
      children.workflows.setTask(task)
    },
    setWorkflowRunGoal(goal: string): void {
      children.workflows.setGoal(goal)
    },
    setWorkflowRunGoalOpen(open: boolean): void {
      children.workflows.setGoalOpen(open)
    },
    selectWorkflowRunRepository(id: RepositoryId): void {
      children.workflows.selectRepository(id)
    },
    selectWorkflowRunOverride(id: WorkflowOverrideId): void {
      children.workflows.selectOverride(id)
    },
    selectWorkflowRunNode(id: WorkflowNodeId | null): void {
      children.workflowExecution.selectNode(id)
    },
    selectWorkflowRunOrchestrator(selected: boolean): void {
      children.workflowExecution.selectOrchestrator(selected)
    },
    setWorkflowRunViewMode(mode: WorkflowRunViewMode): void {
      children.workflowExecution.setViewMode(mode)
    },
    setWorkflowRunPane(change: WorkflowRunPaneChange): void {
      children.workflowExecution.setRunPane(change)
    },
    setWorkflowExecutionGoalForm(form: WorkflowRunGoalForm | null): void {
      children.workflowExecution.setGoalForm(form)
    },
  }
}
