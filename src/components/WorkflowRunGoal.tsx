import { useEffect, useRef } from 'react'
import {
  GOAL_COPY,
  type WorkflowRunGoalForm,
  type WorkflowRunGoalView,
} from '../presentation/workflowRunGoal'
import { Icon } from './Icon'
import { RUN_UNAVAILABLE_ID } from './workflowRunUnavailable'

type Props = {
  readonly view: WorkflowRunGoalView
  /** Opens, edits or closes the revise form. Without it, the controls stay inert. */
  readonly onForm?: (form: WorkflowRunGoalForm | null) => void
  /** Prefixes element ids, so the step pane and the run pane can both draw a goal. */
  readonly idPrefix?: string
}

const BLOCK_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-2)',
  paddingBottom: 'var(--space-3)',
  borderBottom: '1px solid var(--border)',
} as const

/**
 * Goal block of the run (Design graph-needs-you, reused by the run pane) and
 * its states (HarflowDesign `461e10c`, group "Messages and goal"): the revise
 * form, a revised goal with its history, Revise goal… refused with the
 * engine's reason, and the caller's answer. Save goal stays disabled in the
 * mock.
 */
export function WorkflowRunGoal({ view, onForm, idPrefix = 'goal' }: Props) {
  // Focus moves only after the person's own Revise goal… or Cancel, never on
  // a seeded or observed change.
  const pendingFocus = useRef<'field' | 'revise' | null>(null)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const reviseRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const target = pendingFocus.current
    if (target === null) return
    pendingFocus.current = null
    if (target === 'field') fieldRef.current?.focus()
    else reviseRef.current?.focus()
  }, [view.kind])

  const fieldId = `${idPrefix}-revised`
  const failureId = `${idPrefix}-failure`
  const reasonId = `${idPrefix}-revise-reason`

  if (view.kind === 'answered-elsewhere') return <AnsweredElsewhere view={view} />
  if (view.kind === 'form') {
    return (
      <form
        className="hd-gap-goal-form"
        aria-label="Revise goal"
        style={BLOCK_STYLE}
        onSubmit={(event) => event.preventDefault()}
      >
        <span className="hd-inspector__label">{view.label}</span>
        <label className="hd-sr" htmlFor={fieldId}>
          {GOAL_COPY.fieldLabel}
        </label>
        <textarea
          ref={fieldRef}
          id={fieldId}
          className="hd-gap-field"
          rows={4}
          value={view.draft}
          aria-describedby={view.failure !== null ? failureId : undefined}
          onChange={(event) => onForm?.({ draft: event.target.value, failure: view.failure })}
        />
        <p className="caption hd-faint" style={{ margin: 0 }}>
          {GOAL_COPY.sharedAnswering}
        </p>
        {view.failure !== null ? (
          <p id={failureId} className="hd-gap-run-note hd-gap-run-note--danger" role="alert">
            <strong>{GOAL_COPY.failureTitle}</strong> {view.failure} {GOAL_COPY.draftKept}
          </p>
        ) : null}
        <div className="hd-row" style={{ gap: 'var(--space-2)' }}>
          <button
            type="button"
            className="hd-btn hd-btn--ghost"
            onClick={() => {
              pendingFocus.current = 'revise'
              onForm?.(null)
            }}
          >
            {GOAL_COPY.cancel}
          </button>
          <button
            type="submit"
            className="hd-btn hd-btn--primary"
            disabled
            aria-disabled="true"
            aria-describedby={RUN_UNAVAILABLE_ID}
          >
            {GOAL_COPY.save}
          </button>
        </div>
      </form>
    )
  }
  return (
    <div style={BLOCK_STYLE}>
      <span className="hd-inspector__label">{view.label}</span>
      <p className="body" style={{ margin: 0 }}>
        {view.text}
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
        <span>{view.assessment}</span>
      </div>
      {view.history.length > 0 ? (
        <details className="hd-gap-history">
          <summary>{GOAL_COPY.history}</summary>
          <ul>
            {view.history.map((entry) => (
              <li key={entry.label}>
                <strong>{entry.label}</strong>
                <span>{entry.text}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {view.revise.kind === 'open' ? (
        <button
          ref={reviseRef}
          type="button"
          className="hd-gap-link"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            pendingFocus.current = 'field'
            onForm?.({ draft: view.text, failure: null })
          }}
        >
          {GOAL_COPY.revise}
        </button>
      ) : view.revise.kind === 'refused' ? (
        <div className="hd-gap-revise">
          <button type="button" className="hd-gap-link" disabled aria-describedby={reasonId}>
            {GOAL_COPY.revise}
          </button>
          <span id={reasonId} className="caption hd-faint">
            {view.revise.reason}
          </span>
        </div>
      ) : (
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
          {GOAL_COPY.revise}
        </button>
      )}
    </div>
  )
}

function AnsweredElsewhere({
  view,
}: {
  readonly view: Extract<WorkflowRunGoalView, { kind: 'answered-elsewhere' }>
}) {
  return (
    <div
      className="hd-approval hd-approval--settled"
      role="group"
      aria-label="Goal answered elsewhere"
      style={{ flex: 'none' }}
    >
      <div className="hd-approval__head">
        <Icon name="target" size="sm" />
        <span>{GOAL_COPY.answeredHead}</span>
      </div>
      <div className="hd-approval__result hd-gap-result" role="status">
        <p className="hd-approval__result-title">{GOAL_COPY.answeredTitle}</p>
        <p className="hd-gap-result__label">{GOAL_COPY.answeredExcerpt}</p>
        <p>{view.callerAnswer}</p>
        <p className="hd-gap-result__label">{GOAL_COPY.answeredDraft}</p>
        <p>{view.savedDraft}</p>
      </div>
    </div>
  )
}
