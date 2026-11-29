import { useEffect, useRef, type RefObject } from 'react'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'
import { CodeSpans } from './CodeSpans'
import { TopbarConnection } from './TopbarConnection'

type GateView = Extract<RuntimeGateScreenView, { kind: 'gate' }>
type GateAction = NonNullable<GateView['action']>

type Props = {
  readonly view: GateView
  readonly onAction: (action: GateAction) => void
  /** Incremented after an action so focus moves to the heading. */
  readonly focusHeadingNonce?: number
}

/**
 * Main-pane managed-runtime gate (Design harness-runtime/*).
 * Status text is selectable in the pane; it is not a StatusRegion loadingNote
 * and does not use role="status" (StatusRegion is the sole live region).
 */
export function RuntimeGate({
  view,
  onAction,
  focusHeadingNonce = 0,
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useGateHeadingFocus(headingRef, focusHeadingNonce)
  const gateClass = view.engineStyle ? 'hd-m04-gate hd-ev-gate' : 'hd-m04-gate'
  return (
    <>
      <div className="hd-topbar">
        <span className="caption hd-faint">{view.topbar}</span>
        <span className="hd-topbar__spacer" />
        <TopbarConnection />
      </div>
      <div className={gateClass}>
        <h1 ref={headingRef} tabIndex={-1} className="display">
          {view.title}
        </h1>
        <p>{view.body}</p>
        <GateRows rows={view.rows} />
        <GateStatus view={view} />
        <GateActionButton view={view} onAction={onAction} />
      </div>
    </>
  )
}

function useGateHeadingFocus(
  headingRef: RefObject<HTMLHeadingElement | null>,
  focusHeadingNonce: number,
): void {
  const handledNonce = useRef(0)
  useEffect(() => {
    if (focusHeadingNonce === 0) return
    if (handledNonce.current === focusHeadingNonce) return
    handledNonce.current = focusHeadingNonce
    const node = headingRef.current
    if (node === null) return
    queueMicrotask(() => {
      node.focus()
    })
  }, [focusHeadingNonce, headingRef])
}

function GateRows({
  rows,
}: {
  readonly rows: GateView['rows']
}) {
  if (rows.length === 0) return null
  return (
    <div className="hd-ev-details">
      {rows.map((row) => (
        <div key={`${row.label}:${row.value}`} className="hd-ev-detail">
          <span className="caption hd-faint">{row.label}</span>
          <span className="hd-ev-mono">{row.value}</span>
        </div>
      ))}
    </div>
  )
}

function GateStatus({ view }: { readonly view: GateView }) {
  if (view.status === null) return null
  return (
    <div
      className="hd-m04-gate__status"
      data-testid={
        view.statusIsFailure ? 'runtime-gate-error' : 'runtime-gate-status'
      }
    >
      <CodeSpans text={view.status} />
    </div>
  )
}

function GateActionButton({
  view,
  onAction,
}: {
  readonly view: GateView
  readonly onAction: (action: GateAction) => void
}) {
  if (view.actionLabel === null || view.action === null) return null
  return (
    <div className="hd-m04-actions">
      <button
        type="button"
        className="hd-btn hd-btn--secondary hd-btn--sm"
        disabled={view.actionDisabled}
        onClick={() => {
          if (!view.actionDisabled && view.action !== null) {
            onAction(view.action)
          }
        }}
      >
        {view.actionLabel}
      </button>
    </div>
  )
}
