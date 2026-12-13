import type {
  Appearance,
  NeedsYouBadge,
  ParallelGroupId,
  SidebarData,
  SidebarEntry,
  TaskId,
} from '../model'
import type { AppRoute } from '../presentation'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { Icon } from './Icon'
import type { SidebarRefreshNoteModel } from './SidebarRefreshNote'
import { NAV } from './sidebarNavConfig'
import { SidebarScrollBody } from './sidebarScroll'
import { ThemeToggle } from './ThemeToggle'

type NavEntry = (typeof NAV)[number]

type Props = {
  readonly appearance: Appearance
  readonly activeRoute: AppRoute
  readonly inert: boolean
  readonly gateLine: boolean
  readonly hideSections: boolean
  readonly listingLoading: boolean
  readonly needsYouLoading: boolean
  readonly needsYou: NeedsYouBadge
  readonly navItems: readonly NavEntry[]
  readonly runningCount: number
  readonly sidebar: SidebarData | null
  readonly recentRows: readonly SidebarEntry[]
  readonly showRunningEmpty: boolean
  readonly recentHistory: RecentWorkHistoryChrome | null
  readonly recentWorkFocus: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
  readonly taskActiveId: TaskId | null
  readonly groupActiveId: ParallelGroupId | null
  readonly onCollapse: (collapsed: boolean) => void
  readonly onAppearance: (appearance: Appearance) => void
  readonly onNavigate: (route: AppRoute) => void
  readonly onOpenTask: (taskId: TaskId) => void
  readonly onOpenParallelGroup: (groupId: ParallelGroupId) => void
  readonly onUnavailable: (label: string) => void
  readonly onRetryOlder: (() => void) | null
  readonly navigationDisabled?: boolean
  readonly settingsNavigationDisabled?: boolean
  readonly storeAttentionVisible?: boolean
  readonly onStoreAttention?: (() => void) | undefined
  readonly refreshNote?: SidebarRefreshNoteModel | null
  readonly onBackToRuntimeSetup?: (() => void) | null
}

/** Expanded sidebar shell: brand, scroll body, settings foot. */
export function ExpandedSidebar(props: Props) {
  return (
    <aside
      className="hd-sidebar"
      aria-label="Sidebar"
      inert={props.inert || undefined}
    >
      <SidebarBrand onCollapse={props.onCollapse} />
      <div className="hw-sidebar-scroll">
        <SidebarScrollBody
          gateLine={props.gateLine}
          hideSections={props.hideSections}
          listingLoading={props.listingLoading}
          needsYouLoading={props.needsYouLoading}
          needsYou={props.needsYou}
          navItems={props.navItems}
          activeRoute={props.activeRoute}
          runningCount={props.runningCount}
          runningRows={props.sidebar?.running ?? []}
          recentRows={props.recentRows}
          showRunningEmpty={props.showRunningEmpty}
          coverageIncomplete={props.sidebar?.coverageIncomplete ?? false}
          recentHistory={props.recentHistory}
          recentWorkFocus={props.recentWorkFocus}
          taskActiveId={props.taskActiveId}
          groupActiveId={props.groupActiveId}
          onNavigate={props.onNavigate}
          onOpenTask={props.onOpenTask}
          onOpenParallelGroup={props.onOpenParallelGroup}
          onUnavailable={props.onUnavailable}
          onRetryOlder={props.onRetryOlder}
          navigationDisabled={props.navigationDisabled === true}
          storeAttentionVisible={props.storeAttentionVisible === true}
          onStoreAttention={props.onStoreAttention}
          refreshNote={props.refreshNote ?? null}
          onBackToRuntimeSetup={props.onBackToRuntimeSetup ?? null}
        />
      </div>
      <SidebarFoot
        activeRoute={props.activeRoute}
        appearance={props.appearance}
        onNavigate={props.onNavigate}
        onAppearance={props.onAppearance}
        navigationDisabled={props.settingsNavigationDisabled === true}
      />
    </aside>
  )
}

function SidebarBrand({
  onCollapse,
}: {
  readonly onCollapse: (collapsed: boolean) => void
}) {
  return (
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
  )
}

function SidebarFoot({
  activeRoute,
  appearance,
  onNavigate,
  onAppearance,
  navigationDisabled = false,
}: {
  readonly activeRoute: AppRoute
  readonly appearance: Appearance
  readonly onNavigate: (route: AppRoute) => void
  readonly onAppearance: (appearance: Appearance) => void
  readonly navigationDisabled?: boolean
}) {
  return (
    <div className="hd-sidebar__foot">
      <button
        type="button"
        className={
          activeRoute === 'settings' ? 'hd-nav-item is-active' : 'hd-nav-item'
        }
        style={{ flex: 1 }}
        aria-current={activeRoute === 'settings' ? 'page' : undefined}
        aria-disabled={navigationDisabled || undefined}
        onClick={() => {
          if (navigationDisabled) return
          onNavigate('settings')
        }}
      >
        <Icon name="settings" />
        <span className="hd-nav-item__label">Settings</span>
      </button>
      <ThemeToggle appearance={appearance} onChange={onAppearance} />
    </div>
  )
}
