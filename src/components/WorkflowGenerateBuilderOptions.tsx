import { useRef, type ReactNode } from 'react'
import type { WorkflowBuilderAgent } from '../model'
import {
  workflowBuilderLabel,
  type WorkflowGenerateAgentForm,
  type WorkflowGenerateAgentTarget,
  type WorkflowGenerateCommand,
  type WorkflowGenerateForm,
} from '../presentation'
import { Icon } from './Icon'
import { useMenuDismiss } from './useMenuDismiss'
import { WORKFLOW_GENERATE_UNAVAILABLE_ID } from './workflowGenerateExplanation'

type Dispatch = (command: WorkflowGenerateCommand) => void

/**
 * Move up and Move down stay off: web keeps one seeded fallback and no order to change.
 *
 * The Builder pill of the Generate page and its Builder options popover. The
 * turn limit and the Caller approvals switch edit the form; Harness, Model,
 * Effort, Remove and Add fallback need a harness catalog web lacks.
 */
export function WorkflowGenerateBuilderOptions({ form, onCommand }: { readonly form: WorkflowGenerateForm; readonly onCommand: Dispatch }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const open = form.optionsOpen
  useMenuDismiss(open, anchor, () => onCommand({ kind: 'options', open: false }))
  return (
    <span ref={anchor} className="hd-popover-anchor">
      <button
        type="button"
        className={`hd-pill${open ? ' is-open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onCommand({ kind: 'options', open: !open })}
      >
        <Icon name="harness" />
        <span className="hd-pill__label">Builder: {workflowBuilderLabel(form.builder.agent)}</span>
        <Icon name="chevron-down" />
      </button>
      {open ? <Popover form={form} onCommand={onCommand} /> : null}
    </span>
  )
}

function Popover({ form, onCommand }: { readonly form: WorkflowGenerateForm; readonly onCommand: Dispatch }) {
  const count = form.fallbacks.length
  return (
    <div className="hd-menu hd-gap-popover" role="dialog" aria-label="Builder options">
      <div className="hd-menu__label" role="presentation">
        Workflow builder
      </div>
      <div className="hd-gap-popover__body" tabIndex={0} role="group" aria-label="Builder agent options">
        <AgentFields prefix="gbo" target="builder" value={form.builder} onCommand={onCommand} />
        <button
          type="button"
          className="hd-gap-disclosure"
          aria-expanded={form.fallbacksOpen}
          aria-controls="gbo-fb"
          onClick={() => onCommand({ kind: 'fallbacks', open: !form.fallbacksOpen })}
        >
          <span>Fallback harnesses ({count})</span>
          <Icon name="chevron-down" />
        </button>
        {form.fallbacksOpen ? (
          <div id="gbo-fb" className="hd-gap-fallbacks">
            {form.fallbacks.map((fallback, index) => (
              <Fallback key={index} index={index} value={fallback} onCommand={onCommand} />
            ))}
            <div className="hd-gap-add-row">
              <Unavailable className="hd-btn hd-btn--ghost hd-btn--sm">
                <Icon name="plus" />
                Add fallback
              </Unavailable>
            </div>
            <span className="hd-form-row__hint hd-gap-hint">
              Tried in order for confirmed quota, model or availability failures.
            </span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Fallback({
  index,
  value,
  onCommand,
}: {
  readonly index: number
  readonly value: WorkflowGenerateAgentForm
  readonly onCommand: Dispatch
}) {
  const n = index + 1
  return (
    <div className="hd-gap-fallback">
      <div className="hd-gap-fallback__head">
        <span className="hd-gap-fallback__title">Fallback {n}</span>
        <span className="hd-topbar__spacer" />
        <button type="button" className="hd-btn hd-btn--icon hd-btn--sm" aria-label={`Move fallback ${n} up`} disabled>
          <Icon name="arrow-up" />
        </button>
        <button
          type="button"
          className="hd-btn hd-btn--icon hd-btn--sm hd-gap-flip"
          aria-label={`Move fallback ${n} down`}
          disabled
        >
          <Icon name="arrow-up" />
        </button>
        <Unavailable className="hd-btn hd-btn--icon hd-btn--sm" label={`Remove fallback ${n}`}>
          <Icon name="minus" />
        </Unavailable>
      </div>
      <AgentFields prefix={`gbo-f${n}`} target={index} value={value} onCommand={onCommand} />
    </div>
  )
}

function AgentFields({
  prefix,
  target,
  value,
  onCommand,
}: {
  readonly prefix: string
  readonly target: WorkflowGenerateAgentTarget
  readonly value: WorkflowGenerateAgentForm
  readonly onCommand: Dispatch
}) {
  const agent: WorkflowBuilderAgent | null = value.agent
  return (
    <>
      <div className="hd-gap-grid">
        <SelectField id={`${prefix}-h`} label="Harness" value={agent?.harness ?? 'Default'} />
        <SelectField id={`${prefix}-m`} label="Model" value={agent?.model ?? 'Default'} />
      </div>
      <div className="hd-gap-grid">
        <SelectField id={`${prefix}-e`} label="Effort" value="Default" />
        <div className="hd-field">
          <label className="hd-field__label" htmlFor={`${prefix}-t`}>
            Turn limit
          </label>
          <input
            id={`${prefix}-t`}
            className="hd-input"
            type="text"
            inputMode="numeric"
            placeholder="Default"
            value={value.turnLimit}
            onChange={(event) => onCommand({ kind: 'turn-limit', target, value: event.target.value })}
          />
        </div>
      </div>
      <div className="hd-form-row hd-gap-switch-row">
        <span id={`${prefix}-c-l`} className="hd-form-row__label">
          Caller approvals: ask before each eligible action
        </span>
        <button
          type="button"
          className="hd-switch"
          role="switch"
          aria-checked={value.callerApprovals}
          aria-labelledby={`${prefix}-c-l`}
          onClick={() => onCommand({ kind: 'caller-approvals', target, value: !value.callerApprovals })}
        />
      </div>
    </>
  )
}

function SelectField({ id, label, value }: { readonly id: string; readonly label: string; readonly value: string }) {
  return (
    <div className="hd-field">
      <label className="hd-field__label" htmlFor={id}>
        {label}
      </label>
      <button
        type="button"
        id={id}
        className="hd-input hd-select"
        aria-disabled="true"
        aria-describedby={WORKFLOW_GENERATE_UNAVAILABLE_ID}
      >
        <span>{value}</span>
        <Icon name="chevron-down" />
      </button>
    </div>
  )
}

function Unavailable({
  className,
  label,
  children,
}: {
  readonly className: string
  readonly label?: string
  readonly children: ReactNode
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-disabled="true"
      aria-describedby={WORKFLOW_GENERATE_UNAVAILABLE_ID}
    >
      {children}
    </button>
  )
}
