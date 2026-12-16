import type { FormEvent } from 'react'
import type { EngineRefusalFact, SettingsHarnessFact } from '../model'
import { CodeSpans } from './CodeSpans'
import { Icon } from './Icon'
import { SettingsRefusalCode } from './SettingsRefusalCode'
import {
  HINT_COPY,
  LIST_COPY,
  MCP_APPROVALS_EMPTY,
  MCP_APPROVALS_HINT_EXACT,
  PLACEHOLDER,
  PLACEHOLDER_EXACT,
  panelView,
} from './settingsMcpApprovalsView'

const MISSING_COPY = 'MCP approvals for this harness are unavailable.'
function mcpApprovalsPanelId(harnessId: string): string {
  return `mcp-approvals-${harnessId}`
}

type ToggleProps = {
  readonly harnessId: string
  readonly harnessLabel: string
  readonly expanded: boolean
  readonly onToggle: () => void
}

/** Disclosure for one harness. It does not change approvals. */
export function McpApprovalsToggle({
  harnessId,
  harnessLabel,
  expanded,
  onToggle,
}: ToggleProps) {
  return (
    <button
      type="button"
      className="hd-btn hd-btn--secondary"
      aria-expanded={expanded}
      aria-controls={mcpApprovalsPanelId(harnessId)}
      aria-label={`MCP approvals for ${harnessLabel}`}
      onClick={onToggle}
    >
      {expanded ? <Icon name="chevron-down" size="sm" /> : null}
      MCP approvals
    </button>
  )
}

type PanelProps = {
  readonly row: SettingsHarnessFact
  readonly unavailableId: string
  /** Value typed in the field (session chrome). */
  readonly draft?: string | null
  /** A refused change of these approvals (session chrome). */
  readonly refusal?: EngineRefusalFact | null
}

/**
 * Inline settings/mcp-approvals panel for the harness that owns the facts.
 * Missing or unknown facts stay an unavailable note. Every control that
 * would change approvals stays unavailable.
 */
export function McpApprovalsPanel({
  row,
  unavailableId,
  draft = null,
  refusal = null,
}: PanelProps) {
  const approvals = row.approvals
  if (approvals === null || approvals.kind === 'unknown') {
    return <MissingApprovals row={row} />
  }
  const view = panelView(approvals)
  const inputId = `mcp-new-${row.id}`
  const hintId = `mcp-hint-${row.id}`
  return (
    <div id={mcpApprovalsPanelId(row.id)} role="region" aria-label={regionName(row)} style={panelStyle}>
      <p className="caption hd-faint" style={{ margin: 0 }}>
        {LIST_COPY}
      </p>
      {view.configPath !== null ? (
        <p
          className="caption hd-faint"
          style={{ margin: 0, fontFamily: 'var(--font-mono)', userSelect: 'text' }}
        >
          {view.configPath}
        </p>
      ) : null}
      {view.detail !== null ? (
        <p className="caption hd-faint" style={{ margin: 0 }}>
          {view.detail}
        </p>
      ) : null}
      {view.failure !== null ? (
        <p className="hd-hs-error" role="alert">
          <CodeSpans text={view.failure} />
        </p>
      ) : null}
      {refusal !== null ? (
        <>
          <p className="hd-hs-error" role="alert">
            {refusal.message}
          </p>
          <SettingsRefusalCode code={refusal.code} />
        </>
      ) : null}
      {view.sentence !== null ? (
        <p className="hd-hs-sentence" role="status">
          {view.sentence}
        </p>
      ) : null}
      {view.empty ? (
        <p className="hd-hs-empty" role="status">
          {MCP_APPROVALS_EMPTY}
        </p>
      ) : null}
      {view.entries.map((entry) => (
        <ApprovalRow key={entry} entry={entry} unavailableId={unavailableId} />
      ))}
      <ApprovalForm
        inputId={inputId}
        hintId={hintId}
        unavailableId={unavailableId}
        draft={view.fieldOff ? null : draft}
        wildcards={view.wildcards}
      />
    </div>
  )
}

function MissingApprovals({ row }: { readonly row: SettingsHarnessFact }) {
  return (
    <div id={mcpApprovalsPanelId(row.id)} role="region" aria-label={regionName(row)} style={panelStyle}>
      <p className="caption hd-faint" role="status" style={{ margin: 0 }}>
        {MISSING_COPY}
      </p>
    </div>
  )
}

function ApprovalForm({
  inputId,
  hintId,
  unavailableId,
  draft,
  wildcards,
}: {
  readonly inputId: string
  readonly hintId: string
  readonly unavailableId: string
  readonly draft: string | null
  readonly wildcards: boolean
}) {
  return (
    <form
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--space-2)',
        paddingLeft: 'var(--space-3)',
      }}
      onSubmit={keepList}
    >
      <div className="hd-field" style={{ flex: 1 }}>
        <label className="hd-sr" htmlFor={inputId}>
          Tool approval
        </label>
        <input
          id={inputId}
          className="hd-input"
          type="text"
          placeholder={wildcards ? PLACEHOLDER : PLACEHOLDER_EXACT}
          value={draft ?? ''}
          disabled
          readOnly
          aria-disabled="true"
          aria-describedby={`${hintId} ${unavailableId}`}
        />
        <span id={hintId} className="hd-field__hint">
          {wildcards ? HINT_COPY : MCP_APPROVALS_HINT_EXACT}
        </span>
      </div>
      <button
        type="submit"
        className="hd-btn hd-btn--secondary"
        disabled
        aria-disabled="true"
        aria-describedby={unavailableId}
        style={{ opacity: 0.45, cursor: 'default' }}
      >
        Add approval
      </button>
      <button
        type="button"
        className="hd-btn hd-btn--ghost"
        disabled
        aria-disabled="true"
        aria-describedby={unavailableId}
        style={{ opacity: 0.45, cursor: 'default' }}
      >
        Refresh
      </button>
    </form>
  )
}

function ApprovalRow({
  entry,
  unavailableId,
}: {
  readonly entry: string
  readonly unavailableId: string
}) {
  return (
    <div className="hd-form-row" style={{ minHeight: 36, paddingLeft: 'var(--space-3)' }}>
      <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
        {entry}
      </code>
      <button
        type="button"
        className="hd-btn hd-btn--ghost hd-btn--sm"
        aria-label={`Remove approval ${entry}`}
        disabled
        aria-disabled="true"
        aria-describedby={unavailableId}
        style={{ opacity: 0.45, cursor: 'default' }}
      >
        Remove
      </button>
    </div>
  )
}

function regionName(row: SettingsHarnessFact): string {
  return `MCP approvals for ${row.label}`
}

function keepList(event: FormEvent<HTMLFormElement>): void {
  event.preventDefault()
}

const panelStyle = {
  marginLeft: 44,
  padding: 'var(--space-2) 0 var(--space-3)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-2)',
} as const
