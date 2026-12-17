import { WorkflowEditorDialog } from '../components'
import { workflowDraftDirty, type AppPresenter, type AppScreenState } from '../presentation'
import { workflowEditorDialogView } from './appFeatureDialogs'

/** Discard, Replace all, Delete and Edit with agent sheets over the workflow editor; never under a gate. */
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
      dirty={workflowDraftDirty(view.definition, view.draft)}
      agentRequest={view.draft.agentRequest}
      onCancel={() => presenter.editWorkflow({ kind: 'dialog', dialog: null })}
      onDiscard={() => presenter.editWorkflow({ kind: 'discard' })}
      onAgentRequest={(value) => presenter.editWorkflow({ kind: 'agent-request', value })}
    />
  )
}
