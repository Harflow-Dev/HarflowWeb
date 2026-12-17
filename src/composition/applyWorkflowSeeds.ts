import type { NewTaskScenarioSeed } from '../adapters/mock'
import {
  asWorkflowId,
  asWorkflowNodeId,
  asWorkflowRunId,
} from '../model'
import type { AppPresenter } from '../presentation'
import { whenLoaded } from './applySeedWhenLoaded'
import { applyWorkflowEditorDraftSeed } from './applyWorkflowEditorDraftSeed'
import { applyWorkflowGenerateSeed } from './applyWorkflowGenerateSeed'

/** Workflow editor / execution preview seeds for New task scenarios. */
export function applyWorkflowSeeds(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.openWorkflowEditorId !== undefined) {
    const workflowId = asWorkflowId(seed.openWorkflowEditorId)
    presenter.openWorkflowEditor(workflowId)
    const nodeId =
      seed.openWorkflowEditorNodeId !== undefined
        ? asWorkflowNodeId(seed.openWorkflowEditorNodeId)
        : null
    if (nodeId !== null || seed.workflowEditorDraft !== undefined) {
      whenLoaded(
        presenter,
        (state) => ({
          open: state.workflowEditor.workflowId === workflowId,
          kind: state.workflowEditor.load.kind,
        }),
        () => {
          if (nodeId !== null) presenter.selectWorkflowNode(nodeId)
          applyWorkflowEditorDraftSeed(presenter, seed.workflowEditorDraft)
        },
      )
    }
  }
  applyWorkflowGenerateSeed(presenter, seed.workflowGenerate)
  applyWorkflowExecutionSeed(presenter, seed)
}

function applyWorkflowExecutionSeed(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.openWorkflowExecutionId === undefined) return
  const runId = asWorkflowRunId(seed.openWorkflowExecutionId)
  presenter.openWorkflowExecution(runId)
  if (seed.workflowRunView === 'parallel') {
    presenter.setWorkflowRunViewMode('parallel')
  }
  const whenRunLoaded = (apply: () => void) =>
    whenLoaded(
      presenter,
      (state) => ({
        open: state.workflowExecution.runId === runId,
        kind: state.workflowExecution.load.kind,
      }),
      apply,
    )
  const pane = {
    ...(seed.workflowRunNoStepSelected === true ? { stepSelected: false } : {}),
    ...(seed.workflowRunPaneHidden === true ? { hidden: true } : {}),
  }
  if (Object.keys(pane).length > 0) whenRunLoaded(() => presenter.setWorkflowRunPane(pane))
  if (seed.openWorkflowExecutionOrchestrator === true) {
    whenRunLoaded(() => presenter.selectWorkflowRunOrchestrator(true))
  }
  const goalForm = seed.workflowRunGoalForm
  if (goalForm !== undefined) whenRunLoaded(() => presenter.setWorkflowExecutionGoalForm(goalForm))
  if (seed.openWorkflowExecutionNodeId === undefined) return
  const nodeId = asWorkflowNodeId(seed.openWorkflowExecutionNodeId)
  whenRunLoaded(() => presenter.selectWorkflowRunNode(nodeId))
}
