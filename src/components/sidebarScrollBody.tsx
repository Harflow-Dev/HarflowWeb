import {
  recentWorkRows,
  type NeedsYouBadge,
  type ParallelGroupId,
  type SidebarData,
  type TaskId,
} from '../model'
import type { AppRoute } from '../presentation'
import { RUNTIME_GATE_SIDEBAR_LINE } from '../presentation/runtimeGateCopy'
import type { RuntimeGateSidebarMode } from '../presentation/runtimeGateView'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { HISTORY_RUNNING_EMPTY } from '../presentation/sidebarHistoryCopy'
import { ExpandedNavItem } from './sidebarNav'
import type { NavItem } from './sidebarNavConfig'
import { TaskSection } from './sidebarSections'
import { SidebarListingSkeleton } from './skeleton'

type Props = {
  readonly activeRoute: AppRoute
  readonly activeTaskId: TaskId | null
  readonly activeParallelGroupId: ParallelGroupId | null
  readonly sidebar: SidebarData | null
  readonly recentHistory: RecentWorkHistoryChrome | null
  readonly recentWorkFocus: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  readonly listingLoading: boolean
  readonly needsYouLoading: boolean
  readonly needsYou: NeedsYouBadge
  readonly navItems: readonly NavItem[]
  readonly runtimeGateSidebar: RuntimeGateSidebarMode
  readonly onNavigate: (route: AppRoute) => void
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  readonly onRetryOlderRecentWork: (() => void) | null
}

/** Expanded sidebar scroll: gate line, or nav + optional Running/Recent. */
export function SidebarScrollBody({
  activeRoute,
  activeTaskId,
  activeParallelGroupId,
  sidebar,
  recentHistory,
  recentWorkFocus,
  listingLoading,
  needsYouLoading,
  needsYou,
  navItems,
  runtimeGateSidebar,
  onNavigate,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlderRecentWork,
}: Props) {
  if (runtimeGateSidebar === 'gate_line') {
    return (
      <div className="hd-m04-sidebar-gate">{RUNTIME_GATE_SIDEBAR_LINE}</div>
    )
  }
  const hideSections = runtimeGateSidebar === 'nav_only'
  const runningCount = sidebar?.running.length ?? 0
  const recentRows =
    sidebar !== null ? recentWorkRows(sidebar.recentListing) : []
  const showRunningEmpty = recentHistory?.showRunningEmpty === true
  const taskActiveId = activeRoute === 'task' ? activeTaskId : null
  const groupActiveId =
    activeRoute === 'parallel-group' ? activeParallelGroupId : null
  return (
    <>
      <nav className="hd-nav" aria-label="Main">
        {navItems.map((item) => (
          <ExpandedNavItem
            key={item.id}
            item={item}
            activeRoute={activeRoute}
            needsYou={needsYou}
            needsYouLoading={needsYouLoading}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
      {hideSections ? null : listingLoading ? (
        <SidebarListingSkeleton />
      ) : (
        <>
          <TaskSection
            label="Running"
            count={runningCount}
            rows={sidebar?.running ?? []}
            emptyLabel={showRunningEmpty ? HISTORY_RUNNING_EMPTY : null}
            showCountZero={showRunningEmpty}
            activeTaskId={taskActiveId}
            activeParallelGroupId={groupActiveId}
            onOpenTask={onOpenTask}
            onOpenParallelGroup={onOpenParallelGroup}
            onUnavailable={onUnavailable}
          />
          <TaskSection
            label="Recent work"
            rows={recentRows}
            done
            coverageIncomplete={sidebar?.coverageIncomplete ?? false}
            historyChrome={recentHistory}
            historyFocus={recentWorkFocus}
            programmaticFocus
            activeTaskId={taskActiveId}
            activeParallelGroupId={groupActiveId}
            onOpenTask={onOpenTask}
            onOpenParallelGroup={onOpenParallelGroup}
            onUnavailable={onUnavailable}
            onRetryOlder={onRetryOlderRecentWork}
          />
        </>
      )}
    </>
  )
}
