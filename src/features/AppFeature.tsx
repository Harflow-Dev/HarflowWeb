import { useState } from 'react'
import {
  MockBadge,
  ParallelGroupCancelDialog,
  PendingLaunchStopDialog,
  Sidebar,
  StatusRegion,
  TaskStopDialog,
  TaskTakeoverDialog,
} from '../components'
import { needsYouBadge } from '../model'
import {
  cancelAllDialogOpen,
  pendingLaunchesNavVisible,
  pendingStopDialogOpen,
  sidebarWithApprovalGlyph,
  taskDialogView,
  type AppPresenter,
} from '../presentation'
import { runtimeGateScreenView } from '../presentation/runtimeGateView'
import { AppFeatureMain } from './AppFeatureMain'
import { mainLoadingLabel } from './mainLoadingLabel'
import { useEphemeralNote, usePresenter, usePresenterLifetime } from './usePresenter'
import { useRecentWorkSidebar } from './useRecentWorkSidebar'
import { useRuntimeGateAnnounce } from './useRuntimeGateAnnounce'
import { useSystemPrefersDark } from './useSystemPrefersDark'

type Props = {
  readonly presenter: AppPresenter
}

type StatusNote = {
  readonly kind: 'unavailable' | 'announce'
  readonly text: string
}

export function AppFeature({ presenter }: Props) {
  usePresenterLifetime(presenter)
  const state = usePresenter(presenter)
  // Held in state so the task screen re-measures once `.hd-main` attaches.
  const [mainElement, setMainElement] = useState<HTMLElement | null>(null)
  // One ephemeral note for both kinds: the newest replaces the other.
  const ephemeral = useEphemeralNote<StatusNote>()
  const systemDark = useSystemPrefersDark()
  const newTask = state.newTask
  const cancelAllOpen =
    state.route === 'parallel-group' && cancelAllDialogOpen(state.parallelGroup)
  const stopOpen =
    state.route === 'pending-launches' &&
    pendingStopDialogOpen(state.pendingLaunches)
  const taskDialog = state.route === 'task' ? taskDialogView(state.task) : null
  const showPendingLaunches = pendingLaunchesNavVisible(state.pendingLaunches)
  const runtimeGateView = runtimeGateScreenView(state.runtimeGate)
  const runtimeGateSidebar =
    runtimeGateView.kind === 'gate' ? runtimeGateView.sidebarMode : 'hidden'
  const gateShowing = runtimeGateView.kind === 'gate'
  // Route dialogs must not cover or inert the gate (Update / Install).
  const dialogOpen =
    !gateShowing && (cancelAllOpen || stopOpen || taskDialog !== null)
  useRuntimeGateAnnounce(runtimeGateView, {
    show: (note) => ephemeral.show(note),
    clearAnnounce: () => ephemeral.clearAnnounce(),
  })

  const resolvedTheme =
    newTask.appearance === 'system'
      ? systemDark
        ? 'dark'
        : 'light'
      : newTask.appearance

  const ready = newTask.context.kind === 'ready' ? newTask.context : null
  const sidebar = ready
    ? sidebarWithApprovalGlyph(ready.sidebar, state.task)
    : null
  const { recentHistory, recentWorkFocus } = useRecentWorkSidebar(
    presenter,
    newTask,
    sidebar,
    ephemeral,
  )
  const listingLoading =
    newTask.context.kind === 'loading' ||
    ready?.sidebarListingLoading === true
  const contextNote =
    newTask.context.kind === 'unavailable'
      ? newTask.context.message
      : newTask.context.kind === 'loading'
        ? null
        : (ready?.sidebar.coverageNote ?? null)

  return (
    <div className="hw-root" data-theme={resolvedTheme}>
      <MockBadge />
      <div className="hd-app" data-theme={resolvedTheme}>
        <Sidebar
          collapsed={newTask.sidebarCollapsed}
          appearance={newTask.appearance}
          activeRoute={state.route}
          activeTaskId={state.task.selectedTaskId}
          activeParallelGroupId={state.parallelGroup.groupId}
          sidebar={sidebar}
          recentHistory={recentHistory}
          recentWorkFocus={recentWorkFocus}
          listingLoading={listingLoading}
          needsYou={needsYouBadge(state.needsYou.load)}
          needsYouLoading={state.needsYou.load.kind === 'loading'}
          onCollapse={(collapsed) => presenter.setSidebarCollapsed(collapsed)}
          onAppearance={(appearance) => presenter.setAppearance(appearance)}
          onNavigate={(route) => presenter.navigate(route)}
          onOpenTask={(taskId) => presenter.openTask(taskId, 'sidebar')}
          onOpenParallelGroup={(groupId) => presenter.openParallelGroup(groupId)}
          onUnavailable={(label) =>
            ephemeral.show({ kind: 'unavailable', text: label })
          }
          onRetryOlderRecentWork={() => presenter.retryOlderRecentWork()}
          inert={dialogOpen}
          showPendingLaunches={showPendingLaunches}
          runtimeGateSidebar={runtimeGateSidebar}
          navigationDisabled={gateShowing}
        />
        <main
          ref={setMainElement}
          className={
            gateShowing || state.route !== 'task'
              ? 'hd-main'
              : 'hd-main hd-m05-main'
          }
          inert={dialogOpen || undefined}
        >
          <AppFeatureMain
            state={state}
            presenter={presenter}
            newTask={newTask}
            sidebar={ready?.sidebar ?? null}
            mainElement={mainElement}
            ephemeral={ephemeral}
            runtimeGateView={runtimeGateView}
          />
        </main>
        {!gateShowing && cancelAllOpen ? (
          <ParallelGroupCancelDialog
            onClose={() => presenter.setParallelGroupCancelAllConfirm(false)}
          />
        ) : null}
        {!gateShowing && stopOpen && state.pendingLaunches.selectedLaunchId ? (
          <PendingLaunchStopDialog
            launchId={state.pendingLaunches.selectedLaunchId}
            onClose={() => presenter.setPendingLaunchStopConfirm(false)}
          />
        ) : null}
        {!gateShowing && taskDialog?.kind === 'stop' ? (
          <TaskStopDialog
            wontBeStoppedTitles={taskDialog.wontBeStoppedTitles}
            onClose={() => presenter.closeTaskDialog()}
          />
        ) : null}
        {!gateShowing && taskDialog?.kind === 'takeover' ? (
          <TaskTakeoverDialog
            accessLabel={taskDialog.accessLabel}
            onClose={() => presenter.closeTaskDialog()}
          />
        ) : null}
      </div>
      <StatusRegion
        submission={newTask.submission}
        contextNote={contextNote}
        unavailableNav={
          ephemeral.note?.kind === 'unavailable' ? ephemeral.note.text : null
        }
        announceNote={
          ephemeral.note?.kind === 'announce' ? ephemeral.note.text : null
        }
        noteNonce={ephemeral.nonce}
        loadingNote={gateShowing ? null : mainLoadingLabel(state)}
      />
    </div>
  )
}
