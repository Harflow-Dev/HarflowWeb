import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import { TASK_ARTIFACTS_UNAVAILABLE_ID } from './taskUnavailable'

/** Ids tying the tablist to the pane body it controls. */
export const TASK_PANE_ASIDE_ID = 'task-details-pane'
export const TASK_PANE_PANEL_ID = 'task-pane-panel'
export const TASK_PANE_CHANGES_TAB_ID = 'task-pane-tab-changes'
export const TASK_PANE_EVENTS_TAB_ID = 'task-pane-tab-events'
export const TASK_PANE_ARTIFACTS_TAB_ID = 'task-pane-tab-artifacts'

type Props = {
  readonly changesCount: string | null
  /** Registered references once a page was read; null draws no count. */
  readonly artifactsCount?: string | null
  /**
   * False keeps Artifacts unavailable: a task whose status was not read
   * reaches the provisional status-unavailable pane, which is not built.
   */
  readonly artifactsEnabled?: boolean
  readonly activeTab?: 'changes' | 'events' | 'artifacts'
  readonly onSelectTab: (tab: 'changes' | 'events' | 'artifacts') => void
  readonly onClosePane: () => void
  readonly onUnavailable: (label: string) => void
}

type TabKey = 'changes' | 'artifacts' | 'events'
const ORDER: readonly TabKey[] = ['changes', 'artifacts', 'events']

/**
 * Changes / Artifacts / Events tablist plus Close, matching design paneHtml.
 * Roving tabindex over every tab: Left/Right wrap and Home/End jump.
 * Artifacts stay unavailable while the task status is unread.
 */
export function TaskPaneTabs({
  changesCount,
  artifactsCount = null,
  artifactsEnabled = false,
  activeTab = 'changes',
  onSelectTab,
  onClosePane,
  onUnavailable,
}: Props) {
  const refs = useRef<Record<TabKey, HTMLButtonElement | null>>({
    changes: null,
    artifacts: null,
    events: null,
  })
  const [focused, setFocused] = useState<TabKey>(activeTab)
  const tablist = useRef<HTMLDivElement | null>(null)

  // The active tab changed (click, seed, session): the tab stop follows it
  // unless focus is inside the tablist, where roving focus owns the stop.
  useEffect(() => {
    if (!tablist.current?.contains(document.activeElement)) {
      setFocused(activeTab)
    }
  }, [activeTab])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (
      (event.key === 'Enter' || event.key === ' ') &&
      (focused !== 'artifacts' || artifactsEnabled)
    ) {
      event.preventDefault()
      onSelectTab(focused)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (focused === 'artifacts') {
        event.preventDefault()
        onUnavailable('Artifacts')
      }
      return
    }
    const target = nextTab(event.key, ORDER.indexOf(focused), ORDER.length)
    if (target === null) return
    event.preventDefault()
    const next = ORDER[target]
    if (next !== undefined) refs.current[next]?.focus()
  }

  const tabProps = (key: TabKey) => ({
    ref: (el: HTMLButtonElement | null) => {
      refs.current[key] = el
    },
    role: 'tab' as const,
    type: 'button' as const,
    tabIndex: focused === key ? 0 : -1,
    onFocus: () => setFocused(key),
  })

  const eventsSelected = activeTab === 'events'

  return (
    <div className="hd-pane__head">
      <div
        ref={tablist}
        className="hd-tabs"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        <button
          {...tabProps('changes')}
          id={TASK_PANE_CHANGES_TAB_ID}
          aria-selected={activeTab === 'changes' ? 'true' : 'false'}
          aria-controls={TASK_PANE_PANEL_ID}
          className={
            activeTab === 'changes' ? 'hd-tab is-active' : 'hd-tab'
          }
          onClick={() => onSelectTab('changes')}
        >
          Changes
          {changesCount !== null ? (
            <>
              {' '}
              <span className="hd-tab__count">{changesCount}</span>
            </>
          ) : null}
        </button>
        {artifactsEnabled ? (
          <button
            {...tabProps('artifacts')}
            id={TASK_PANE_ARTIFACTS_TAB_ID}
            aria-selected={activeTab === 'artifacts' ? 'true' : 'false'}
            aria-controls={TASK_PANE_PANEL_ID}
            className={
              activeTab === 'artifacts' ? 'hd-tab is-active' : 'hd-tab'
            }
            onClick={() => onSelectTab('artifacts')}
          >
            Artifacts
            {artifactsCount !== null ? (
              <>
                {' '}
                <span className="hd-tab__count">{artifactsCount}</span>
              </>
            ) : null}
          </button>
        ) : (
          <button
            {...tabProps('artifacts')}
            aria-selected="false"
            aria-disabled="true"
            className="hd-tab is-disabled"
            aria-describedby={TASK_ARTIFACTS_UNAVAILABLE_ID}
            onClick={() => onUnavailable('Artifacts')}
          >
            Artifacts
          </button>
        )}
        <button
          {...tabProps('events')}
          id={TASK_PANE_EVENTS_TAB_ID}
          aria-selected={eventsSelected ? 'true' : 'false'}
          aria-controls={TASK_PANE_PANEL_ID}
          className={eventsSelected ? 'hd-tab is-active' : 'hd-tab'}
          onClick={() => onSelectTab('events')}
        >
          Events
        </button>
      </div>
      <span className="hd-topbar__spacer" />
      <button
        type="button"
        className="hd-btn hd-btn--icon hd-btn--sm"
        aria-label="Close right pane"
        onClick={onClosePane}
      >
        <Icon name="x" />
      </button>
    </div>
  )
}

/** Index of the enabled tab a key moves focus to, or null for other keys. */
function nextTab(key: string, index: number, count: number): number | null {
  if (key === 'ArrowRight') return (index + 1) % count
  if (key === 'ArrowLeft') return (index - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}
