import type {
  WorkflowEditorLoad,
  WorkflowId,
  WorkflowRunId,
  WorkflowRunLoad,
} from '../../model'
import type { WorkflowDeferredSurface } from './scenarios'
import { workflowEditorLoadForScenario } from './workflowEditingFixtures'
import { workflowExecutionLoadForScenario } from './workflowExecutionFixtures'

/** True while the scenario holds the workflow editor or run in loading. */
export function workflowSurfaceDeferred(surface: WorkflowDeferredSurface): boolean {
  return surface !== 'default'
}

/**
 * Deferred editor load. `defer-known-title` publishes the workflow's name
 * (Design `workflow-editor/loading-known-title`); an unknown workflow has none.
 */
export function deferredWorkflowEditorLoading(
  id: WorkflowId,
  scenarioId: string,
  surface: WorkflowDeferredSurface,
): WorkflowEditorLoad {
  if (surface !== 'defer-known-title') return { kind: 'loading' }
  const ready = workflowEditorLoadForScenario(id, scenarioId)
  return {
    kind: 'loading',
    title: ready.kind === 'ready' ? ready.definition.title : null,
  }
}

/**
 * Deferred run load. `defer-known-title` publishes the workflow's name
 * (Design `workflow-run/loading-known-title`); an unknown run has none.
 */
export function deferredWorkflowRunLoading(
  id: WorkflowRunId,
  scenarioId: string,
  surface: WorkflowDeferredSurface,
): WorkflowRunLoad {
  if (surface !== 'defer-known-title') return { kind: 'loading' }
  const ready = workflowExecutionLoadForScenario(id, scenarioId)
  return { kind: 'loading', title: ready.kind === 'ready' ? ready.run.title : null }
}
