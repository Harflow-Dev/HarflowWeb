import {
  type NeedsYouBadge,
  type ParallelGroupId,
  type SidebarEntry,
  type TaskId,
} from '../model'
import type { AppRoute } from '../presentation'
import {
  RUNTIME_GATE_BACK_LABEL,
  RUNTIME_GATE_SIDEBAR_LINE,
} from '../presentation/runtimeGateCopy'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { HISTORY_RUNNING_EMPTY } from '../presentation/sidebarHistoryCopy'
import { Icon } from './Icon'
import {
  SidebarRefreshNote,
  type SidebarRefreshNoteModel,
} from './SidebarRefreshNote'
import { SidebarStoreAttention } from './SidebarStoreAttention'
import { ExpandedNavItem } from './sidebarNav'
import { NAV } from './sidebarNavConfig'
import { TaskSection } from './sidebarSections'
import { SidebarListingSkeleton } from './skeleton'

type NavEntry = (typeof NAV)[number]

type Props = {
  readonly gateLine: boolean
  readonly hideSections: boolean
  readonly listingLoading: boolean
  readonly needsYouLoading: boolean
  readonly needsYou: NeedsYouBadge
  readonly navItems: readonly NavEntry[]
  readonly activeRoute: AppRoute
  readonly runningCount: number
  readonly runningRows: readonly SidebarEntry[]
  readonly recentRows: readonly SidebarEntry[]
  readonly showRunningEmpty: boolean
  readonly coverageIncomplete: boolean
  readonly recentHistory: RecentWorkHistoryChrome | null
  readonly recentWorkFocus: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  readonly taskActiveId: TaskId | null
  readonly groupActiveId: ParallelGroupId | null
  readonly onNavigate: (route: AppRoute) => void
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  readonly onRetryOlder: (() => void) | null
  readonly navigationDisabled?: boolean
  readonly storeAttentionVisible?: boolean
  readonly onStoreAttention?: (() => void) | undefined
  /** Work-refresh failure note between nav and Running; null when hidden. */
  readonly refreshNote?: SidebarRefreshNoteModel | null
  /**
   * Settings is open over a runtime gate: "Back to runtime setup" sits in a
   * navigation of its own above the setup line (Design `461e10c`).
   */
  readonly onBackToRuntimeSetup?: (() => void) | null
}

/** Expanded sidebar scroll: gate line, or nav + optional Running/Recent. */
export function SidebarScrollBody({
  gateLine,
  hideSections,
  listingLoading,
  needsYouLoading,
  needsYou,
  navItems,
  activeRoute,
  runningCount,
  runningRows,
  recentRows,
  showRunningEmpty,
  coverageIncomplete,
  recentHistory,
  recentWorkFocus,
  taskActiveId,
  groupActiveId,
  onNavigate,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlder,
  navigationDisabled = false,
  storeAttentionVisible = false,
  onStoreAttention,
  refreshNote = null,
  onBackToRuntimeSetup = null,
}: Props) {
  if (gateLine) {
    return (
      <>
        {onBackToRuntimeSetup !== null ? (
          <nav className="hd-nav" aria-label="Main">
            <button
              type="button"
              className="hd-nav-item"
              onClick={onBackToRuntimeSetup}
            >
              <Icon name="arrow-left" />
              <span className="hd-nav-item__label">
                {RUNTIME_GATE_BACK_LABEL}
              </span>
            </button>
          </nav>
        ) : null}
        <div className="hd-m04-sidebar-gate">{RUNTIME_GATE_SIDEBAR_LINE}</div>
      </>
    )
  }
  return (
    <>
      <nav className="hd-nav" aria-label="Main">
        {storeAttentionVisible && onStoreAttention !== undefined ? (
          <SidebarStoreAttention onOpen={onStoreAttention} />
        ) : null}
        {navItems.map((item) => (
          <ExpandedNavItem
            key={item.id}
            item={item}
            activeRoute={activeRoute}
            needsYou={needsYou}
            needsYouLoading={needsYouLoading}
            onNavigate={onNavigate}
            navigationDisabled={navigationDisabled}
          />
        ))}
      </nav>
      {refreshNote !== null ? (
        <SidebarRefreshNote note={refreshNote} />
      ) : null}
      {hideSections ? null : listingLoading ? (
        <SidebarListingSkeleton />
      ) : (
        <SidebarTaskLists
          runningCount={runningCount}
          runningRows={runningRows}
          recentRows={recentRows}
          showRunningEmpty={showRunningEmpty}
          coverageIncomplete={coverageIncomplete}
          recentHistory={recentHistory}
          recentWorkFocus={recentWorkFocus}
          taskActiveId={taskActiveId}
          groupActiveId={groupActiveId}
          onOpenTask={onOpenTask}
          onOpenParallelGroup={onOpenParallelGroup}
          onUnavailable={onUnavailable}
          onRetryOlder={onRetryOlder}
          navigationDisabled={navigationDisabled}
        />
      )}
    </>
  )
}

function SidebarTaskLists({
  runningCount,
  runningRows,
  recentRows,
  showRunningEmpty,
  coverageIncomplete,
  recentHistory,
  recentWorkFocus,
  taskActiveId,
  groupActiveId,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlder,
  navigationDisabled = false,
}: {
  readonly runningCount: number
  readonly runningRows: readonly SidebarEntry[]
  readonly recentRows: readonly SidebarEntry[]
  readonly showRunningEmpty: boolean
  readonly coverageIncomplete: boolean
  readonly recentHistory: RecentWorkHistoryChrome | null
  readonly recentWorkFocus: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  readonly taskActiveId: TaskId | null
  readonly groupActiveId: ParallelGroupId | null
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  readonly onRetryOlder: (() => void) | null
  readonly navigationDisabled?: boolean
}) {
  return (
    <>
      <TaskSection
        label="Running"
        count={runningCount}
        rows={runningRows}
        emptyLabel={showRunningEmpty ? HISTORY_RUNNING_EMPTY : null}
        showCountZero={showRunningEmpty}
        activeTaskId={taskActiveId}
        activeParallelGroupId={groupActiveId}
        onOpenTask={onOpenTask}
        onOpenParallelGroup={onOpenParallelGroup}
        onUnavailable={onUnavailable}
        navigationDisabled={navigationDisabled}
      />
      <TaskSection
        label="Recent work"
        rows={recentRows}
        done
        coverageIncomplete={coverageIncomplete}
        historyChrome={recentHistory}
        historyFocus={recentWorkFocus}
        programmaticFocus
        activeTaskId={taskActiveId}
        activeParallelGroupId={groupActiveId}
        onOpenTask={onOpenTask}
        onOpenParallelGroup={onOpenParallelGroup}
        onUnavailable={onUnavailable}
        onRetryOlder={onRetryOlder}
        navigationDisabled={navigationDisabled}
      />
    </>
  )
}
