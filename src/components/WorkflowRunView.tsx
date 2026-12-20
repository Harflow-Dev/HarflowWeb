import { useRef } from 'react'
import type { MessagingCapabilityLoad, WorkflowNodeId, WorkflowRunLoad } from '../model'
import {
  resolveWorkflowRunSelection,
  type WorkflowRunViewMode,
} from '../presentation'
import type { WorkflowRunPaneChange } from '../presentation/workflowExecutionState'
import { workflowRunOrchestratorPaneView } from '../presentation/workflowRunOrchestratorPane'
import { workflowRunPaneLayout } from '../presentation/workflowRunPane'
import {
  workflowRunGoalView,
  type WorkflowRunGoalForm,
} from '../presentation/workflowRunGoal'
import {
  laneComposerLock,
  nodeComposerLock,
  workflowRunShowsOrchestratorFooter,
} from '../presentation/workflowRunMessageLocks'
import {
  WorkflowRunLoadingPage,
  WorkflowRunParallelLoadingPage,
} from './skeleton'
import { WorkflowRunCanvas } from './WorkflowRunCanvas'
import { WorkflowRunDetail } from './WorkflowRunDetail'
import { WorkflowRunOnDemandPane } from './WorkflowRunOnDemandPane'
import { WorkflowRunParallelView } from './WorkflowRunParallelView'
import { WorkflowRunOrchestratorPane } from './WorkflowRunOrchestratorPane'
import { WorkflowRunPane } from './WorkflowRunPane'
import { WorkflowRunTopbar } from './WorkflowRunTopbar'
import { WorkflowRunExplanations } from './WorkflowRunExplanations'
import { Standalone } from './WorkflowRunStandalone'

type Props = {
  readonly load: WorkflowRunLoad
  readonly selectedNodeId?: WorkflowNodeId | null
  readonly activeView?: WorkflowRunViewMode
  readonly parallelAvailable?: boolean
  readonly onSelectNode?: (id: WorkflowNodeId | null) => void
  readonly onViewMode?: (mode: WorkflowRunViewMode) => void
  readonly orchestratorSelected?: boolean
  readonly onSelectOrchestrator?: (selected: boolean) => void
  readonly onOpenNeedsYou?: () => void
  /** Graph view with the run's step deselected (run pane shown). */
  readonly noStepSelected?: boolean
  /** The run pane toggle is off. */
  readonly runPaneHidden?: boolean
  readonly onRunPane?: (change: WorkflowRunPaneChange) => void
  /** The engine's messaging capability. Unsupported locks the lanes (Design lanes-unsupported). */
  readonly messagingCapability?: MessagingCapabilityLoad
  /** The open revise-goal form (Design workflow-run/revise-goal), if any. */
  readonly goalForm?: WorkflowRunGoalForm | null
  readonly onGoalForm?: (form: WorkflowRunGoalForm | null) => void
}

const UNOBSERVED_MESSAGING: MessagingCapabilityLoad = { kind: 'loading' }

/** Approved workflow-run graph or Parallel lanes. Mutations stay disabled. */
export function WorkflowRunView({
  load,
  selectedNodeId = null,
  activeView = 'graph',
  parallelAvailable = false,
  onSelectNode,
  onViewMode,
  orchestratorSelected = false,
  onSelectOrchestrator,
  onOpenNeedsYou,
  noStepSelected = false,
  runPaneHidden = false,
  onRunPane,
  messagingCapability = UNOBSERVED_MESSAGING,
  goalForm = null,
  onGoalForm,
}: Props) {
  const reviewerButton = useRef<HTMLButtonElement>(null)
  const orchestratorButton = useRef<HTMLButtonElement>(null)
  if (load.kind === 'loading') {
    const title = load.title ?? null
    return activeView === 'parallel' ? (
      <WorkflowRunParallelLoadingPage title={title} />
    ) : (
      <WorkflowRunLoadingPage title={title} />
    )
  }
  if (load.kind === 'unavailable') {
    return <p role="status">{load.message}</p>
  }
  const run = load.run
  const display = resolveWorkflowRunSelection(run, selectedNodeId)
  const orchestratorPane = orchestratorSelected ? workflowRunOrchestratorPaneView(run) : null
  const parallelShown =
    activeView === 'parallel' && run.parallel !== null && run.parallel.lanes.length > 0
  const layout = workflowRunPaneLayout(run, {
    view: parallelShown ? 'parallel' : 'graph',
    orchestratorSelected: orchestratorPane !== null,
    onDemandSelected: display.onDemand !== null,
    noStepSelected,
    runPaneHidden,
  })
  const closeInspector = () => {
    onSelectNode?.(null)
    reviewerButton.current?.focus()
  }
  const closeOrchestrator = () => {
    onSelectOrchestrator?.(false)
    orchestratorButton.current?.focus()
  }
  const goalHandler = onGoalForm ? { onGoalForm } : {}
  const runPane =
    layout.slot === 'run' && run.overview ? (
      <WorkflowRunPane
        overview={run.overview}
        goal={workflowRunGoalView(
          { text: run.overview.goal, assessment: run.overview.assessment },
          run.goalRevision,
          goalForm,
        )}
        {...goalHandler}
      />
    ) : null
  const paneToggle =
    layout.toggle && onRunPane
      ? { open: layout.toggle.open, onToggle: (open: boolean) => onRunPane({ hidden: !open }) }
      : null
  const stepDeselected = !parallelShown && noStepSelected && run.overview !== undefined
  const canvasSelection =
    orchestratorPane !== null || (stepDeselected && display.onDemand === null)
      ? null
      : display.nodeId
  const stepToggle =
    run.overview && onRunPane
      ? {
          nodeId: run.selectedNodeId,
          pressed: layout.slot === 'step',
          onToggle: (selected: boolean) => onRunPane({ stepSelected: selected }),
        }
      : null
  return (
    <>
      <WorkflowRunExplanations />
      <WorkflowRunTopbar
        run={run}
        activeView={activeView}
        parallelAvailable={parallelAvailable}
        paneToggle={paneToggle}
        {...(onViewMode ? { onViewMode } : {})}
      />
      {parallelShown && run.parallel ? (
        <WorkflowRunParallelView
          parallel={run.parallel}
          pane={runPane}
          composerLock={laneComposerLock(run, messagingCapability)}
          showFooter={workflowRunShowsOrchestratorFooter(run)}
        />
      ) : (
        <>
          <Standalone
            run={run}
            selectedNodeId={orchestratorPane ? null : display.nodeId}
            reviewerButton={reviewerButton}
            orchestratorButton={orchestratorButton}
            orchestratorSelected={orchestratorPane !== null}
            {...(onSelectNode ? { onSelectNode } : {})}
            {...(onSelectOrchestrator ? { onSelectOrchestrator } : {})}
          />
          <div className="hd-split hw-run-split">
            <WorkflowRunCanvas
              run={run}
              selectedNodeId={canvasSelection}
              stepToggle={stepToggle}
            />
            {orchestratorPane ? (
              <WorkflowRunOrchestratorPane
                view={orchestratorPane}
                onClose={closeOrchestrator}
                {...(onOpenNeedsYou ? { onOpenNeedsYou } : {})}
              />
            ) : display.onDemand ? (
              <WorkflowRunOnDemandPane
                detail={display.onDemand}
                onClose={closeInspector}
                composerLock={nodeComposerLock(run, display.onDemand, messagingCapability)}
              />
            ) : layout.slot === 'run' ? (
              runPane
            ) : layout.slot === 'step' ? (
              <WorkflowRunDetail
                detail={run.detail}
                goal={workflowRunGoalView(
                  { text: run.detail.goal, assessment: run.detail.assessment },
                  run.goalRevision,
                  goalForm,
                )}
                {...goalHandler}
              />
            ) : null}
          </div>
        </>
      )}
    </>
  )
}
