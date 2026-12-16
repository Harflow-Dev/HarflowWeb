import { WorkflowRunView } from '../components'
import type { WorkflowNodeId } from '../model'
import {
  effectiveWorkflowRunViewMode,
  workflowRunHasParallel,
  type WorkflowExecutionScreenState,
  type WorkflowRunViewMode,
} from '../presentation'
import type { WorkflowRunPaneChange } from '../presentation/workflowExecutionState'
import type { WorkflowRunGoalForm } from '../presentation/workflowRunGoal'

type Props = {
  readonly state: WorkflowExecutionScreenState
  readonly onSelectNode: (id: WorkflowNodeId | null) => void
  readonly onViewMode: (mode: WorkflowRunViewMode) => void
  readonly onSelectOrchestrator: (selected: boolean) => void
  readonly onOpenNeedsYou: () => void
  readonly onRunPane: (change: WorkflowRunPaneChange) => void
  readonly onGoalForm: (form: WorkflowRunGoalForm | null) => void
}

/** Running workflow graph or Parallel lanes for the open run id only. */
export function WorkflowRunMain({
  state,
  onSelectNode,
  onViewMode,
  onSelectOrchestrator,
  onOpenNeedsYou,
  onRunPane,
  onGoalForm,
}: Props) {
  const load = state.load
  const activeView = effectiveWorkflowRunViewMode(state.viewMode, load)
  const parallelAvailable =
    load.kind === 'ready' && workflowRunHasParallel(load.run)
  return (
    <WorkflowRunView
      load={load}
      selectedNodeId={state.selectedNodeId}
      orchestratorSelected={state.orchestratorSelected}
      activeView={activeView}
      parallelAvailable={parallelAvailable}
      onSelectNode={onSelectNode}
      onViewMode={onViewMode}
      onSelectOrchestrator={onSelectOrchestrator}
      onOpenNeedsYou={onOpenNeedsYou}
      noStepSelected={state.noStepSelected}
      runPaneHidden={state.runPaneHidden}
      onRunPane={onRunPane}
      messagingCapability={state.messagingCapability}
      goalForm={state.goalForm}
      onGoalForm={onGoalForm}
    />
  )
}
