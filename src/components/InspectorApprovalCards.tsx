import { useEffect, useRef, useState, type RefObject } from 'react'
import type {
  WorkflowInspectorApproval,
  WorkflowInspectorApprovalDecision,
} from '../model'
import {
  INSPECTOR_APPROVAL_SECTION_LABEL,
  inspectorApprovalResultTitle,
} from '../presentation/inspectorApprovalCopy'
import { APPROVAL_COPY } from '../presentation/taskApprovalCopy'
import { formatApprovalTimeUtc } from '../presentation/taskApprovalTime'
import { Icon } from './Icon'

type Props = {
  readonly approvals: readonly WorkflowInspectorApproval[]
}

/**
 * Expandable approval disclosures for the selected workflow inspector.
 * Expanding one card does not collapse another. A mock decision replaces
 * the acted-on controls with "Answered in Harflow · {decision}" and focuses it.
 */
export function InspectorApprovalCards({ approvals }: Props) {
  if (approvals.length === 0) return null
  return (
    <section
      className="hd-root-approvals"
      aria-label={INSPECTOR_APPROVAL_SECTION_LABEL}
    >
      <span className="hd-inspector__label">
        {INSPECTOR_APPROVAL_SECTION_LABEL.toUpperCase()}
      </span>
      {approvals.map((request) => (
        <InspectorApprovalCard key={request.id} request={request} />
      ))}
    </section>
  )
}

function InspectorApprovalCard({
  request,
}: {
  readonly request: WorkflowInspectorApproval
}) {
  const seeded = request.settledDecision ?? null
  const [decision, setDecision] =
    useState<WorkflowInspectorApprovalDecision | null>(seeded)
  // Controlled so the fixture defaultOpen renders an `open` attribute; each
  // card keeps its own open state (toggling one does not collapse another).
  const [open, setOpen] = useState(request.defaultOpen === true)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const [focusSeq, setFocusSeq] = useState(0)

  useEffect(() => {
    if (focusSeq <= 0) return
    resultRef.current?.focus()
  }, [focusSeq])

  const decide = (next: WorkflowInspectorApprovalDecision) => {
    setDecision(next)
    setFocusSeq((n) => n + 1)
  }

  return (
    <details
      className={
        decision !== null
          ? 'hd-approval hd-root-approval hd-approval--settled'
          : 'hd-approval hd-root-approval'
      }
      open={open}
      onToggle={(event) => {
        setOpen(event.currentTarget.open)
      }}
    >
      <summary className="hd-approval__head">
        <Icon name="hand" size="sm" />
        <span className="hd-root-approval__summary">
          <strong>{request.title}</strong>
          <span className="hd-root-approval__command">{request.command}</span>
          <span className="hd-approval__src">{request.source}</span>
        </span>
        <span
          className="hd-i hd-i--sm hd-i-chevron-right hd-root-approval__chevron"
          aria-hidden="true"
        />
      </summary>
      <div className="hd-approval__body">
        <p>{request.body}</p>
        <div className="hd-approval__cmd">{request.command}</div>
        <div className="hd-approval__meta">{request.access}</div>
      </div>
      {decision !== null ? (
        <SettledResult
          decision={decision}
          settledAt={seeded !== null ? (request.settledAt ?? null) : null}
          resultRef={resultRef}
        />
      ) : (
        <DecisionActions title={request.title} onDecide={decide} />
      )}
    </details>
  )
}

function DecisionActions({
  title,
  onDecide,
}: {
  readonly title: string
  readonly onDecide: (decision: WorkflowInspectorApprovalDecision) => void
}) {
  return (
    <div
      className="hd-approval__actions"
      role="group"
      aria-label={`Decision for ${title}`}
    >
      <button
        type="button"
        className="hd-btn hd-btn--primary"
        data-inspector-decision="approve"
        onClick={() => onDecide('approve')}
      >
        {APPROVAL_COPY.approveOnce}
      </button>
      <button
        type="button"
        className="hd-btn hd-btn--ghost"
        data-inspector-decision="reject"
        onClick={() => onDecide('reject')}
      >
        {APPROVAL_COPY.reject}
      </button>
    </div>
  )
}

function SettledResult({
  decision,
  settledAt,
  resultRef,
}: {
  readonly decision: WorkflowInspectorApprovalDecision
  readonly settledAt: number | null
  readonly resultRef: RefObject<HTMLDivElement | null>
}) {
  return (
    <div
      className="hd-approval__result"
      role="status"
      tabIndex={-1}
      ref={resultRef}
    >
      <p className="hd-approval__result-title">
        {inspectorApprovalResultTitle(decision)}
      </p>
      {settledAt !== null ? (
        <>
          <p>{formatApprovalTimeUtc(settledAt)}</p>
          <p>{APPROVAL_COPY.alreadyAnswered}</p>
        </>
      ) : null}
    </div>
  )
}
