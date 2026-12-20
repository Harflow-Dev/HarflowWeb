import type { CSSProperties } from 'react'
import type {
  OrchestratorPaneComposer,
  OrchestratorPaneItem,
  OrchestratorPaneLead,
  OrchestratorPaneView,
} from '../presentation/workflowRunOrchestratorPane'
import { ComposerEdgeViewport } from './ComposerEdgeViewport'
import { Icon } from './Icon'
import { RUN_STEER_UNAVAILABLE_ID } from './workflowRunUnavailable'

type Props = {
  readonly view: OrchestratorPaneView
  readonly onClose: () => void
  readonly onOpenNeedsYou?: () => void
}

const STATUS: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
  fontSize: 13,
  lineHeight: '18px',
}
const SECONDARY: CSSProperties = { ...STATUS, color: 'var(--text-secondary)' }

/**
 * Orchestrator conversation pane (HarflowDesign `workflow-run/orchestrator-*`).
 * Messages and Dismiss stay disabled in the mock; Close deselects the card.
 */
export function WorkflowRunOrchestratorPane({ view, onClose, onOpenNeedsYou }: Props) {
  return (
    <aside
      className={view.queueHost ? 'hd-pane hd-msgq-host' : 'hd-pane'}
      style={{ width: 460 }}
      aria-label="Selected orchestrator"
    >
      <div className="hd-pane__head">
        <span className="hd-topbar__title">Orchestrator</span>
        <span className="caption hd-faint">Always present</span>
        <span className="hd-topbar__spacer" />
        <button
          type="button"
          className="hd-btn hd-btn--icon hd-btn--sm"
          aria-label="Close"
          onClick={onClose}
        >
          <Icon name="x" size="sm" />
        </button>
      </div>
      <ComposerEdgeViewport scrollClassName="hd-scroll hd-thin-scroll">
        <div
          style={{
            padding: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
            minHeight: '100%',
          }}
        >
          {view.lead ? <Lead lead={view.lead} /> : null}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              paddingTop: 'var(--space-3)',
              borderTop: '1px solid var(--border)',
            }}
          >
            <span className="hd-inspector__label">CONVERSATION</span>
            {view.items.map((item) => (
              <Item key={item.key} item={item} />
            ))}
          </div>
        </div>
      </ComposerEdgeViewport>
      <OrchestratorComposer
        composer={view.composer}
        {...(onOpenNeedsYou ? { onOpenNeedsYou } : {})}
      />
    </aside>
  )
}

function Glyph({ kind }: { readonly kind: OrchestratorPaneLead['glyph'] }) {
  if (kind === 'cancelled') {
    return (
      <span className="hd-glyph hd-glyph--cancelled" aria-label="Cancelled">
        <Icon name="stop" size="sm" />
      </span>
    )
  }
  if (kind === 'running') {
    return <span className="hd-glyph hd-glyph--running is-animated" aria-label="Running" />
  }
  if (kind === 'attention') {
    return (
      <span className="hd-glyph hd-glyph--attention" aria-label="Needs you">
        <Icon name="hand" size="sm" />
      </span>
    )
  }
  if (kind === 'paused') {
    return (
      <span className="hd-glyph" aria-label="Paused">
        <Icon name="pause" size="sm" />
      </span>
    )
  }
  return (
    <span className="hd-glyph hd-glyph--done" aria-label="Done">
      <Icon name="check" size="sm" />
    </span>
  )
}

function Lead({ lead }: { readonly lead: OrchestratorPaneLead }) {
  return (
    <div>
      <div style={SECONDARY}>
        <Glyph kind={lead.glyph} />
        <span>{lead.text}</span>
      </div>
      {lead.caption ? (
        <p className="caption hd-faint" style={{ margin: 0 }}>
          {lead.caption}
        </p>
      ) : null}
    </div>
  )
}

function DismissRow() {
  return (
    <div className="hd-row" style={{ gap: 'var(--space-2)' }}>
      <button
        type="button"
        className="hd-btn hd-btn--ghost hd-btn--sm"
        aria-disabled="true"
        aria-describedby={RUN_STEER_UNAVAILABLE_ID}
      >
        Dismiss
      </button>
    </div>
  )
}

function Item({ item }: { readonly item: OrchestratorPaneItem }) {
  switch (item.kind) {
    case 'user':
      return <div className="hd-msg-user">{item.text}</div>
    case 'agent':
      return (
        <div className="hd-msg-agent">
          <p>{item.text}</p>
        </div>
      )
    case 'answered':
      return (
        <div style={{ ...STATUS, fontWeight: 500, color: 'var(--success)' }}>
          <Glyph kind="done" />
          <span>Answered</span>
        </div>
      )
    case 'status':
      return (
        <div style={SECONDARY}>
          {item.running ? <Glyph kind="running" /> : null}
          <span>{item.text}</span>
        </div>
      )
    case 'unknown':
      return (
        <div className="hd-msg-user hd-msgq" data-message="steering-unknown">
          <span className="hd-msgq__caption">Delivery unknown</span>
          <span className="hd-msgq__text">{item.text}</span>
          <span className="hd-msgq__note">{item.note}</span>
        </div>
      )
    case 'note':
      return (
        <div className="hd-rq-note" role="status">
          <p>{item.text}</p>
          {item.reason ? <p className="caption hd-faint">{item.reason}</p> : null}
          {item.dismiss ? <DismissRow /> : null}
        </div>
      )
    case 'dismiss':
      return <DismissRow />
  }
}

function OrchestratorComposer({
  composer,
  onOpenNeedsYou,
}: {
  readonly composer: OrchestratorPaneComposer
  readonly onOpenNeedsYou?: () => void
}) {
  const off = composer.locked
  return (
    <div style={{ flex: 'none', padding: 'var(--space-3)', borderTop: '1px solid var(--border)' }}>
      <form
        className="hd-composer"
        aria-label="Message the orchestrator"
        style={{
          padding: 'var(--space-2) var(--space-2) var(--space-2) var(--space-3)',
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onSubmit={(event) => {
          event.preventDefault()
        }}
      >
        {off ? <Icon name="lock" size="sm" /> : null}
        <label className="hd-sr" htmlFor="workflow-run-orchestrator-message">
          Message the orchestrator
        </label>
        <textarea
          id="workflow-run-orchestrator-message"
          className="hd-composer__input"
          rows={1}
          placeholder={composer.placeholder}
          disabled
          aria-disabled="true"
          aria-describedby={off ? undefined : RUN_STEER_UNAVAILABLE_ID}
          style={{ minHeight: off ? 40 : 24 }}
        />
        <button
          type="submit"
          className="hd-composer__send"
          aria-label="Send to the orchestrator"
          disabled
          aria-disabled="true"
          aria-describedby={off ? undefined : RUN_STEER_UNAVAILABLE_ID}
          style={{ width: 28, height: 28 }}
        >
          <Icon name="arrow-up" />
        </button>
      </form>
      {composer.note?.kind === 'text' ? (
        <p className="caption hd-gap-composer-note">{composer.note.text}</p>
      ) : null}
      {composer.note?.kind === 'open-needs-you' ? (
        <p className="caption hd-gap-composer-note">
          <button type="button" className="hd-link" onClick={() => onOpenNeedsYou?.()}>
            Open Needs you
          </button>
        </p>
      ) : null}
    </div>
  )
}
