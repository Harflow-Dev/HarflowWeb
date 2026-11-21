import type { ParallelGroupId, SidebarData, TaskId } from '../model'
import type { RecentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import { Glyph } from './Glyph'

type SidebarRow = SidebarData['running'][number]

function glyphLabel(glyph: SidebarRow['glyph']): string {
  switch (glyph) {
    case 'running':
      return 'Running'
    case 'parallel':
      return 'Parallel group, running'
    case 'attention':
      return 'Needs you'
    case 'done':
      return 'Done'
    case 'failed':
      return 'Failed'
    case 'cancelled':
      return 'Cancelled'
    case 'workflow':
      return 'Workflow'
    default:
      return 'Task'
  }
}

function rowClassName(done: boolean, active: boolean): string {
  if (active) {
    return done ? 'hd-task-row hd-task-row--done is-active' : 'hd-task-row is-active'
  }
  return done ? 'hd-task-row hd-task-row--done' : 'hd-task-row'
}

function TaskRow({
  row,
  done,
  active,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
}: {
  row: SidebarRow
  done: boolean
  active: boolean
  onOpenTask: (taskId: TaskId) => void
  onOpenParallelGroup: (groupId: ParallelGroupId) => void
  onUnavailable: (label: string) => void
}) {
  const groupId = row.mappedParallelGroupId
  const taskId = row.mappedTaskId
  const className = rowClassName(done, active)
  if (groupId !== null) {
    return (
      <button
        type="button"
        className={className}
        aria-current={active ? 'page' : undefined}
        onClick={() => onOpenParallelGroup(groupId)}
      >
        <Glyph glyph={row.glyph} label={glyphLabel(row.glyph)} />
        <span className="hd-task-row__title">{row.title}</span>
        <span className="hd-task-row__meta">{row.meta}</span>
      </button>
    )
  }
  if (taskId !== null) {
    return (
      <button
        type="button"
        className={className}
        aria-current={active ? 'page' : undefined}
        onClick={() => onOpenTask(taskId)}
      >
        <Glyph glyph={row.glyph} label={glyphLabel(row.glyph)} />
        <span className="hd-task-row__title">{row.title}</span>
        <span className="hd-task-row__meta">{row.meta}</span>
      </button>
    )
  }
  return (
    <button
      type="button"
      className={rowClassName(done, false)}
      title="Unavailable in this slice"
      aria-label={`${row.title} (unavailable in this slice)`}
      onClick={() => onUnavailable(row.title)}
    >
      <Glyph glyph={row.glyph} label={glyphLabel(row.glyph)} />
      <span className="hd-task-row__title" aria-hidden="true">
        {row.title}
      </span>
      <span className="hd-task-row__meta" aria-hidden="true">
        {row.meta}
      </span>
    </button>
  )
}

function HistoryNote({
  chrome,
  onRetryOlder,
}: {
  chrome: RecentWorkHistoryChrome
  onRetryOlder: (() => void) | null
}) {
  if (chrome.note === null) return null
  return (
    <div className="hd-m04-history-note caption">
      {chrome.note}
      {chrome.showRetry ? (
        <button
          type="button"
          className="hd-btn hd-btn--secondary hd-btn--sm"
          disabled={chrome.retryDisabled}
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
  activeTaskId = null,
  activeParallelGroupId = null,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  onRetryOlder = null,
}: {
  label: string
  count?: number
  rows: SidebarData['running']
  done?: boolean
  coverageIncomplete?: boolean
  emptyLabel?: string | null
  showCountZero?: boolean
  historyChrome?: RecentWorkHistoryChrome | null
  activeTaskId?: TaskId | null
  activeParallelGroupId?: ParallelGroupId | null
  onOpenTask: (taskId: TaskId) => void
  onOpenParallelGroup: (groupId: ParallelGroupId) => void
  onUnavailable: (label: string) => void
  onRetryOlder?: (() => void) | null
}) {
  const showCount =
    count !== undefined && (count > 0 || (showCountZero && count === 0))
  return (
    <section className="hd-section" aria-label={label}>
      <div className="hd-section__head">
        {label}{' '}
        {showCount ? <span className="hd-section__count">{count}</span> : null}
      </div>
      <div className="hd-section__list">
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
            />
          )
        })}
        {coverageIncomplete ? (
          <div className="hd-sidebar__more" role="status">
            Incomplete coverage
          </div>
        ) : null}
        {historyChrome !== null ? (
          <HistoryNote chrome={historyChrome} onRetryOlder={onRetryOlder} />
        ) : null}
      </div>
    </section>
  )
}
