import type { WorkflowDraftEdits, WorkflowDraftValue, WorkflowEditorField, WorkflowEditorNode } from '../model'
import { WORKFLOW_NODE_UNAVAILABLE } from '../model'
import { draftFieldValue, workflowFieldEditable } from '../presentation'
import { Icon } from './Icon'
import {
  ChildWorkflowField,
  FallbacksField,
  StepperField,
  SwitchField,
  ValueField,
  WORKFLOW_EDITOR_HELP_ID,
} from './WorkflowEditorFields'

type Props = {
  readonly node: WorkflowEditorNode | null
  readonly missing: boolean
  readonly edits?: WorkflowDraftEdits
  readonly onField?: (fieldId: string, value: WorkflowDraftValue) => void
  readonly onReplaceAll?: (() => void) | null
}

export function WorkflowEditorInspector({ node, missing, edits = {}, onField, onReplaceAll = null }: Props) {
  return (
    <aside
      className="hd-inspector"
      aria-label={node?.visual === 'orchestrator' ? 'Orchestrator settings' : 'Node settings'}
    >
      {missing || !node ? (
        <p className="caption hd-faint" role="status" style={{ padding: 'var(--space-4)' }}>
          {missing ? WORKFLOW_NODE_UNAVAILABLE : 'Select a node.'}
        </p>
      ) : (
        <InspectorBody node={node} edits={edits} onField={onField ?? null} onReplaceAll={onReplaceAll} />
      )}
    </aside>
  )
}

function InspectorBody({
  node,
  edits,
  onField,
  onReplaceAll,
}: {
  readonly node: WorkflowEditorNode
  readonly edits: WorkflowDraftEdits
  readonly onField: ((fieldId: string, value: WorkflowDraftValue) => void) | null
  readonly onReplaceAll: (() => void) | null
}) {
  return (
    <>
      <div className="hd-inspector__head">
        {node.locked ? <Icon name="lock" size="sm" /> : null}
        <span className="hd-inspector__title">{node.title}</span>
        {node.locked ? null : (
          <button
            type="button"
            className="hd-btn hd-btn--icon hd-btn--sm"
            aria-label="Delete node"
            disabled
            aria-disabled="true"
            aria-describedby={WORKFLOW_EDITOR_HELP_ID}
          >
            <Icon name="x" size="sm" />
          </button>
        )}
      </div>
      <div className="hd-inspector__body hd-thin-scroll">
        {node.preface ? <p className="caption hd-faint" style={{ margin: 'var(--space-3) 0 0' }}>{node.preface}</p> : null}
        {node.sections.map((section) => (
          <section key={section.id} className="hd-inspector__section">
            <h3 className="hd-inspector__label" style={{ margin: 0 }}>
              {section.label}
            </h3>
            {section.fields.map((field) => (
              <Field
                key={field.id}
                field={field}
                value={draftFieldValue(edits, node.id, field)}
                editable={onField !== null && workflowFieldEditable(node, field)}
                onChange={(value) => onField?.(field.id, value)}
                onReplaceAll={onReplaceAll}
              />
            ))}
          </section>
        ))}
        {node.closing ? <p className="caption hd-faint" style={{ margin: 'var(--space-3) 0 0' }}>{node.closing}</p> : null}
      </div>
    </>
  )
}

function Field({
  field,
  value,
  editable,
  onChange,
  onReplaceAll,
}: {
  readonly field: WorkflowEditorField
  readonly value: WorkflowDraftValue | null
  readonly editable: boolean
  readonly onChange: (value: WorkflowDraftValue) => void
  readonly onReplaceAll: (() => void) | null
}) {
  if (field.kind === 'note') return <p className="caption hd-faint">{field.text}</p>
  if (field.kind === 'switch') return <SwitchField field={field} value={value} editable={editable} onChange={onChange} />
  if (field.kind === 'stepper') return <StepperField field={field} value={value} editable={editable} onChange={onChange} />
  if (field.kind === 'fallbacks') return <FallbacksField field={field} />
  if (field.kind === 'child-workflow') return <ChildWorkflowField field={field} onReplaceAll={onReplaceAll} />
  return <ValueField field={field} value={value} editable={editable} onChange={onChange} />
}
