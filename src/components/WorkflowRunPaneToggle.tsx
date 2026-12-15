import { Icon } from './Icon'
import { WORKFLOW_RUN_PANE_ID } from './WorkflowRunPane'

type Props = {
  readonly open: boolean
  readonly onToggle: (open: boolean) => void
}

/**
 * Run pane toggle at the right end of the run top bar. New behaviour the
 * owner chose on 2026-11-20 (the Mac run view cannot hide its sidebar); it
 * reuses the task screen's right pane control and labels.
 */
export function WorkflowRunPaneToggle({ open, onToggle }: Props) {
  const label = open ? 'Hide right pane' : 'Show right pane'
  return (
    <button
      type="button"
      className={`hd-btn hd-btn--icon hd-btn--sm hd-rq-toggle${open ? ' is-active' : ''}`}
      aria-label={label}
      title={label}
      aria-expanded={open}
      {...(open ? { 'aria-controls': WORKFLOW_RUN_PANE_ID } : {})}
      onClick={() => onToggle(!open)}
    >
      <Icon name="panel-right" />
    </button>
  )
}
