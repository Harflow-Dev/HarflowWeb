import type {
  WorkflowEditorDefinition,
  WorkflowEditorNode,
  WorkflowNodeId,
  WorkflowSavedVersion,
} from '../model'
import { findWorkflowEditorNode } from '../model'
import {
  displayDefinition,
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
import { WorkflowEditorTopbar } from './WorkflowEditorTopbar'

export const WORKFLOW_EDITOR_EXPLANATION =
  'Unavailable. Harflow web keeps edits in an unsaved draft. It does not change choices, add or connect nodes, save, delete, or run workflows.'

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
  return (
    <>
      <WorkflowEditorTopbar
        definition={definition}
        title={definition.title}
        dirty={dirty}
        name={draft.name}
        nameFocusRequest={draft.nameFocusRequest}
        saveLabel={status.kind === 'problem' ? 'Save, fix the problem first' : null}
        onClose={onClose}
        onName={(value) => onCommand({ kind: 'name', value })}
        onDiscard={dirty && loaded.neverSaved !== true ? () => onCommand({ kind: 'dialog', dialog: 'discard' }) : null}
      />
      {draft.saveFailure ? <SaveFailure message={draft.saveFailure} /> : null}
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

function SaveFailure({ message }: { readonly message: string }) {
  return (
    <div className="hd-gap-strip">
      <div className="hd-banner" role="alert">
        <Icon name="alert" size="sm" />
        <div className="hd-banner__body">
          <div className="hd-banner__title">Couldn’t save the workflow.</div>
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

function Standalone({
  definition,
  selectedId,
  onSelect,
}: {
  readonly definition: WorkflowEditorDefinition
  readonly selectedId: WorkflowNodeId | null
  readonly onSelect: (id: WorkflowNodeId) => void
}) {
  const nodes = definition.nodes.filter((node) => node.placement === 'standalone')
  return (
    <div className="hd-standalone">
      <span className="hd-standalone__label">
        <strong>Standalone</strong>
        Outside the workflow path
      </span>
      <div className="hd-standalone__nodes">
        {nodes.map((node) => (
          <StandaloneNode key={node.id} node={node} selected={node.id === selectedId} onSelect={onSelect} />
        ))}
      </div>
      <button
        type="button"
        className="hd-btn hd-btn--icon hd-btn--sm"
        aria-label="Add on-demand node"
        disabled
        aria-disabled="true"
        aria-describedby={WORKFLOW_EDITOR_HELP_ID}
      >
        <Icon name="plus" size="sm" />
      </button>
    </div>
  )
}

function StandaloneNode({
  node,
  selected,
  onSelect,
}: {
  readonly node: WorkflowEditorNode
  readonly selected: boolean
  readonly onSelect: (id: WorkflowNodeId) => void
}) {
  const tone = node.visual === 'orchestrator' ? ' hd-node--orchestrator' : ' hd-node--ondemand'
  return (
    <button
      type="button"
      className={`hd-node${tone}${selected ? ' is-selected' : ''}`}
      style={{ position: 'relative' }}
      aria-pressed={selected}
      aria-label={node.locked ? `${node.title}, locked` : `${node.title}, on demand node`}
      onClick={() => onSelect(node.id)}
    >
      <div className="hd-node__kind">
        {node.icon ? <Icon name={node.icon} size="sm" /> : null}
        {node.kindLabel}
      </div>
      <div className="hd-node__head">
        <span>{node.title}</span>
      </div>
      {node.meta ? (
        <div className="hd-node__meta">
          <Icon name="harness" size="sm" />
          {node.meta}
        </div>
      ) : null}
    </button>
  )
}
