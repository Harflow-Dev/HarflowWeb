import { useState } from 'react'
import type { WorkflowBuilderEntry, WorkflowBuilderSession } from '../model'
import { Icon } from './Icon'
import { WORKFLOW_BUILDER_UNAVAILABLE, WORKFLOW_BUILDER_UNAVAILABLE_ID } from './WorkflowAgentRequestDialog'

const INTRO = 'Workflow changes are shown on the canvas. Review the proposal, then apply and save when ready.'
const CANVAS_CHANGED =
  'The canvas changed after this request. Return to the canvas to keep your edits; open the proposal from history separately.'

/**
 * Workflow builder pane of Edit with agent and of a Generate run: transcript
 * and composer. Sending needs an engine builder web lacks. Generate mode has
 * no intro and no Close button.
 */
export function WorkflowBuilderPane({
  session,
  onClose,
  mode = 'edit',
}: {
  readonly session: WorkflowBuilderSession
  readonly onClose?: () => void
  readonly mode?: 'edit' | 'generate'
}) {
  return (
    <aside className="hd-pane hw-builder-pane" aria-label="Workflow builder">
      <div className="hd-pane__head">
        <span className="hd-topbar__title">Workflow builder</span>
        <span className="caption hd-faint">{session.builderLabel}</span>
        <span className="hd-topbar__spacer" />
        {onClose ? (
          <button type="button" className="hd-btn hd-btn--icon hd-btn--sm" aria-label="Close" onClick={onClose}>
            <Icon name="x" size="sm" />
          </button>
        ) : null}
      </div>
      <div className="hd-scroll" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {session.canvasChanged ? (
          <div className="hd-banner hd-banner--warning" role="status">
            <Icon name="alert" />
            <div className="hd-banner__body">{CANVAS_CHANGED}</div>
          </div>
        ) : null}
        {mode === 'edit' ? (
          <p className="body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {INTRO}
          </p>
        ) : null}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            paddingTop: 'var(--space-3)',
            borderTop: '1px solid var(--border)',
          }}
        >
          {session.entries.map((entry, index) => (
            <Entry key={index} entry={entry} />
          ))}
        </div>
      </div>
      <Composer session={session} mode={mode} />
    </aside>
  )
}

function Entry({ entry }: { readonly entry: WorkflowBuilderEntry }) {
  switch (entry.kind) {
    case 'request':
      return <div className="hd-msg-user">{entry.text}</div>
    case 'agent':
      return (
        <div className="hd-msg-agent">
          <p>{entry.parts.map((part, index) => (typeof part === 'string' ? part : <code key={index}>{part.code}</code>))}</p>
        </div>
      )
    case 'tool':
      return (
        <div className="hd-tool">
          <div className="hd-tool__head">
            <Icon name="workflow" size="sm" />
            <span className="hd-tool__summary">{entry.summary}</span>
            <span className="hd-tool__meta">{entry.elapsed}</span>
          </div>
        </div>
      )
    case 'status':
      return <Status tone={entry.tone} text={entry.text} />
    case 'reason':
      return <p className="hd-gap-reason">{entry.text}</p>
  }
}

const STATUS_ICON = { done: 'check', failed: 'x', cancelled: 'stop' } as const

function Status({ tone, text }: { readonly tone: 'running' | 'done' | 'failed' | 'cancelled'; readonly text: string }) {
  return (
    <div className={`hd-gap-status hd-gap-status--${tone}`} role="status">
      <span className={`hd-glyph hd-glyph--${tone}`} aria-hidden="true">
        {tone === 'running' ? null : <Icon name={STATUS_ICON[tone]} size="sm" />}
      </span>
      <span>{text}</span>
    </div>
  )
}

/** Locked while the builder starts, works, was cancelled or saved a generated draft; Send stays off on web. */
function Composer({ session, mode }: { readonly session: WorkflowBuilderSession; readonly mode: 'edit' | 'generate' }) {
  const [text, setText] = useState('')
  const ended = session.phase === 'failed' || session.phase === 'cancelled'
  const placeholder = ended || mode === 'generate' ? 'Message the workflow builder' : 'Describe the changes'
  const locked =
    session.phase === 'starting' ||
    session.phase === 'working' ||
    session.phase === 'cancelled' ||
    session.phase === 'saved'
  return (
    <div style={{ flex: 'none', padding: 'var(--space-3)', borderTop: '1px solid var(--border)' }}>
      <form
        className="hd-composer hw-builder-composer"
        aria-label="Builder message"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="hd-sr" htmlFor="workflow-builder-message">
          {placeholder}
        </label>
        <textarea
          id="workflow-builder-message"
          className="hd-composer__input"
          rows={1}
          placeholder={placeholder}
          disabled={locked}
          value={locked ? '' : text}
          onChange={(event) => setText(event.target.value)}
        />
        <p id={`${WORKFLOW_BUILDER_UNAVAILABLE_ID}-send`} className="hd-sr">
          {WORKFLOW_BUILDER_UNAVAILABLE}
        </p>
        <button
          type="submit"
          className="hd-composer__send"
          aria-label="Send"
          disabled
          aria-describedby={`${WORKFLOW_BUILDER_UNAVAILABLE_ID}-send`}
        >
          <Icon name="arrow-up" />
        </button>
      </form>
    </div>
  )
}
