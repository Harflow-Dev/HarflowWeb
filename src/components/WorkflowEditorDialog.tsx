import type { WorkflowEditorDefinition } from '../model'
import { workflowNodeOrdinal, type WorkflowEditorDialog as DialogKind } from '../presentation'
import { useModalFocusTrap } from './useModalFocusTrap'
import { WorkflowAgentRequestDialog } from './WorkflowAgentRequestDialog'

export const WORKFLOW_REPLACE_UNAVAILABLE_ID = 'workflow-editor-replace-unavailable'
export const WORKFLOW_REPLACE_UNAVAILABLE =
  'Unavailable. Harflow web does not change which workflow a node runs.'
export const WORKFLOW_DELETE_UNAVAILABLE_ID = 'workflow-editor-delete-unavailable'
export const WORKFLOW_DELETE_UNAVAILABLE = 'Unavailable. Harflow web does not delete workflows.'

type Props = {
  readonly dialog: DialogKind
  readonly definition: WorkflowEditorDefinition
  /** The draft has unsaved changes (Delete says they are lost). */
  readonly dirty: boolean
  readonly agentRequest: string
  readonly onCancel: () => void
  readonly onDiscard: () => void
  readonly onAgentRequest: (value: string) => void
}

/**
 * Discard, Replace all, Delete and Edit with agent sheets over the editor.
 * App-level scrim; the caller makes sidebar and main inert. Focus starts on Cancel.
 */
export function WorkflowEditorDialog(props: Props) {
  if (props.dialog === 'agent-request') {
    return (
      <WorkflowAgentRequestDialog value={props.agentRequest} onChange={props.onAgentRequest} onCancel={props.onCancel} />
    )
  }
  return <Confirmation {...props} />
}

function Confirmation({ dialog, definition, dirty, onCancel, onDiscard }: Props) {
  const { dialogRef, dismissRef } = useModalFocusTrap(onCancel)
  const copy = dialogCopy(dialog, definition, dirty)
  const titleId = 'workflow-editor-dialog-title'
  const textId = 'workflow-editor-dialog-text'
  return (
    <div className="hd-scrim hd-m05-scrim">
      <div
        ref={dialogRef}
        className="hd-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
      >
        <h2 className="hd-dialog__title" id={titleId}>
          {copy.title}
        </h2>
        {copy.lines.length > 0 ? (
          <ul className="hd-gap-lines hd-dialog__text">
            {copy.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : null}
        <p className="hd-dialog__text" id={textId}>
          {copy.text}
        </p>
        {copy.after ? <p className="hd-dialog__text">{copy.after}</p> : null}
        <div className="hd-dialog__actions">
          <button ref={dismissRef} type="button" className="hd-btn hd-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          {dialog === 'discard' ? (
            <button type="button" className="hd-btn hd-btn--danger" onClick={onDiscard}>
              Discard
            </button>
          ) : dialog === 'delete' ? (
            <Unavailable id={WORKFLOW_DELETE_UNAVAILABLE_ID} text={WORKFLOW_DELETE_UNAVAILABLE} label="Delete" tone="danger" />
          ) : (
            <Unavailable id={WORKFLOW_REPLACE_UNAVAILABLE_ID} text={WORKFLOW_REPLACE_UNAVAILABLE} label="Replace all" tone="primary" />
          )}
        </div>
      </div>
    </div>
  )
}

function Unavailable({
  id,
  text,
  label,
  tone,
}: {
  readonly id: string
  readonly text: string
  readonly label: string
  readonly tone: 'primary' | 'danger'
}) {
  return (
    <>
      <p id={id} className="hd-sr">
        {text}
      </p>
      <button
        type="button"
        className={`hd-btn hd-btn--${tone}`}
        disabled
        aria-disabled="true"
        aria-describedby={id}
        title={text}
      >
        {label}
      </button>
    </>
  )
}

type Copy = {
  readonly title: string
  readonly lines: readonly string[]
  readonly text: string
  readonly after?: string
}

function dialogCopy(dialog: DialogKind, definition: WorkflowEditorDefinition, dirty: boolean): Copy {
  if (dialog === 'discard') return discardCopy(definition)
  if (dialog === 'delete') return deleteCopy(definition, dirty)
  return replaceCopy(definition)
}

function deleteCopy(definition: WorkflowEditorDefinition, dirty: boolean): Copy {
  return {
    title: `Delete workflow ‘${definition.title}’?`,
    lines: [],
    text: 'Existing run snapshots remain available.',
    ...(dirty ? { after: 'Unsaved changes will be lost.' } : {}),
  }
}

function discardCopy(definition: WorkflowEditorDefinition): Copy {
  const revision = definition.revisionLabel.replace(/^Revision/, 'revision')
  return {
    title: 'Discard unsaved changes?',
    lines: [],
    text: `The workflow returns to ${revision}, its last saved revision.`,
  }
}

function replaceCopy(definition: WorkflowEditorDefinition): Copy {
  let key: string | null = null
  let replacement: string | null = null
  const lines: string[] = []
  for (const node of definition.nodes) {
    for (const field of node.sections.flatMap((section) => section.fields)) {
      if (field.kind !== 'child-workflow' || field.unavailableKey === null) continue
      if (key !== null && field.unavailableKey !== key) continue
      key = field.unavailableKey
      replacement = replacement ?? field.replacement
      lines.push(`${node.title} (node ${workflowNodeOrdinal(definition, node.id)})`)
    }
  }
  const count = lines.length
  return {
    title: `Replace unavailable workflow in ${count} node${count === 1 ? '' : 's'}?`,
    lines,
    text: replacement
      ? `Use ‘${replacement}’ in these nodes of this workflow only.`
      : 'Choose a replacement workflow first.',
  }
}
