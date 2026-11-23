import { RuntimeGate } from '../components/RuntimeGate'
import type { AppPresenter } from '../presentation'
import type { RuntimeGateScreenState } from '../presentation/runtimeGateState'
import { runtimeGateScreenView } from '../presentation/runtimeGateView'

type Props = {
  readonly state: RuntimeGateScreenState
  readonly presenter: AppPresenter
}

/** Main-pane body while a managed-runtime gate replaces the route screen. */
export function RuntimeGateMain({ state, presenter }: Props) {
  const view = runtimeGateScreenView(state.load, state.actionInFlight)
  if (view.kind !== 'gate') return null
  return (
    <RuntimeGate
      view={view}
      onAction={(action) => presenter.runRuntimeGateAction(action)}
    />
  )
}
