import { SettingsHarnessDialog } from '../components'
import type { AppPresenter, AppScreenState } from '../presentation'
import { harnessDialogView } from './appFeatureDialogs'

/** Harness confirmation over Settings → Harnesses; never under a gate. */
export function HarnessDialogHost({
  state,
  presenter,
  gate,
}: {
  readonly state: AppScreenState
  readonly presenter: AppPresenter
  readonly gate: boolean
}) {
  const dialog = gate ? null : harnessDialogView(state)
  if (dialog === null) return null
  return (
    <SettingsHarnessDialog
      dialog={dialog}
      onClose={() => presenter.closeHarnessDialog()}
    />
  )
}
