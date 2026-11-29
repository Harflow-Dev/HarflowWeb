import type { HarnessesScreenState } from './harnessesState'
import type { NeedsYouScreenState } from './needsYouState'
import type { NewTaskScreenState } from './screenState'
import type { ResourcesScreenState } from './resourcesState'
import type { SettingsGeneralScreenState } from './settingsGeneralState'
import type { StatisticsScreenState } from './statisticsState'
import type { TaskScreenState } from './taskState'
import type { TaskStoreScreenState } from './taskStoreState'
import type { ParallelGroupScreenState } from './parallelGroupState'
import type { PendingLaunchesScreenState } from './pendingLaunchesState'
import type { RuntimeGateScreenState } from './runtimeGateState'
import type { WorkflowEditorScreenState } from './workflowEditorState'
import type { WorkflowExecutionScreenState } from './workflowExecutionState'
import type { WorkflowsScreenState } from './workflowsState'

export type SettingsSection = 'general' | 'harnesses'

/** In-slice destinations with approved screens. */
export type AppRoute =
  | 'new-task'
  | 'workflows'
  | 'resources'
  | 'statistics'
  | 'task'
  | 'needs-you'
  | 'settings'
  | 'parallel-group'
  | 'pending-launches'

export type AppScreenState = {
  readonly route: AppRoute
  readonly newTask: NewTaskScreenState
  readonly workflows: WorkflowsScreenState
  readonly resources: ResourcesScreenState
  readonly statistics: StatisticsScreenState
  readonly task: TaskScreenState
  readonly settingsSection: SettingsSection
  readonly settingsGeneral: SettingsGeneralScreenState
  readonly taskStore: TaskStoreScreenState
  /** Settings overlay while the store gate shows (route stays underneath). */
  readonly settingsOverGate: boolean
  readonly harnesses: HarnessesScreenState
  readonly needsYou: NeedsYouScreenState
  readonly workflowEditor: WorkflowEditorScreenState
  readonly workflowExecution: WorkflowExecutionScreenState
  readonly parallelGroup: ParallelGroupScreenState
  readonly pendingLaunches: PendingLaunchesScreenState
  readonly runtimeGate: RuntimeGateScreenState
}
