import type { RuntimeGateAction } from '../model'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'

type GateView = Extract<RuntimeGateScreenView, { kind: 'gate' }>

type Props = {
  readonly view: GateView
  readonly onAction: (action: RuntimeGateAction) => void
}

/**
 * Main-pane managed-runtime gate (Design harness-runtime/*).
 * Status text is selectable in the pane; it is not a StatusRegion loadingNote.
 */
export function RuntimeGate({ view, onAction }: Props) {
  return (
    <>
      <div className="hd-topbar">
        <span className="caption hd-faint">{view.topbar}</span>
        <span className="hd-topbar__spacer" />
      </div>
      <div className="hd-m04-gate">
        <h1 className="display">{view.title}</h1>
        <p>{view.body}</p>
        {view.status !== null ? (
          <div
            className={
              view.statusIsFailure
                ? 'hd-m04-gate__status hd-m04-gate__status--failure'
                : 'hd-m04-gate__status'
            }
            data-testid={
              view.statusIsFailure
                ? 'runtime-gate-error'
                : 'runtime-gate-status'
            }
          >
            {view.status}
          </div>
        ) : null}
        {view.actionLabel !== null && view.action !== null ? (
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
        ) : null}
      </div>
    </>
  )
}
