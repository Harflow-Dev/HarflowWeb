import type { Appearance, NeedsYouBadge } from '../model'
import type { AppRoute } from '../presentation'
import {
  RUNTIME_GATE_BACK_LABEL,
  RUNTIME_GATE_SIDEBAR_LINE,
} from '../presentation/runtimeGateCopy'
import type { RuntimeGateSidebarMode } from '../presentation/runtimeGateView'
import { Icon } from './Icon'
import { NAV, isAppRoute } from './sidebarNavConfig'
import { SidebarCountSkeleton } from './skeleton'
import { ThemeToggle } from './ThemeToggle'

function needsYouVisible(
  badge: NeedsYouBadge,
): badge is Extract<NeedsYouBadge, { kind: 'count' | 'partial' }> {
  return badge.kind === 'count' || badge.kind === 'partial'
}

function needsYouRailName(badge: NeedsYouBadge): string {
  if (badge.kind === 'count') return `Needs you, ${badge.count} waiting`
  if (badge.kind === 'partial') {
    return `Needs you, ${badge.knownCount} known, coverage incomplete`
  }
  return 'Needs you'
}

function NeedsYouMarks({ badge }: { readonly badge: NeedsYouBadge }) {
  if (!needsYouVisible(badge)) return null
  const label = badge.kind === 'count' ? String(badge.count) : `${badge.knownCount}+`
  return (
    <>
      <span className="hd-dot" aria-hidden="true" />
      <span className="hd-nav-item__count">{label}</span>
      {badge.kind === 'partial' ? (
        <span className="hd-sr">coverage incomplete</span>
      ) : null}
    </>
  )
}

export function ExpandedNavItem({
  item,
  activeRoute,
  needsYou,
  needsYouLoading = false,
  onNavigate,
  navigationDisabled = false,
}: {
  item: (typeof NAV)[number]
  activeRoute: AppRoute
  needsYou: NeedsYouBadge
  needsYouLoading?: boolean
  onNavigate: (route: AppRoute) => void
  navigationDisabled?: boolean
}) {
  const active = isAppRoute(item.id) && item.id === activeRoute
  const body = (
    <>
      <Icon name={item.icon} />
      <span className="hd-nav-item__label">{item.label}</span>
      {item.id === 'needs-you' ? (
        needsYouLoading ? (
          <SidebarCountSkeleton />
        ) : (
          <NeedsYouMarks badge={needsYou} />
        )
      ) : null}
      {item.kbd ? <span className="hd-kbd">{item.kbd}</span> : null}
    </>
  )
  if (active) {
    return (
      <button
        type="button"
        className="hd-nav-item is-active"
        aria-current="page"
        aria-disabled={navigationDisabled || undefined}
        onClick={() => {
          if (navigationDisabled) return
          onNavigate(item.id)
        }}
      >
        {body}
      </button>
    )
  }
  if (!isAppRoute(item.id)) return null
  return (
    <button
      type="button"
      className="hd-nav-item"
      aria-disabled={navigationDisabled || undefined}
      onClick={() => {
        if (navigationDisabled) return
        onNavigate(item.id)
      }}
    >
      {body}
    </button>
  )
}

export function CollapsedRail({
  appearance,
  activeRoute,
  runningCount,
  needsYou,
  onCollapse,
  onAppearance,
  onNavigate,
  inert,
  navItems = NAV,
  runtimeGateSidebar = 'hidden',
  navigationDisabled = false,
  settingsNavigationDisabled = false,
  onBackToRuntimeSetup = null,
}: {
  appearance: Appearance
  activeRoute: AppRoute
  runningCount: number
  needsYou: NeedsYouBadge
  onCollapse: (collapsed: boolean) => void
  onAppearance: (appearance: Appearance) => void
  onNavigate: (route: AppRoute) => void
  inert?: boolean
  navItems?: typeof NAV
  /**
   * When gate_line, the nav items and the Running count give way to one
   * static alert item for the setup line (Design `461e10c`,
   * harness-runtime/install-required-rail).
   */
  runtimeGateSidebar?: RuntimeGateSidebarMode
  navigationDisabled?: boolean
  settingsNavigationDisabled?: boolean
  /** Settings is open over the gate: the alert item becomes the back link. */
  onBackToRuntimeSetup?: (() => void) | null
}) {
  const gateLine = runtimeGateSidebar === 'gate_line'
  return (
    <aside className="hd-rail" aria-label="Sidebar" inert={inert || undefined}>
      <div className="hd-rail__top">
        <button
          type="button"
          className="hd-rail-item"
          aria-label="Expand sidebar"
          title="Expand sidebar"
          onClick={() => onCollapse(false)}
        >
          <span className="hd-brand__mark" aria-hidden="true" />
        </button>
      </div>
      {gateLine ? (
        <RailGateItem onBack={onBackToRuntimeSetup} />
      ) : (
        navItems.map((item) => {
          if (!isAppRoute(item.id)) return null
          const route = item.id
          const active = route === activeRoute
          const name =
            item.id === 'needs-you' ? needsYouRailName(needsYou) : item.label
          return (
            <button
              key={item.id}
              type="button"
              className={active ? 'hd-rail-item is-active' : 'hd-rail-item'}
              aria-label={name}
              aria-current={active ? 'page' : undefined}
              aria-disabled={navigationDisabled || undefined}
              title={name}
              onClick={() => {
                if (navigationDisabled) return
                onNavigate(route)
              }}
            >
              <Icon name={item.icon} />
              {item.id === 'new-task' && runningCount > 0 ? (
                <span
                  className="hd-rail-item__badge"
                  aria-label={`${runningCount} running`}
                >
                  {runningCount}
                </span>
              ) : null}
              {item.id === 'needs-you' && needsYouVisible(needsYou) ? (
                <span className="hd-dot" aria-hidden="true" />
              ) : null}
            </button>
          )
        })
      )}
      <span className="hd-rail__spacer" />
      <ThemeToggle appearance={appearance} onChange={onAppearance} compact />
      {/* Settings stays in the gated rail (owner answer (b), 2026-12-13). */}
      <button
        type="button"
        className={
          activeRoute === 'settings' ? 'hd-rail-item is-active' : 'hd-rail-item'
        }
        aria-label="Settings"
        aria-current={activeRoute === 'settings' ? 'page' : undefined}
        aria-disabled={settingsNavigationDisabled || undefined}
        title="Settings"
        onClick={() => {
          if (settingsNavigationDisabled) return
          onNavigate('settings')
        }}
      >
        <Icon name="settings" />
      </button>
    </aside>
  )
}

/**
 * The setup line in rail form: a static indicator (an image labelled with the
 * line), or, while Settings is open over the gate, a link back to the gate.
 */
function RailGateItem({ onBack }: { readonly onBack: (() => void) | null }) {
  if (onBack !== null) {
    return (
      <button
        type="button"
        className="hd-rail-item"
        aria-label={RUNTIME_GATE_BACK_LABEL}
        title={RUNTIME_GATE_BACK_LABEL}
        onClick={onBack}
      >
        <Icon name="arrow-left" />
      </button>
    )
  }
  return (
    <span
      className="hd-rail-item hd-rail-item--static is-active"
      role="img"
      aria-label={RUNTIME_GATE_SIDEBAR_LINE}
      title={RUNTIME_GATE_SIDEBAR_LINE}
    >
      <Icon name="alert" />
    </span>
  )
}
