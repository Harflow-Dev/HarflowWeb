import type { WorkflowRunObservation } from '../model'
import { workflowRunTopbarView, type WorkflowRunTopbarView } from '../presentation/workflowRunTopbar'
import type { WorkflowRunViewMode } from '../presentation'
import { Icon } from './Icon'
import { TopbarConnection } from './TopbarConnection'
import { TopbarMeta } from './TopbarMeta'
import { WorkflowRunPaneToggle } from './WorkflowRunPaneToggle'
import { WorkflowRunViewToggle } from './WorkflowRunViewToggle'
import { RUN_UNAVAILABLE_ID } from './workflowRunUnavailable'

type Props = {
  readonly run: WorkflowRunObservation
  readonly activeView: WorkflowRunViewMode
  readonly parallelAvailable: boolean
  readonly onViewMode?: (mode: WorkflowRunViewMode) => void
  /** The run pane toggle, where the run pane is the right pane. */
  readonly paneToggle?: { readonly open: boolean; readonly onToggle: (open: boolean) => void } | null
}

const RESUME_REASON_ID = 'workflow-run-resume-reason'

/** Run top bar. Pause, Resume and Cancel run stay disabled in the mock. */
export function WorkflowRunTopbar({
  run,
  activeView,
  parallelAvailable,
  onViewMode,
  paneToggle = null,
}: Props) {
  const view = workflowRunTopbarView(run)
  return (
    <div className="hd-topbar">
      <span className="hd-topbar__title">{run.title}</span>
      <Badge badge={view.badge} label={view.label} />
      <TopbarMeta>{run.progressLabel}</TopbarMeta>
      <span className="hd-topbar__spacer" />
      <WorkflowRunViewToggle
        activeView={activeView}
        parallelAvailable={parallelAvailable}
        onViewMode={(mode) => onViewMode?.(mode)}
      />
      {view.primary === 'pause' ? <DisabledBar label="Pause" icon="pause" /> : null}
      {view.primary === 'resume' ? (
        <DisabledBar
          label="Resume"
          icon="play"
          describedBy={view.resumeReason ? RESUME_REASON_ID : RUN_UNAVAILABLE_ID}
        />
      ) : null}
      {view.resumeReason ? (
        <span id={RESUME_REASON_ID} className="hd-sr">
          {view.resumeReason}
        </span>
      ) : null}
      {view.cancel ? <DisabledBar label="Cancel run" /> : null}
      {paneToggle ? (
        <WorkflowRunPaneToggle open={paneToggle.open} onToggle={paneToggle.onToggle} />
      ) : null}
      <TopbarConnection />
    </div>
  )
}

function Badge({ badge, label }: { readonly badge: WorkflowRunTopbarView['badge']; readonly label: string }) {
  if (badge === 'done') {
    return (
      <span className="hd-badge hd-badge--done">
        <Icon name="check" />
        {label}
      </span>
    )
  }
  if (badge === 'cancelled') {
    return (
      <span className="hd-badge">
        <Icon name="stop" />
        {label}
      </span>
    )
  }
  if (badge === 'cancelling') {
    return (
      <span className="hd-badge hd-badge--running">
        <span className="hd-badge__spin" aria-hidden="true" />
        {label}
      </span>
    )
  }
  if (badge === 'paused') {
    return (
      <span className="hd-badge hd-badge--warning">
        <Icon name="pause" size="sm" />
        {label}
      </span>
    )
  }
  return (
    <span className="hd-badge hd-badge--attention">
      <Icon name="hand" size="sm" />
      {label}
    </span>
  )
}

function DisabledBar({
  label,
  icon,
  describedBy = RUN_UNAVAILABLE_ID,
}: {
  readonly label: string
  readonly icon?: 'pause' | 'play'
  readonly describedBy?: string
}) {
  return (
    <button
      type="button"
      className="hd-btn hd-btn--ghost"
      disabled
      aria-disabled="true"
      aria-describedby={describedBy}
      style={{ opacity: 0.45, cursor: 'default' }}
    >
      {icon ? <Icon name={icon} size="sm" /> : null}
      {label}
    </button>
  )
}
