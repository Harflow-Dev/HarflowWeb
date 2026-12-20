import type {
  WorkflowEditorDefinition,
  WorkflowNodeId,
  WorkflowSavedVersion,
} from '../model'
import { findWorkflowEditorNode } from '../model'
import {
  displayDefinition,
  workflowDeleteAvailable,
  workflowDraftDirty,
  workflowEditorCounts,
  workflowEditorStatus,
  type WorkflowEditorCommand,
  type WorkflowEditorDraftState,
} from '../presentation'
import { Icon } from './Icon'
import { WorkflowEditorCanvas } from './WorkflowEditorCanvas'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'
import { WorkflowEditorInspector } from './WorkflowEditorInspector'
import { WorkflowEditorStatusRow } from './WorkflowEditorStatusRow'
import { WorkflowEditorStandalone as Standalone } from './WorkflowEditorStandalone'
import { WorkflowEditorTopbar } from './WorkflowEditorTopbar'
import { WorkflowBuilderView } from './WorkflowBuilderView'

export { WORKFLOW_EDITOR_EXPLANATION } from './workflowEditorExplanation'
import { WORKFLOW_EDITOR_EXPLANATION } from './workflowEditorExplanation'

type Props = {
  readonly definition: WorkflowEditorDefinition
  readonly savedVersion?: WorkflowSavedVersion | undefined
  readonly draft: WorkflowEditorDraftState
  readonly selectedId: WorkflowNodeId | null
  readonly onClose: () => void
  readonly onSelect: (id: WorkflowNodeId) => void
  readonly onCommand: (command: WorkflowEditorCommand) => void
}

export function WorkflowEditorView(props: Props) {
  const { definition: loaded, savedVersion, draft, selectedId, onClose, onSelect, onCommand } = props
  const definition = displayDefinition(loaded, draft.edits)
  const selected = selectedId ? findWorkflowEditorNode(definition, selectedId) : null
  const missing = selectedId !== null && selected === null
  const dirty = workflowDraftDirty(loaded, draft)
  const status = workflowEditorStatus(loaded, draft, savedVersion)
  const pathCount = definition.nodes.filter((node) => node.placement === 'path').length
  const demandCount = definition.nodes.filter((node) => node.visual === 'ondemand').length
  if (draft.builder) {
    return (
      <WorkflowBuilderView
        definition={definition}
        session={draft.builder}
        onReturn={() => onCommand({ kind: 'builder-return' })}
      />
    )
  }
  return (
    <>
      <WorkflowEditorTopbar
        definition={definition}
        title={definition.title}
        dirty={dirty}
        name={draft.name}
        nameFocusRequest={draft.nameFocusRequest}
        saveLabel={
          status.kind === 'problem' && status.blocksSave ? 'Save, fix the problem first' : null
        }
        onClose={onClose}
        onName={(value) => onCommand({ kind: 'name', value })}
        onDiscard={dirty && loaded.neverSaved !== true ? () => onCommand({ kind: 'dialog', dialog: 'discard' }) : null}
        onAgent={() => onCommand({ kind: 'dialog', dialog: 'agent-request' })}
        more={{
          open: draft.moreMenuOpen,
          deleteAvailable: workflowDeleteAvailable(loaded),
          onMenu: (open) => onCommand({ kind: 'more-menu', open }),
          onDelete: () => onCommand({ kind: 'dialog', dialog: 'delete' }),
        }}
      />
      {draft.saveFailure ? <Failure title="Couldn’t save the workflow." message={draft.saveFailure} /> : null}
      {draft.deleteFailure ? <Failure title="Couldn’t delete the workflow." message={draft.deleteFailure} /> : null}
      <Standalone definition={definition} selectedId={selectedId} onSelect={onSelect} />
      <div className="hd-split">
        <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WorkflowEditorCanvas definition={definition} selectedId={selectedId} onSelect={onSelect} />
          <WorkflowEditorStatusRow
            status={status}
            counts={workflowEditorCounts(definition)}
            cleanText={`${pathCount} path nodes · ${demandCount} on demand`}
            menuOpen={draft.missingMenuOpen}
            onMenu={(open) => onCommand({ kind: 'missing-menu', open })}
            onReference={onSelect}
          />
        </div>
        <WorkflowEditorInspector
          node={selected}
          missing={missing}
          edits={draft.edits}
          onField={(fieldId, value) => selected && onCommand({ kind: 'field', nodeId: selected.id, fieldId, value })}
          onReplaceAll={() => onCommand({ kind: 'dialog', dialog: 'replace-missing' })}
        />
      </div>
      <p id={WORKFLOW_EDITOR_HELP_ID} className="hd-sr">
        {WORKFLOW_EDITOR_EXPLANATION}
      </p>
    </>
  )
}

function Failure({ title, message }: { readonly title: string; readonly message: string }) {
  return (
    <div className="hd-gap-strip">
      <div className="hd-banner" role="alert">
        <Icon name="alert" size="sm" />
        <div className="hd-banner__body">
          <div className="hd-banner__title">{title}</div>
          {message}
        </div>
      </div>
    </div>
  )
}

/** Load failed: the editor frame with every action off, and Retry. */
export function WorkflowEditorLoadFailed({
  title,
  message,
  onClose,
  onRetry,
}: {
  readonly title: string
  readonly message: string
  readonly onClose: () => void
  readonly onRetry: () => void
}) {
  return (
    <>
      <WorkflowEditorTopbar
        definition={null}
        title={title}
        dirty={false}
        name=""
        nameFocusRequest={0}
        saveLabel={null}
        onClose={onClose}
        onName={() => {}}
        onDiscard={null}
        onAgent={null}
        more={null}
      />
      <div className="hd-empty" style={{ flex: 1, justifyContent: 'center' }}>
        <div className="hd-empty__icon">
          <Icon name="alert" />
        </div>
        <div className="hd-empty__title">Workflow could not be loaded</div>
        <div className="hd-empty__text">{message}</div>
        <button type="button" className="hd-btn hd-btn--secondary" onClick={onRetry}>
          Retry
        </button>
      </div>
      <p id={WORKFLOW_EDITOR_HELP_ID} className="hd-sr">
        {WORKFLOW_EDITOR_EXPLANATION}
      </p>
    </>
  )
}
