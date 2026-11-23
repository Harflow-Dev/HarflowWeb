import {
  recentWorkRows,
  type Appearance,
  type NeedsYouBadge,
  type ParallelGroupId,
  type SidebarData,
  type TaskId,
} from '../model'
import type { AppRoute } from '../presentation'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { HISTORY_RUNNING_EMPTY } from '../presentation/sidebarHistoryCopy'
import { Icon } from './Icon'
import { CollapsedRail, ExpandedNavItem } from './sidebarNav'
import { NAV } from './sidebarNavConfig'
import { TaskSection } from './sidebarSections'
import { SidebarListingSkeleton } from './skeleton'
import { ThemeToggle } from './ThemeToggle'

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
    <aside
      className="hd-sidebar"
      aria-label="Sidebar"
      inert={inert || undefined}
    >
      <div className="hd-sidebar__top">
        <span className="hd-brand">
          <span className="hd-brand__mark" aria-hidden="true" />
          Harflow
        </span>
        <button
          type="button"
          className="hd-btn hd-btn--icon hd-btn--sm"
          aria-label="Collapse sidebar"
          onClick={() => onCollapse(true)}
        >
          <Icon name="sidebar" />
        </button>
      </div>
      <div className="hw-sidebar-scroll">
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
        {listingLoading ? (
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
              onRetryOlder={onRetryOlderRecentWork ?? null}
            />
          </>
        )}
      </div>
      <div className="hd-sidebar__foot">
        <button
          type="button"
          className={
            activeRoute === 'settings'
              ? 'hd-nav-item is-active'
              : 'hd-nav-item'
          }
          style={{ flex: 1 }}
          aria-current={activeRoute === 'settings' ? 'page' : undefined}
          onClick={() => onNavigate('settings')}
        >
          <Icon name="settings" />
          <span className="hd-nav-item__label">Settings</span>
        </button>
        <ThemeToggle appearance={appearance} onChange={onAppearance} />
      </div>
    </aside>
  )
}
