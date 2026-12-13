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
import type { SidebarRefreshNoteModel } from './SidebarRefreshNote'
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
  /** Mapped Recent work chrome (note / retry); null when idle. */
  readonly recentHistory?: RecentWorkHistoryChrome | null
  /** One-shot focus target after Retry transitions. */
  readonly recentWorkFocus?: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  /** Design `sidebar/loading` / cold-start listing: rows and Needs you count. */
  readonly listingLoading?: boolean
  /** Needs you observation is still loading: count slot is a placeholder. */
  readonly needsYouLoading?: boolean
  readonly needsYou: NeedsYouBadge
  readonly onCollapse: (collapsed: boolean) => void
  readonly onAppearance: (appearance: Appearance) => void
  readonly onNavigate: (route: AppRoute) => void
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  /** Explicit Retry older work for the Recent work listing. */
  readonly onRetryOlderRecentWork?: () => void
  /** A modal dialog covers the app: the sidebar takes no focus or input. */
  readonly inert?: boolean
  /** Capability `task-pending-launch.v1` is reported. */
  readonly showPendingLaunches?: boolean
  /** Managed-runtime gate sidebar chrome (Design harness-runtime/*). */
  readonly runtimeGateSidebar?: RuntimeGateSidebarMode
  /** Nav items and task rows ignored under a gate (aria-disabled). */
  readonly navigationDisabled?: boolean
  /**
   * Footer / rail Settings ignored under a runtime gate. Stays enabled under
   * the store gate so Settings can open over it.
   */
  readonly settingsNavigationDisabled?: boolean
  /** First main-nav attention item for an unusable task store. */
  readonly storeAttentionVisible?: boolean
  readonly onStoreAttention?: (() => void) | undefined
  /** Work-refresh failure note; not drawn on the collapsed rail. */
  readonly refreshNote?: SidebarRefreshNoteModel | null
  /**
   * Settings is open over a runtime gate: the sidebar's back item, and the
   * rail's alert item in its link form, close it (Design `461e10c`).
   */
  readonly onBackToRuntimeSetup?: (() => void) | null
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
  navigationDisabled = false,
  settingsNavigationDisabled = false,
  storeAttentionVisible = false,
  onStoreAttention,
  refreshNote = null,
  onBackToRuntimeSetup = null,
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
        runtimeGateSidebar={runtimeGateSidebar}
        navigationDisabled={navigationDisabled}
        settingsNavigationDisabled={settingsNavigationDisabled}
        onBackToRuntimeSetup={onBackToRuntimeSetup}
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
      navigationDisabled={navigationDisabled}
      settingsNavigationDisabled={settingsNavigationDisabled}
      storeAttentionVisible={storeAttentionVisible}
      onStoreAttention={onStoreAttention}
      refreshNote={refreshNote}
      onBackToRuntimeSetup={onBackToRuntimeSetup}
    />
  )
}
