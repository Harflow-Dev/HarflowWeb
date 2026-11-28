import { useEffect, useRef } from 'react'
import type { ParallelGroupId, SidebarData, TaskId } from '../model'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import { TaskRow } from './sidebarTaskRow'

type HistoryFocus = {
  readonly focus: RecentWorkUiCue['focus']
  readonly nonce: number
}

function HistoryNote({
  chrome,
  onRetryOlder,
  focusRequest,
}: {
  chrome: RecentWorkHistoryChrome
  onRetryOlder: (() => void) | null
  focusRequest: HistoryFocus | null
}) {
  const noteRef = useRef<HTMLDivElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const appliedNonce = useRef<number | null>(null)
  useEffect(() => {
    if (focusRequest === null) return
    if (appliedNonce.current === focusRequest.nonce) return
    if (focusRequest.focus === 'note') {
      appliedNonce.current = focusRequest.nonce
      noteRef.current?.focus()
    }
    if (focusRequest.focus === 'retry') {
      appliedNonce.current = focusRequest.nonce
      retryRef.current?.focus()
    }
  }, [focusRequest])
  if (chrome.note === null) return null
  return (
    <div
      ref={noteRef}
      tabIndex={-1}
      className="hd-m04-history-note caption"
    >
      {chrome.note}
      {chrome.showRetry ? (
        <button
          ref={retryRef}
          type="button"
          className="hd-btn hd-btn--secondary hd-btn--sm"
          onClick={() => onRetryOlder?.()}
        >
          {chrome.retryLabel}
        </button>
      ) : null}
    </div>
  )
}

export function TaskSection({
  label,
  count,
  rows,
  done = false,
  coverageIncomplete = false,
  emptyLabel = null,
  showCountZero = false,
  historyChrome = null,
  historyFocus = null,
  programmaticFocus = false,
  activeTaskId = null,
  activeParallelGroupId = null,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlder = null,
  navigationDisabled = false,
}: {
  label: string
  count?: number
  rows: SidebarData['running']
  done?: boolean
  coverageIncomplete?: boolean
  emptyLabel?: string | null
  showCountZero?: boolean
  historyChrome?: RecentWorkHistoryChrome | null
  historyFocus?: HistoryFocus | null
  /** Keep tabIndex=-1 so programmatic focus survives cue clear (Recent work). */
  programmaticFocus?: boolean
  activeTaskId?: TaskId | null
  activeParallelGroupId?: ParallelGroupId | null
  onOpenTask: (taskId: TaskId) => void
  onOpenParallelGroup: (groupId: ParallelGroupId) => void
  onUnavailable: (label: string) => void
  onRetryOlder?: (() => void) | null
  navigationDisabled?: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const appliedNonce = useRef<number | null>(null)
  useEffect(() => {
    if (historyFocus === null) return
    if (appliedNonce.current === historyFocus.nonce) return
    const target = historyFocus.focus
    if (target === 'section') {
      appliedNonce.current = historyFocus.nonce
      sectionRef.current?.focus()
      return
    }
    if (typeof target === 'string') return
    if (!('rowId' in target)) return
    appliedNonce.current = historyFocus.nonce
    const node = listRef.current?.querySelector(
      `[data-history-row-id="${CSS.escape(target.rowId)}"]`,
    )
    if (node instanceof HTMLElement) node.focus()
  }, [historyFocus])
  const showCount =
    count !== undefined && (count > 0 || (showCountZero && count === 0))
  return (
    <section
      ref={sectionRef}
      className="hd-section"
      aria-label={label}
      tabIndex={
        programmaticFocus || historyChrome !== null ? -1 : undefined
      }
    >
      <div className="hd-section__head">
        {label}{' '}
        {showCount ? <span className="hd-section__count">{count}</span> : null}
      </div>
      <div ref={listRef} className="hd-section__list">
        {rows.length === 0 && emptyLabel !== null ? emptyLabel : null}
        {rows.map((row) => {
          const groupId = row.mappedParallelGroupId
          const taskId = row.mappedTaskId
          const groupActive =
            groupId !== null && groupId === activeParallelGroupId
          const taskActive =
            groupId === null && taskId !== null && taskId === activeTaskId
          return (
            <TaskRow
              key={row.id}
              row={row}
              done={done}
              active={groupActive || taskActive}
              onOpenTask={onOpenTask}
              onOpenParallelGroup={onOpenParallelGroup}
              onUnavailable={onUnavailable}
              navigationDisabled={navigationDisabled}
            />
          )
        })}
        {coverageIncomplete ? (
          <div className="hd-sidebar__more" role="status">
            Incomplete coverage
          </div>
        ) : null}
        {historyChrome !== null ? (
          <HistoryNote
            chrome={historyChrome}
            onRetryOlder={onRetryOlder}
            focusRequest={
              historyFocus?.focus === 'note' || historyFocus?.focus === 'retry'
                ? historyFocus
                : null
            }
          />
        ) : null}
      </div>
    </section>
  )
}
