import type { WorkflowDraftValue, WorkflowEditorField } from '../model'
import { Icon } from './Icon'

export const WORKFLOW_EDITOR_HELP_ID = 'workflow-editor-unavailable'

type FieldProps<K extends WorkflowEditorField['kind']> = {
  readonly field: Extract<WorkflowEditorField, { kind: K }>
  readonly value: WorkflowDraftValue | null
  readonly editable: boolean
  readonly onChange: (value: WorkflowDraftValue) => void
}

/** Disabled props for a control web cannot change; points at the shared explanation. */
function locked(editable: boolean) {
  return editable
    ? {}
    : { disabled: true, 'aria-disabled': true as const, 'aria-describedby': WORKFLOW_EDITOR_HELP_ID }
}

export function SwitchField({ field, value, editable, onChange }: FieldProps<'switch'>) {
  const checked = value === true
  return (
    <div className="hd-form-row">
      <span className="hd-form-row__label">
        {field.label}
        {field.hint ? <span className="hd-form-row__hint">{field.hint}</span> : null}
      </span>
      <button
        type="button"
        className="hd-switch"
        role="switch"
        aria-checked={checked}
        aria-label={field.label}
        onClick={() => onChange(!checked)}
        {...locked(editable)}
      />
    </div>
  )
}

export function StepperField({ field, value, editable, onChange }: FieldProps<'stepper'>) {
  const name = `${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}`
  const text = typeof value === 'string' ? value : field.value
  const count = /^\d+$/.test(text) ? Number(text) : null
  const canStep = editable && count !== null
  return (
    <div className="hd-form-row">
      <span className="hd-form-row__label">{field.label}</span>
      <div className="hd-stepper" role="group" aria-label={name}>
        <button
          type="button"
          className="hd-stepper__btn"
          aria-label={`Decrease ${name}`}
          onClick={() => count !== null && onChange(String(count - 1))}
          {...locked(canStep && (count ?? 0) > 1)}
        >
          <Icon name="minus" size="sm" />
        </button>
        <span className="hd-stepper__value" aria-live="polite">
          {text}
        </span>
        <button
          type="button"
          className="hd-stepper__btn"
          aria-label={`Increase ${name}`}
          onClick={() => count !== null && onChange(String(count + 1))}
          {...locked(canStep)}
        >
          <Icon name="plus" size="sm" />
        </button>
      </div>
    </div>
  )
}

export function FallbacksField({ field }: { readonly field: Extract<WorkflowEditorField, { kind: 'fallbacks' }> }) {
  return (
    <div>
      <button
        type="button"
        className="hd-form-row"
        aria-expanded="true"
        aria-controls={field.id}
        style={{ width: '100%', border: 0, background: 'transparent', padding: 0, color: 'var(--text)', font: 'inherit' }}
        {...locked(false)}
      >
        <span className="hd-form-row__label" style={{ textAlign: 'left' }}>
          {`Fallback harnesses (${field.entries.length})`}
        </span>
        <Icon name="chevron-down" size="sm" />
      </button>
      <div id={field.id} style={{ padding: 'var(--space-1) 0 0', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {field.entries.map((entry) => (
          <div key={entry} className="hd-row" style={{ fontSize: 13 }}>
            <Icon name="harness" size="sm" />
            <span>{entry}</span>
          </div>
        ))}
        <span className="hd-form-row__hint" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--text-tertiary)' }}>
          {field.hint}
        </span>
      </div>
    </div>
  )
}

export function ChildWorkflowField({
  field,
  onReplaceAll,
}: {
  readonly field: Extract<WorkflowEditorField, { kind: 'child-workflow' }>
  readonly onReplaceAll: (() => void) | null
}) {
  return (
    <>
      {field.unavailableKey !== null ? (
        <div className="hd-banner hd-banner--warning" role="status">
          <Icon name="alert" size="sm" />
          <div className="hd-banner__body">
            {`Unavailable workflow: ${field.unavailableKey}. Choose a replacement for this node, or replace all matching nodes below.`}
          </div>
        </div>
      ) : null}
      <div className="hd-form-row">
        <label className="hd-form-row__label" htmlFor={field.id}>
          {field.label}
        </label>
        <button type="button" id={field.id} className="hd-input hd-select" {...locked(false)}>
          <span>{field.value}</span>
          <Icon name="chevron-down" size="sm" />
        </button>
      </div>
      {field.unavailableKey !== null ? (
        <button
          type="button"
          className="hd-btn hd-btn--secondary"
          aria-haspopup="dialog"
          onClick={() => onReplaceAll?.()}
          {...locked(onReplaceAll !== null)}
        >
          Replace all matching nodes…
        </button>
      ) : null}
    </>
  )
}

export function ValueField({ field, value, editable, onChange }: FieldProps<'text' | 'choice'>) {
  const row = field.kind === 'text' && field.layout === 'row'
  const hidden = field.kind === 'text' && field.hideLabel === true
  const long = !row && field.kind === 'text' && (field.label === 'Instructions' || hidden)
  const stack = !row && (hidden || (field.kind === 'text' && !long))
  const labelClass = row
    ? 'hd-form-row__label'
    : `${long || field.kind === 'text' ? 'hd-field__label' : 'hd-form-row__label'}${hidden ? ' hd-sr' : ''}`
  const text = typeof value === 'string' ? value : field.value
  const textEditable = editable && field.kind === 'text'
  return (
    <div className={stack ? 'hd-field' : long ? 'hd-form-row hw-form-row--stack-narrow' : 'hd-form-row'}>
      <label className={labelClass} htmlFor={field.id}>
        {field.label}
      </label>
      {long ? (
        <textarea
          id={field.id}
          className="hd-input"
          rows={4}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          readOnly={!textEditable}
          {...locked(textEditable)}
        />
      ) : field.kind === 'choice' ? (
        <button type="button" id={field.id} className="hd-input hd-select" {...locked(false)}>
          <span>{field.value}</span>
          <Icon name="chevron-down" size="sm" />
        </button>
      ) : (
        <input
          id={field.id}
          className="hd-input"
          type="text"
          value={text}
          placeholder={field.value === '' ? 'Default' : undefined}
          onChange={(event) => onChange(event.target.value)}
          readOnly={!textEditable}
          {...locked(textEditable)}
        />
      )}
    </div>
  )
}
