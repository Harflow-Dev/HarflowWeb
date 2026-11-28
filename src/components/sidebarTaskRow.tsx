import type { ParallelGroupId, SidebarData, TaskId } from '../model'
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

export function TaskRow({
  row,
  done,
  active,
  onOpenTask,
  onOpenParallelGroup,
  onUnavailable,
  navigationDisabled = false,
}: {
  row: SidebarRow
  done: boolean
  active: boolean
  onOpenTask: (taskId: TaskId) => void
  onOpenParallelGroup: (groupId: ParallelGroupId) => void
  onUnavailable: (label: string) => void
  navigationDisabled?: boolean
}) {
  const groupId = row.mappedParallelGroupId
  const taskId = row.mappedTaskId
  const className = rowClassName(done, active)
  if (groupId !== null) {
    return (
      <button
        type="button"
        className={className}
        data-history-row-id={row.id}
        aria-current={active ? 'page' : undefined}
        aria-disabled={navigationDisabled || undefined}
        onClick={() => {
          if (navigationDisabled) return
          onOpenParallelGroup(groupId)
        }}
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
        data-history-row-id={row.id}
        aria-current={active ? 'page' : undefined}
        aria-disabled={navigationDisabled || undefined}
        onClick={() => {
          if (navigationDisabled) return
          onOpenTask(taskId)
        }}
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
      data-history-row-id={row.id}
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
