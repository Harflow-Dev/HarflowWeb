import type { AppPresenter, AppScreenState } from '../presentation'
import type { SidebarData } from '../model'
import type { NewTaskScreenState } from '../presentation/screenState'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'
import { storeGateShows } from '../presentation/storeGate'
import { NeedsYouMain } from './NeedsYouMain'
import { NewTaskMain } from './NewTaskMain'
import { ParallelGroupMain } from './ParallelGroupMain'
import { PendingLaunchesMain } from './PendingLaunchesMain'
import { ResourcesMain } from './ResourcesMain'
import { RuntimeGateMain } from './RuntimeGateMain'
import { SettingsMain } from './SettingsMain'
import { StatisticsMain } from './StatisticsMain'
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
}

/** Route body inside `.hd-main` for the exploratory app shell. */
export function AppFeatureMain({
  state,
  presenter,
  newTask,
  sidebar,
  mainElement,
  ephemeral,
  runtimeGateView,
}: Props) {
  if (runtimeGateView.kind === 'gate') {
    return (
      <RuntimeGateMain view={runtimeGateView} presenter={presenter} />
    )
  }
  // Stage 1: Settings over store gate (store gate chrome arrives in stage 2).
  const showSettings =
    state.settingsOverGate ||
    (state.route === 'settings' &&
      !storeGateShows(state.runtimeGate, state.taskStore))
  if (showSettings) {
    return (
      <SettingsMain
        section={state.settingsSection}
        onSection={(section) => presenter.selectSettingsSection(section)}
        appearance={newTask.appearance}
        onAppearance={(appearance) => presenter.setAppearance(appearance)}
        onUnavailable={(label) =>
          ephemeral.show({ kind: 'unavailable', text: label })
        }
        general={state.settingsGeneral.load}
        taskStore={state.taskStore.load}
        inspectInFlight={state.taskStore.inspectInFlight}
        onInspectTaskStore={() => presenter.inspectTaskStore()}
        harnesses={state.harnesses.load}
        expandedHarnessId={state.harnesses.expandedId}
        onExpandHarness={(id) => presenter.setExpandedHarness(id)}
      />
    )
  }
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
        onViewMode={(mode) => presenter.setWorkflowRunViewMode(mode)}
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
