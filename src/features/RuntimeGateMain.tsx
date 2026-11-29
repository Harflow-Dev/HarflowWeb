import { useState } from 'react'
import { RuntimeGate } from '../components/RuntimeGate'
import type { AppPresenter } from '../presentation'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'

type Props = {
  readonly view: Extract<RuntimeGateScreenView, { kind: 'gate' }>
  readonly presenter: AppPresenter
}

/** Main-pane body while a managed-runtime gate replaces the route screen. */
export function RuntimeGateMain({ view, presenter }: Props) {
  const [focusHeadingNonce, setFocusHeadingNonce] = useState(0)

  function handleAction(): void {
    if (view.action === null) return
    presenter.runRuntimeGateAction(view.action)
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
