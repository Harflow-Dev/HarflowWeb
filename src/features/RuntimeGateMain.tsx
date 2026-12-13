import { useState } from 'react'
import { RuntimeGate } from '../components/RuntimeGate'
import type { AppPresenter } from '../presentation'
import type { RuntimeGateScreenView } from '../presentation/runtimeGateView'

type Props = {
  readonly view: Extract<RuntimeGateScreenView, { kind: 'gate' }>
  readonly presenter: AppPresenter
  /**
   * Bumped when Settings closes back to the gate (the back item is gone), so
   * focus moves to the gate heading. 0 does nothing.
   */
  readonly focusNonce?: number
}

/** Main-pane body while a managed-runtime gate replaces the route screen. */
export function RuntimeGateMain({ view, presenter, focusNonce = 0 }: Props) {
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
      focusHeadingNonce={focusHeadingNonce + focusNonce}
    />
  )
}
