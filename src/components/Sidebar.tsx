import {
  recentWorkRows,
  type Appearance,
  type NeedsYouBadge,
  type ParallelGroupId,
  type SidebarData,
  type TaskId,
} from '../model'
import type { AppRoute } from '../presentation'
import type { RuntimeGateSidebarMode } from '../presentation/runtimeGateView'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { ExpandedSidebar } from './sidebarExpanded'
import { CollapsedRail } from './sidebarNav'
import { NAV } from './sidebarNavConfig'

type Props = {
  readonly collapsed: boolean
  readonly appearance: Appearance
  readonly activeRoute: AppRoute
  readonly activeTaskId: TaskId | null
  readonly activeParallelGroupId: ParallelGroupId | null
  readonly sidebar: SidebarData | null
  readonly recentHistory?: RecentWorkHistoryChrome | null
  readonly recentWorkFocus?: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  readonly listingLoading?: boolean
  readonly needsYouLoading?: boolean
  readonly needsYou: NeedsYouBadge
  readonly onCollapse: (collapsed: boolean) => void
  readonly onAppearance: (appearance: Appearance) => void
  readonly onNavigate: (route: AppRoute) => void
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  readonly onRetryOlderRecentWork?: () => void
  readonly inert?: boolean
  readonly showPendingLaunches?: boolean
  readonly runtimeGateSidebar?: RuntimeGateSidebarMode
}

export function Sidebar({
  collapsed,
  appearance,
  activeRoute,
  activeTaskId,
  activeParallelGroupId,
  sidebar,
  recentHistory = null,
  recentWorkFocus = null,
  listingLoading = false,
  needsYouLoading = false,
  needsYou,
  onCollapse,
  onAppearance,
  onNavigate,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlderRecentWork,
  inert = false,
  showPendingLaunches = false,
  runtimeGateSidebar = 'hidden',
}: Props) {
  const runningCount = sidebar?.running.length ?? 0
  const recentRows =
    sidebar !== null ? recentWorkRows(sidebar.recentListing) : []
  const showRunningEmpty = recentHistory?.showRunningEmpty === true
  const taskActiveId = activeRoute === 'task' ? activeTaskId : null
  const groupActiveId =
    activeRoute === 'parallel-group' ? activeParallelGroupId : null
  const navItems = showPendingLaunches
    ? NAV
    : NAV.filter((item) => item.id !== 'pending-launches')
  const gateLine = runtimeGateSidebar === 'gate_line'
  const hideSections = gateLine || runtimeGateSidebar === 'nav_only'

  if (collapsed) {
    return (
      <CollapsedRail
        appearance={appearance}
        activeRoute={activeRoute}
        runningCount={listingLoading ? 0 : runningCount}
        needsYou={needsYou}
        onCollapse={onCollapse}
        onAppearance={onAppearance}
        onNavigate={onNavigate}
        inert={inert}
        navItems={navItems}
      />
    )
  }

  return (
    <ExpandedSidebar
      appearance={appearance}
      activeRoute={activeRoute}
      inert={inert}
      gateLine={gateLine}
      hideSections={hideSections}
      listingLoading={listingLoading}
      needsYouLoading={needsYouLoading}
      needsYou={needsYou}
      navItems={navItems}
      runningCount={runningCount}
      sidebar={sidebar}
      recentRows={recentRows}
      showRunningEmpty={showRunningEmpty}
      recentHistory={recentHistory}
      recentWorkFocus={recentWorkFocus}
      taskActiveId={taskActiveId}
      groupActiveId={groupActiveId}
      onCollapse={onCollapse}
      onAppearance={onAppearance}
      onNavigate={onNavigate}
      onOpenTask={onOpenTask}
      onOpenParallelGroup={onOpenParallelGroup}
      onUnavailable={onUnavailable}
      onRetryOlder={onRetryOlderRecentWork ?? null}
    />
  )
}
