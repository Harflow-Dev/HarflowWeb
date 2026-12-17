import { useEffect, useRef } from 'react'
import type { WorkflowNodeId } from '../model'
import type { WorkflowEditorStatus } from '../presentation'
import { Icon } from './Icon'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'

const ROW_STYLE = {
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px var(--space-4)',
  borderTop: '1px solid var(--border)',
} as const

type Props = {
  readonly status: WorkflowEditorStatus
  /** "6 nodes · 2 on demand". */
  readonly counts: string
  /** Read-only preview wording for a clean draft. */
  readonly cleanText: string
  readonly menuOpen: boolean
  readonly onMenu: (open: boolean) => void
  readonly onReference: (id: WorkflowNodeId) => void
}

/** Status row under the canvas. A saved-version conflict takes the row over. */
export function WorkflowEditorStatusRow(props: Props) {
  const { status, counts } = props
  if (status.kind === 'conflict') return <ConflictRow message={status.message} detail={status.detail} />
  if (status.kind === 'missing') return <MissingRow {...props} status={status} />
  return (
    <div className="caption hd-faint" role="status" style={ROW_STYLE}>
      {status.kind === 'ready' ? <StatusGlyph kind="done" /> : null}
      {status.kind === 'checking' ? <StatusGlyph kind="running" /> : null}
      {status.kind === 'problem' ? <StatusGlyph kind="failed" /> : null}
      <span>{rowText(status, counts, props.cleanText)}</span>
    </div>
  )
}

function rowText(status: WorkflowEditorStatus, counts: string, cleanText: string): string {
  if (status.kind === 'clean') return cleanText
  if (status.kind === 'ready') return `${counts} · Ready to save`
  if (status.kind === 'checking') return `Checking workflow… · ${counts}`
  if (status.kind === 'name-required') return `Enter a workflow name. · ${counts}`
  return status.kind === 'problem' ? `${status.message} · ${counts}` : counts
}

function StatusGlyph({ kind }: { readonly kind: 'done' | 'running' | 'failed' }) {
  if (kind === 'running') {
    return <span className="hd-glyph hd-glyph--running" aria-hidden="true" style={{ width: 14, height: 14 }} />
  }
  return (
    <span className={`hd-glyph hd-glyph--${kind}`} aria-hidden="true" style={{ width: 14, height: 14 }}>
      <Icon name={kind === 'done' ? 'check' : 'x'} size="sm" />
    </span>
  )
}

function ConflictRow({ message, detail }: { readonly message: string; readonly detail: string | null }) {
  return (
    <div className="hd-banner hd-banner--warning hd-gap-banner-row">
      <Icon name="alert" size="sm" />
      <div className="hd-banner__body" role="status">
        {message}
        {detail ? <div className="caption hd-faint">{detail}</div> : null}
      </div>
      <button
        type="button"
        className="hd-btn hd-btn--secondary hd-btn--sm"
        disabled
        aria-disabled="true"
        aria-describedby={WORKFLOW_EDITOR_HELP_ID}
      >
        Save copy and reload
      </button>
    </div>
  )
}

function MissingRow({
  status,
  counts,
  menuOpen,
  onMenu,
  onReference,
}: Props & { readonly status: Extract<WorkflowEditorStatus, { kind: 'missing' }> }) {
  const anchor = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!menuOpen) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !anchor.current?.contains(event.target as Node)) {
        onMenu(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [menuOpen, onMenu])
  const label = `${status.count} missing workflow reference${status.count === 1 ? '' : 's'}`
  return (
    <div className="caption hd-faint" style={ROW_STYLE}>
      <span className="hd-gap-warn" role="status">
        <Icon name="alert" size="sm" />
        <span>{`${label} · ${counts}`}</span>
      </span>
      <span className="hd-topbar__spacer" />
      <span ref={anchor} className="hd-gap-menu-anchor hd-gap-menu-anchor--up">
        <button
          type="button"
          className="hd-btn hd-btn--ghost hd-btn--sm"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => onMenu(!menuOpen)}
        >
          Review missing workflows
        </button>
        {menuOpen ? (
          <div className="hd-menu" role="menu" aria-label="Missing workflows">
            {status.references.map((reference) => (
              <button
                key={reference.path}
                type="button"
                className="hd-menu__item"
                role="menuitem"
                aria-disabled={reference.nodeId === null ? 'true' : undefined}
                onClick={() => {
                  if (reference.nodeId === null) return
                  onReference(reference.nodeId)
                  onMenu(false)
                }}
              >
                <span className="hd-menu__item-body">{reference.path}</span>
              </button>
            ))}
            {status.mayBeMore ? (
              <>
                <div className="hd-menu__sep" role="separator" />
                <div className="hd-menu__label" role="presentation">
                  Additional missing references may remain; validate again after repairs.
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </span>
    </div>
  )
}
