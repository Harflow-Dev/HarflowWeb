import { WorkflowEditorDialog } from '../components'
import { workflowDraftDirty, type AppPresenter, type AppScreenState } from '../presentation'
import { workflowEditorDialogView } from './appFeatureDialogs'
import { useDialogOpenerFocus } from './useDialogOpenerFocus'

const MORE_ACTIONS = 'button[aria-label="More actions"]'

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
  useDialogOpenerFocus(view !== null, () => document.querySelector<HTMLElement>(MORE_ACTIONS))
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
