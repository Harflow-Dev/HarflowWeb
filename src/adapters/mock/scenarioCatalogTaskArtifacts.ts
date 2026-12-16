/**
 * Artifacts tab routes (HarflowDesign e2bfeba artifacts-*, approved by the
 * owner 2026-11-29 against task-artifacts.v1). Each opens a finished task
 * with the right pane on Artifacts.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import { taskLoadFor } from './taskFixtures'
import {
  TASK_ARTIFACTS_EMPTY_ID,
  TASK_ARTIFACTS_ERROR_ID,
  TASK_ARTIFACTS_LOADING_ID,
  TASK_ARTIFACTS_PAGE_ERROR_ID,
  TASK_ARTIFACTS_POPULATED_ID,
  TASK_ARTIFACTS_PREPARING_ID,
  TASK_ARTIFACTS_UNSUPPORTED_ID,
} from './taskArtifactsFixtures'

const tasks = (taskId: string) => taskLoadFor(taskId)

function artifactsScenario(
  id: ScenarioDefinition['id'],
  label: string,
  description: string,
  openTaskId: string,
): ScenarioDefinition {
  return base({
    id,
    label,
    description,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: { openTaskId, eventsPaneOpen: true, paneTab: 'artifacts' },
  })
}

export const TASK_ARTIFACTS_SCENARIOS: readonly ScenarioDefinition[] = [
  artifactsScenario(
    'task-artifacts-populated',
    'Task · artifacts · first page',
    'Approved artifacts-populated (2026-11-29). Load more reads the second page.',
    TASK_ARTIFACTS_POPULATED_ID,
  ),
  artifactsScenario(
    'task-artifacts-page-error',
    'Task · artifacts · next page refused',
    'Approved artifacts-page-error (2026-11-29). Load more answers a stale cursor.',
    TASK_ARTIFACTS_PAGE_ERROR_ID,
  ),
  artifactsScenario(
    'task-artifacts-empty',
    'Task · artifacts · none registered',
    'Approved artifacts-empty (2026-11-29).',
    TASK_ARTIFACTS_EMPTY_ID,
  ),
  artifactsScenario(
    'task-artifacts-loading',
    'Task · artifacts · loading',
    'Approved artifacts-loading (2026-11-29). The read never answers.',
    TASK_ARTIFACTS_LOADING_ID,
  ),
  artifactsScenario(
    'task-artifacts-error',
    'Task · artifacts · manifest unreadable',
    'Approved artifacts-error (2026-11-29). Retry read reads again.',
    TASK_ARTIFACTS_ERROR_ID,
  ),
  artifactsScenario(
    'task-artifacts-preparing',
    'Task · artifacts · ownership preparing',
    'Approved artifacts-preparing (2026-11-29). Load more answers preparing.',
    TASK_ARTIFACTS_PREPARING_ID,
  ),
  artifactsScenario(
    'task-artifacts-unsupported',
    'Task · artifacts · unsupported',
    'Approved artifacts-unsupported (2026-11-29). No retry is offered.',
    TASK_ARTIFACTS_UNSUPPORTED_ID,
  ),
]
