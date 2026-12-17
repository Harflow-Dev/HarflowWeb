import type { WorkflowEditorDefinition } from '../model'
import { workflowNodeOrdinal, type WorkflowEditorDialog as DialogKind } from '../presentation'
import { useModalFocusTrap } from './useModalFocusTrap'

export const WORKFLOW_REPLACE_UNAVAILABLE_ID = 'workflow-editor-replace-unavailable'
export const WORKFLOW_REPLACE_UNAVAILABLE =
  'Unavailable. Harflow web does not change which workflow a node runs.'

type Props = {
  readonly dialog: DialogKind
  readonly definition: WorkflowEditorDefinition
  readonly onCancel: () => void
  readonly onDiscard: () => void
}

/**
 * Discard and Replace all confirmations over the editor. App-level scrim;
 * the caller makes sidebar and main inert. Focus starts on Cancel.
 */
export function WorkflowEditorDialog({ dialog, definition, onCancel, onDiscard }: Props) {
  const { dialogRef, dismissRef } = useModalFocusTrap(onCancel)
  const copy = dialog === 'discard' ? discardCopy(definition) : replaceCopy(definition)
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
        <div className="hd-dialog__actions">
          <button ref={dismissRef} type="button" className="hd-btn hd-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          {dialog === 'discard' ? (
            <button type="button" className="hd-btn hd-btn--danger" onClick={onDiscard}>
              Discard
            </button>
          ) : (
            <>
              <p id={WORKFLOW_REPLACE_UNAVAILABLE_ID} className="hd-sr">
                {WORKFLOW_REPLACE_UNAVAILABLE}
              </p>
              <button
                type="button"
                className="hd-btn hd-btn--primary"
                disabled
                aria-disabled="true"
                aria-describedby={WORKFLOW_REPLACE_UNAVAILABLE_ID}
                title={WORKFLOW_REPLACE_UNAVAILABLE}
              >
                Replace all
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

type Copy = { readonly title: string; readonly lines: readonly string[]; readonly text: string }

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
