import { useModalFocusTrap } from './useModalFocusTrap'

export const WORKFLOW_BUILDER_UNAVAILABLE_ID = 'workflow-editor-builder-unavailable'
export const WORKFLOW_BUILDER_UNAVAILABLE = 'Unavailable. Harflow web does not start the workflow builder.'

/** Edit with agent request sheet. Propose changes needs an engine builder web lacks. */
export function WorkflowAgentRequestDialog({
  value,
  onChange,
  onCancel,
}: {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly onCancel: () => void
}) {
  const { dialogRef, dismissRef } = useModalFocusTrap(onCancel)
  const titleId = 'workflow-agent-request-title'
  const textId = 'workflow-agent-request-text'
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
          Edit workflow with agent
        </h2>
        <p className="hd-dialog__text" id={textId}>
          An agent proposes changes to your current canvas. Review and apply them, then Save when ready.
        </p>
        <div className="hd-field">
          <label className="hd-field__label" htmlFor="workflow-agent-request">
            Describe the changes
          </label>
          <textarea
            id="workflow-agent-request"
            className="hd-input"
            rows={3}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
        <p id={WORKFLOW_BUILDER_UNAVAILABLE_ID} className="hd-sr">
          {WORKFLOW_BUILDER_UNAVAILABLE}
        </p>
        <div className="hd-dialog__actions">
          <button ref={dismissRef} type="button" className="hd-btn hd-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="hd-btn hd-btn--primary"
            disabled
            aria-disabled="true"
            aria-describedby={WORKFLOW_BUILDER_UNAVAILABLE_ID}
            title={WORKFLOW_BUILDER_UNAVAILABLE}
          >
            Propose changes
          </button>
        </div>
      </div>
    </div>
  )
}
