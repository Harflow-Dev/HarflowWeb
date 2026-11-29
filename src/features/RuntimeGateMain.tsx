import { useState } from 'react'
import { RuntimeGate } from '../components/RuntimeGate'
import type { AppPresenter } from '../presentation'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'

type Props = {
  readonly view: Extract<RuntimeGateScreenView, { kind: 'gate' }>
  readonly presenter: AppPresenter
}

type GateAction = NonNullable<
  Extract<RuntimeGateScreenView, { kind: 'gate' }>['action']
>

/** Main-pane body while a managed-runtime gate replaces the route screen. */
export function RuntimeGateMain({ view, presenter }: Props) {
  const [focusHeadingNonce, setFocusHeadingNonce] = useState(0)

  function handleAction(action: GateAction): void {
    presenter.runRuntimeGateAction(action)
    setFocusHeadingNonce((n) => n + 1)
  }

  return (
    <RuntimeGate
      view={view}
      onAction={handleAction}
      focusHeadingNonce={focusHeadingNonce}
    />
  )
}
