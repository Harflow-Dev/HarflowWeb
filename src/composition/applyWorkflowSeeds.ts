import type { NewTaskScenarioSeed } from '../adapters/mock'
import {
  asWorkflowId,
  asWorkflowNodeId,
  asWorkflowRunId,
} from '../model'
import type { AppPresenter } from '../presentation'
import { whenLoaded } from './applySeedWhenLoaded'

/** Workflow editor / execution preview seeds for New task scenarios. */
export function applyWorkflowSeeds(
  presenter: AppPresenter,
  seed: NewTaskScenarioSeed,
): void {
  if (seed.openWorkflowEditorId !== undefined) {
    presenter.openWorkflowEditor(asWorkflowId(seed.openWorkflowEditorId))
    if (seed.openWorkflowEditorNodeId !== undefined) {
      const nodeId = asWorkflowNodeId(seed.openWorkflowEditorNodeId)
      const workflowId = asWorkflowId(seed.openWorkflowEditorId)
      whenLoaded(
        presenter,
        (state) => ({
          open: state.workflowEditor.workflowId === workflowId,
          kind: state.workflowEditor.load.kind,
        }),
        () => presenter.selectWorkflowNode(nodeId),
      )
    }
  }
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
  const pane = {
    ...(seed.workflowRunNoStepSelected === true ? { stepSelected: false } : {}),
    ...(seed.workflowRunPaneHidden === true ? { hidden: true } : {}),
  }
  if (Object.keys(pane).length > 0) {
    whenLoaded(
      presenter,
      (state) => ({
        open: state.workflowExecution.runId === runId,
        kind: state.workflowExecution.load.kind,
      }),
      () => presenter.setWorkflowRunPane(pane),
    )
  }
  if (seed.openWorkflowExecutionOrchestrator === true) {
    whenLoaded(
      presenter,
      (state) => ({
        open: state.workflowExecution.runId === runId,
        kind: state.workflowExecution.load.kind,
      }),
      () => presenter.selectWorkflowRunOrchestrator(true),
    )
  }
  if (seed.openWorkflowExecutionNodeId === undefined) return
  const nodeId = asWorkflowNodeId(seed.openWorkflowExecutionNodeId)
  whenLoaded(
    presenter,
    (state) => ({
      open: state.workflowExecution.runId === runId,
      kind: state.workflowExecution.load.kind,
    }),
    () => presenter.selectWorkflowRunNode(nodeId),
  )
}
