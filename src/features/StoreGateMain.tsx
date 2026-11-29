import { useEffect } from 'react'
import { RuntimeGate, type MainGatePaneView } from '../components/RuntimeGate'
import { RUNTIME_GATE_TOPBAR } from '../presentation/runtimeGateCopy'
import type { StoreGateScreenView } from '../presentation/storeGateView'

type GateView = Extract<StoreGateScreenView, { kind: 'gate' }>

type Props = {
  readonly view: GateView
  readonly onOpenSettings: () => void
  /** One-shot: the overlay just closed, so focus the gate title. */
  readonly focusPending: boolean
  readonly onFocusConsumed: () => void
}

/** Main-pane store gate (Design app-states/store-unusable). */
export function StoreGateMain({
  view,
  onOpenSettings,
  focusPending,
  onFocusConsumed,
}: Props) {
  // Child effects (the heading focus) run first; then the request is spent so
  // a later remount cannot steal focus.
  useEffect(() => {
    if (focusPending) onFocusConsumed()
  }, [focusPending, onFocusConsumed])
  return (
    <RuntimeGate
      view={toRuntimeView(view)}
      onAction={onOpenSettings}
      focusHeadingNonce={focusPending ? 1 : 0}
    />
  )
}

function toRuntimeView(view: GateView): MainGatePaneView {
  return {
    topbar: RUNTIME_GATE_TOPBAR,
    title: view.title,
    body: view.body,
    status: null,
    statusIsFailure: false,
    actionLabel: view.actionLabel,
    actionDisabled: false,
    rows: view.rows,
    engineStyle: true,
  }
}
