import { useEffect, useRef } from 'react'
import type { WorkflowEditorDefinition } from '../model'
import { Icon } from './Icon'
import { TopbarConnection } from './TopbarConnection'
import { TopbarMeta } from './TopbarMeta'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'
import { WorkflowEditorMoreMenu, type WorkflowEditorMoreMenuProps } from './WorkflowEditorMoreMenu'

export type WorkflowEditorTopbarProps = {
  /** Null while the definition could not be loaded (load failed). */
  readonly definition: WorkflowEditorDefinition | null
  readonly title: string
  readonly dirty: boolean
  readonly name: string
  readonly nameFocusRequest: number
  /** Accessible name for the disabled Save, when it differs from "Save". */
  readonly saveLabel: string | null
  readonly onClose: () => void
  readonly onName: (value: string) => void
  readonly onDiscard: (() => void) | null
  /** Opens the Edit with agent request sheet; null while nothing is loaded. */
  readonly onAgent: (() => void) | null
  /** More actions menu; null while nothing is loaded. */
  readonly more: WorkflowEditorMoreMenuProps | null
}

export function WorkflowEditorTopbar(props: WorkflowEditorTopbarProps) {
  const { definition, dirty, saveLabel, onClose, onDiscard, onAgent, more } = props
  const loaded = definition !== null
  return (
    <div className="hd-topbar">
      <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" onClick={onClose}>
        <Icon name="arrow-left" size="sm" />
        Workflows
      </button>
      <Title {...props} />
      {definition ? <TopbarMeta>{metaText(definition, dirty)}</TopbarMeta> : null}
      <span className="hd-topbar__spacer" />
      {loaded && onAgent ? (
        <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" aria-haspopup="dialog" onClick={onAgent}>
          <Icon name="sparkle" size="sm" />
          Edit with agent
        </button>
      ) : (
        <Locked label="Edit with agent" className="hd-btn hd-btn--ghost hd-btn--sm" icon="sparkle" />
      )}
      {loaded && more ? (
        <WorkflowEditorMoreMenu {...more} />
      ) : (
        <Locked label="More actions" className="hd-btn hd-btn--icon hd-btn--sm" icon="more" iconOnly />
      )}
      {loaded && onDiscard ? (
        <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" aria-haspopup="dialog" onClick={onDiscard}>
          Discard
        </button>
      ) : (
        <Locked label="Discard" className="hd-btn hd-btn--ghost hd-btn--sm" />
      )}
      <Locked label="Save" accessibleName={saveLabel} className="hd-btn hd-btn--secondary hd-btn--sm" />
      <Locked
        label="Run"
        accessibleName={dirty ? 'Run, save changes first' : null}
        className="hd-btn hd-btn--primary hd-btn--sm"
        icon="play"
      />
      <TopbarConnection />
    </div>
  )
}

function metaText(definition: WorkflowEditorDefinition, dirty: boolean): string {
  if (definition.neverSaved === true) return 'Unsaved changes'
  return dirty ? `Unsaved changes · ${definition.revisionLabel}` : definition.revisionLabel
}

function Title({ definition, title, name, nameFocusRequest, onName }: WorkflowEditorTopbarProps) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const field = input.current
    if (nameFocusRequest === 0 || !field) return
    field.focus()
    field.setSelectionRange(field.value.length, field.value.length)
  }, [nameFocusRequest])
  if (definition?.neverSaved !== true) return <span className="hd-topbar__title">{title}</span>
  return (
    <input
      ref={input}
      className="hd-input hd-topbar__title hd-workflow-name"
      aria-label="Workflow name"
      placeholder="New workflow"
      type="text"
      value={name}
      autoComplete="off"
      spellCheck={false}
      onChange={(event) => onName(event.target.value)}
    />
  )
}

function Locked({
  label,
  className,
  icon,
  iconOnly = false,
  accessibleName = null,
}: {
  readonly label: string
  readonly className: string
  readonly icon?: 'sparkle' | 'play' | 'more'
  readonly iconOnly?: boolean
  readonly accessibleName?: string | null
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={iconOnly ? label : (accessibleName ?? undefined)}
      disabled
      aria-disabled="true"
      aria-describedby={WORKFLOW_EDITOR_HELP_ID}
    >
      {icon ? <Icon name={icon} size="sm" /> : null}
      {iconOnly ? null : label}
    </button>
  )
}
