import { useState } from 'react'
import {
  MockBadge,
  ParallelGroupCancelDialog,
  PendingLaunchStopDialog,
  Sidebar,
  StatusRegion,
  TaskStopDialog,
  TaskTakeoverDialog,
  WorkRefreshConnectionProvider,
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
import { storeGateChrome } from '../presentation/storeGateView'
import { AppFeatureMain } from './AppFeatureMain'
import { appFeatureDialogOpen } from './appFeatureDialogs'
import { HarnessDialogHost } from './HarnessDialogHost'
import { WorkflowEditorDialogHost } from './WorkflowEditorDialogHost'
import { refreshNoteModel } from './appFeatureRefreshNote'
import { mainLoadingLabel } from './mainLoadingLabel'
import { useEphemeralNote, usePresenter, usePresenterLifetime } from './usePresenter'
import { useRecentWorkSidebar } from './useRecentWorkSidebar'
import { useRuntimeGateAnnounce } from './useRuntimeGateAnnounce'
import { useStoreGateAnnounce } from './useStoreGateAnnounce'
import { useSettingsOverGate } from './useSettingsOverGate'
import { useStoreGateFocusRequest } from './useStoreGateFocusRequest'
import { useSystemPrefersDark } from './useSystemPrefersDark'
import { useWorkRefreshAnnounce } from './useWorkRefreshAnnounce'

type Props = {
  readonly presenter: AppPresenter
  /** Preview seed: open the connection tip on first paint. */
  readonly connectionTipOpen?: boolean
}

type StatusNote = {
  readonly kind: 'unavailable' | 'announce'
  readonly text: string
}

export function AppFeature({
  presenter,
  connectionTipOpen = false,
}: Props) {
  usePresenterLifetime(presenter)
  const state = usePresenter(presenter)
  const [mainElement, setMainElement] = useState<HTMLElement | null>(null)
  const ephemeral = useEphemeralNote<StatusNote>()
  const systemDark = useSystemPrefersDark()
  const newTask = state.newTask
  const runtimeGateView = runtimeGateScreenView(state.runtimeGate)
  const runtimeGateSidebar =
    runtimeGateView.kind === 'gate' ? runtimeGateView.sidebarMode : 'hidden'
  const runtimeGateShowing = runtimeGateView.kind === 'gate'
  const chrome = storeGateChrome(
    state.runtimeGate,
    state.taskStore,
    state.settingsOverGate,
    runtimeGateShowing,
  )
  const storeGateShowing = chrome.storeGate.kind === 'gate'
  const gateShowing = runtimeGateShowing || storeGateShowing
  const storeGateFocus = useStoreGateFocusRequest(
    storeGateShowing,
    state.settingsOverGate,
  )
  const overGate = useSettingsOverGate(presenter, state, runtimeGateShowing)
  const { dismissOverlay, openSettingsFromGate } = overGate
  const dialogOpen = appFeatureDialogOpen(state, gateShowing)
  const ephemeralBridge = {
    show: (note: StatusNote) => ephemeral.show(note),
    clearAnnounce: () => ephemeral.clearAnnounce(),
  }
  useRuntimeGateAnnounce(runtimeGateView, ephemeralBridge)
  useStoreGateAnnounce(chrome.storeGate, runtimeGateShowing, ephemeralBridge)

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
  const failureMessage = ready?.sidebar.refreshFailure?.message ?? null
  useWorkRefreshAnnounce(failureMessage, {
    show: (note) => ephemeral.show(note),
  })
  const refreshNote = refreshNoteModel(
    failureMessage,
    runtimeGateSidebar,
    newTask.workRefresh.kind === 'pending',
    () => presenter.retryWorkRefresh(),
  )
  const connectionValue = {
    failureMessage,
    gateShowing,
    tipOpenInitially: connectionTipOpen,
  }
  const cancelAllOpen =
    state.route === 'parallel-group' && cancelAllDialogOpen(state.parallelGroup)
  const stopOpen =
    state.route === 'pending-launches' &&
    pendingStopDialogOpen(state.pendingLaunches)
  const taskDialog = state.route === 'task' ? taskDialogView(state.task) : null

  return (
    <WorkRefreshConnectionProvider value={connectionValue}>
      <div className="hw-root" data-theme={resolvedTheme}>
        <MockBadge />
        <div className="hd-app" data-theme={resolvedTheme}>
          <Sidebar
            collapsed={newTask.sidebarCollapsed}
            appearance={newTask.appearance}
            activeRoute={
              state.settingsOverGate ? 'settings' : state.route
            }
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
            onNavigate={(route) => {
              if (route !== 'settings' && dismissOverlay()) return
              presenter.navigate(route)
            }}
            onOpenTask={(taskId) => presenter.openTask(taskId, 'sidebar')}
            onOpenParallelGroup={(groupId) => {
              if (dismissOverlay()) return
              presenter.openParallelGroup(groupId)
            }}
            onUnavailable={(label) => {
              if (dismissOverlay()) return
              ephemeral.show({ kind: 'unavailable', text: label })
            }}
            onRetryOlderRecentWork={() => presenter.retryOlderRecentWork()}
            inert={dialogOpen}
            showPendingLaunches={pendingLaunchesNavVisible(
              state.pendingLaunches,
            )}
            runtimeGateSidebar={runtimeGateSidebar}
            navigationDisabled={chrome.navigationDisabled}
            settingsNavigationDisabled={chrome.settingsNavigationDisabled}
            storeAttentionVisible={chrome.attentionVisible}
            onStoreAttention={openSettingsFromGate}
            refreshNote={refreshNote}
            onBackToRuntimeSetup={
              chrome.backToRuntimeSetup ? overGate.backToRuntimeSetup : null
            }
          />
          <main
            ref={setMainElement}
            className={
              gateShowing ||
              state.settingsOverGate ||
              state.route !== 'task'
                ? 'hd-main'
                : 'hd-main hd-m05-main'
            }
            inert={dialogOpen || undefined}
          >
            <AppFeatureMain
              state={state}
              presenter={presenter}
              newTask={newTask}
              // While the work listing is unread nothing knows a task's title,
              // so the task loads as Design `task/loading`; once it is read the
              // title shows (Design `task/loading-known-title`).
              sidebar={listingLoading ? null : (ready?.sidebar ?? null)}
              mainElement={mainElement}
              ephemeral={ephemeral}
              runtimeGateView={runtimeGateView}
              storeGateView={chrome.storeGate}
              storeGateFocusPending={storeGateFocus.pending}
              onStoreGateFocusConsumed={storeGateFocus.consume}
              onOpenSettingsFromGate={openSettingsFromGate}
              settingsOverRuntimeGate={overGate.runtimeView}
              runtimeGateFocusNonce={overGate.gateFocusNonce}
              onBackToRuntimeSetup={overGate.backToRuntimeSetup}
            />
          </main>
          {!gateShowing && cancelAllOpen ? (
            <ParallelGroupCancelDialog
              onClose={() => presenter.setParallelGroupCancelAllConfirm(false)}
            />
          ) : null}
          {!gateShowing &&
          stopOpen &&
          state.pendingLaunches.selectedLaunchId ? (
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
          <HarnessDialogHost state={state} presenter={presenter} gate={gateShowing} />
          <WorkflowEditorDialogHost state={state} presenter={presenter} gate={gateShowing} />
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
    </WorkRefreshConnectionProvider>
  )
}
