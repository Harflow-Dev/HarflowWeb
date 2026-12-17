import type { AppPresenter, AppScreenState } from '../presentation'
import type { SidebarData } from '../model'
import type { NewTaskScreenState } from '../presentation/screenState'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'
import type { SettingsOverRuntimeGateView } from '../presentation/settingsOverRuntimeGate'
import type { StoreGateScreenView } from '../presentation/storeGateView'
import { AppFeatureSettingsMain } from './AppFeatureSettingsMain'
import { NeedsYouMain } from './NeedsYouMain'
import { NewTaskMain } from './NewTaskMain'
import { ParallelGroupMain } from './ParallelGroupMain'
import { PendingLaunchesMain } from './PendingLaunchesMain'
import { ResourcesMain } from './ResourcesMain'
import { RuntimeGateMain } from './RuntimeGateMain'
import { StatisticsMain } from './StatisticsMain'
import { StoreGateMain } from './StoreGateMain'
import { TaskMainHost } from './TaskMainHost'
import { WorkflowRunMain } from './WorkflowRunMain'
import { WorkflowsMain } from './WorkflowsMain'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
}

type Props = {
  readonly state: AppScreenState
  readonly presenter: AppPresenter
  readonly newTask: NewTaskScreenState
  readonly sidebar: SidebarData | null
  readonly mainElement: HTMLElement | null
  readonly ephemeral: Ephemeral
  readonly runtimeGateView: RuntimeGateScreenView
  readonly storeGateView: StoreGateScreenView
  readonly storeGateFocusPending: boolean
  readonly onStoreGateFocusConsumed: () => void
  readonly onOpenSettingsFromGate: () => void
  /** Non-null while a runtime gate with an approved Settings row shows. */
  readonly settingsOverRuntimeGate: SettingsOverRuntimeGateView | null
  readonly runtimeGateFocusNonce: number
  readonly onBackToRuntimeSetup: () => void
}

/**
 * Route body inside `.hd-main`. Order (rev 3 rule 1): Settings when
 * settingsOverGate over a runtime gate with an approved row (Design
 * `461e10c`) > runtime gate > Settings when settingsOverGate > store gate >
 * ordinary route.
 */
export function AppFeatureMain({
  state,
  presenter,
  newTask,
  sidebar,
  mainElement,
  ephemeral,
  runtimeGateView,
  storeGateView,
  storeGateFocusPending,
  onStoreGateFocusConsumed,
  onOpenSettingsFromGate,
  settingsOverRuntimeGate,
  runtimeGateFocusNonce,
  onBackToRuntimeSetup,
}: Props) {
  if (runtimeGateView.kind === 'gate') {
    if (state.settingsOverGate && settingsOverRuntimeGate !== null) {
      return (
        <AppFeatureSettingsMain
          state={state}
          presenter={presenter}
          appearance={newTask.appearance}
          ephemeral={ephemeral}
          overRuntimeGate={settingsOverRuntimeGate}
          onBackToRuntimeSetup={onBackToRuntimeSetup}
        />
      )
    }
    return (
      <RuntimeGateMain
        view={runtimeGateView}
        presenter={presenter}
        focusNonce={runtimeGateFocusNonce}
      />
    )
  }
  if (state.settingsOverGate || state.route === 'settings') {
    // settingsOverGate alone decides Settings while the store gate shows;
    // ordinary Settings only when no store gate (caller hides store then).
    if (state.settingsOverGate || storeGateView.kind !== 'gate') {
      return (
        <AppFeatureSettingsMain
          state={state}
          presenter={presenter}
          appearance={newTask.appearance}
          ephemeral={ephemeral}
        />
      )
    }
  }
  if (storeGateView.kind === 'gate') {
    return (
      <StoreGateMain
        view={storeGateView}
        onOpenSettings={onOpenSettingsFromGate}
        focusPending={storeGateFocusPending}
        onFocusConsumed={onStoreGateFocusConsumed}
      />
    )
  }
  return (
    <AppFeatureRouteMain
      state={state}
      presenter={presenter}
      newTask={newTask}
      sidebar={sidebar}
      mainElement={mainElement}
      ephemeral={ephemeral}
    />
  )
}

function AppFeatureRouteMain({
  state,
  presenter,
  newTask,
  sidebar,
  mainElement,
  ephemeral,
}: {
  readonly state: AppScreenState
  readonly presenter: AppPresenter
  readonly newTask: NewTaskScreenState
  readonly sidebar: SidebarData | null
  readonly mainElement: HTMLElement | null
  readonly ephemeral: Ephemeral
}) {
  if (state.route === 'parallel-group') {
    return (
      <ParallelGroupMain state={state.parallelGroup} presenter={presenter} />
    )
  }
  if (state.route === 'pending-launches') {
    return (
      <PendingLaunchesMain
        state={state.pendingLaunches}
        presenter={presenter}
      />
    )
  }
  if (
    state.workflowExecution.runId !== null &&
    state.route === 'workflows'
  ) {
    return (
      <WorkflowRunMain
        state={state.workflowExecution}
        onSelectNode={(id) => presenter.selectWorkflowRunNode(id)}
        onSelectOrchestrator={(selected) =>
          presenter.selectWorkflowRunOrchestrator(selected)
        }
        onOpenNeedsYou={() => presenter.navigate('needs-you')}
        onViewMode={(mode) => presenter.setWorkflowRunViewMode(mode)}
        onRunPane={(change) => presenter.setWorkflowRunPane(change)}
        onGoalForm={(form) => presenter.setWorkflowExecutionGoalForm(form)}
      />
    )
  }
  if (state.route === 'new-task') {
    return <NewTaskMain presenter={presenter} state={newTask} />
  }
  if (state.route === 'workflows') {
    return (
      <WorkflowsMain
        state={state.workflows}
        onOpenRun={(id) => presenter.openWorkflowRun(id)}
        onCloseRun={() => presenter.closeWorkflowRun()}
        onTask={(task) => presenter.setWorkflowRunTask(task)}
        onGoal={(goal) => presenter.setWorkflowRunGoal(goal)}
        onGoalOpen={(open) => presenter.setWorkflowRunGoalOpen(open)}
        onRepository={(id) => presenter.selectWorkflowRunRepository(id)}
        onOverride={(id) => presenter.selectWorkflowRunOverride(id)}
        onUnavailable={(label) =>
          ephemeral.show({ kind: 'unavailable', text: label })
        }
        editor={state.workflowEditor}
        onEdit={(id) => presenter.openWorkflowEditor(id)}
        onCloseEditor={() => presenter.closeWorkflowEditor()}
        onSelectNode={(id) => presenter.selectWorkflowNode(id)}
        onEditorCommand={(command) => presenter.editWorkflow(command)}
        onGenerate={(command) => presenter.generateWorkflow(command)}
      />
    )
  }
  if (state.route === 'resources') {
    return (
      <ResourcesMain
        state={state.resources}
        onRetry={() => presenter.retryResources()}
        onUnavailable={(label) =>
          ephemeral.show({ kind: 'unavailable', text: label })
        }
      />
    )
  }
  if (state.route === 'statistics') {
    return (
      <StatisticsMain
        state={state.statistics}
        onSelectRange={(range) => presenter.selectStatisticsRange(range)}
        onRetry={() => presenter.retryStatistics()}
      />
    )
  }
  if (state.route === 'needs-you') {
    return (
      <NeedsYouMain
        state={state.needsYou}
        onOpenTask={(taskId) => presenter.openTask(taskId)}
        onOpenRun={(runId) => presenter.openWorkflowExecution(runId)}
        onRespondTask={(itemId, decision) =>
          presenter.respondNeedsYouTaskApproval(itemId, decision)
        }
        onRefreshTask={(itemId) =>
          presenter.refreshNeedsYouTaskApproval(itemId)
        }
        onRespondCheckpoint={(itemId, decision) =>
          presenter.answerNeedsYouCheckpoint(itemId, decision)
        }
        onRefreshCheckpoint={(itemId) =>
          presenter.refreshNeedsYouCheckpoint(itemId)
        }
        onQuestionDraft={(itemId, text) =>
          presenter.setNeedsYouQuestionDraft(itemId, text)
        }
        onQuestionReread={(itemId) =>
          presenter.rereadNeedsYouQuestion(itemId)
        }
      />
    )
  }
  return (
    <TaskMainHost
      state={state.task}
      sidebar={sidebar}
      mainElement={mainElement}
      presenter={presenter}
      onUnavailable={(label) =>
        ephemeral.show({ kind: 'unavailable', text: label })
      }
      onAnnounce={(message) =>
        ephemeral.show({ kind: 'announce', text: message })
      }
    />
  )
}
