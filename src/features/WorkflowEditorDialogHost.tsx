import { WorkflowEditorDialog } from '../components'
import type { AppPresenter, AppScreenState } from '../presentation'
import { workflowEditorDialogView } from './appFeatureDialogs'

/** Discard and Replace all confirmations over the workflow editor; never under a gate. */
export function WorkflowEditorDialogHost({
  state,
  presenter,
  gate,
}: {
  readonly state: AppScreenState
  readonly presenter: AppPresenter
  readonly gate: boolean
}) {
  const view = gate ? null : workflowEditorDialogView(state)
  if (view === null) return null
  return (
    <WorkflowEditorDialog
      dialog={view.dialog}
      definition={view.definition}
      onCancel={() => presenter.editWorkflow({ kind: 'dialog', dialog: null })}
      onDiscard={() => presenter.editWorkflow({ kind: 'discard' })}
    />
  )
}
