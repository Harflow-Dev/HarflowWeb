import { Icon } from './Icon'
import { RUN_UNAVAILABLE_ID } from './workflowRunUnavailable'

type Props = {
  readonly goal: string
  readonly assessment: string
}

/**
 * Goal block of the run (Design graph-needs-you, reused by the run pane).
 * Revise goal stays disabled in the mock.
 */
export function WorkflowRunGoal({ goal, assessment }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        paddingBottom: 'var(--space-3)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span className="hd-inspector__label">GOAL</span>
      <p className="body" style={{ margin: 0 }}>
        {goal}
      </p>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          fontSize: 13,
          color: 'var(--text-secondary)',
        }}
      >
        <Icon name="target" size="sm" />
        <span>{assessment}</span>
      </div>
      <button
        type="button"
        disabled
        aria-disabled="true"
        aria-describedby={RUN_UNAVAILABLE_ID}
        style={{
          fontSize: 13,
          color: 'var(--accent)',
          background: 'none',
          border: 0,
          padding: 0,
          textAlign: 'left',
          opacity: 0.45,
          cursor: 'default',
        }}
      >
        Revise goal…
      </button>
    </div>
  )
}
