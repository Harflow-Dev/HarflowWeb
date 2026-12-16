import type { InlineRun, WorkflowRunOnDemand, WorkflowRunOnDemandCall } from '../model'
import { QUEUED_MESSAGE_COPY } from '../presentation'
import type { RunComposerLock } from '../presentation/workflowRunMessageLocks'
import { Icon } from './Icon'
import {
  RUN_CALL_UNAVAILABLE_ID,
  RUN_TOOL_UNAVAILABLE_ID,
} from './workflowRunUnavailable'

/** Design wording (`workflow-run/node-message-unavailable`). */
export const NOT_CALLED_YET = 'Not called yet.'

export function CallList({ detail }: { readonly detail: WorkflowRunOnDemand }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <span className="hd-inspector__label">CALLS</span>
      {detail.calls.length === 0 ? (
        // Design node-message-unavailable: the never-called node lists no calls.
        <span className="caption hd-faint" style={{ padding: '8px var(--space-2)' }}>
          {NOT_CALLED_YET}
        </span>
      ) : null}
      {detail.calls.map((row) => (
        <div
          key={row.id}
          data-highlighted={row.highlighted ? 'true' : 'false'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: '8px var(--space-2)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 13,
            lineHeight: '18px',
            background: row.highlighted ? 'var(--surface-active)' : undefined,
          }}
        >
          <CallGlyph
            needsYou={Boolean(detail.inspectorApprovals?.length)}
            highlighted={row.highlighted}
          />
          <span
            style={{
              flex: '1 1 auto',
              minWidth: 0,
              fontWeight: row.highlighted ? 600 : undefined,
            }}
          >
            {row.label}
          </span>
          <DisabledOpenTask />
        </div>
      ))}
    </div>
  )
}

function CallGlyph({
  needsYou,
  highlighted,
}: {
  readonly needsYou: boolean
  readonly highlighted: boolean
}) {
  if (needsYou && highlighted) {
    return (
      <span className="hd-glyph hd-glyph--attention" aria-label="Needs you">
        <Icon name="hand" size="sm" />
      </span>
    )
  }
  return (
    <span className="hd-glyph hd-glyph--done" aria-label="Done">
      <Icon name="check" size="sm" />
    </span>
  )
}

function DisabledOpenTask() {
  return (
    <button
      type="button"
      className="hd-link"
      disabled
      aria-disabled="true"
      aria-describedby={RUN_CALL_UNAVAILABLE_ID}
      style={{
        background: 'none',
        border: 0,
        padding: 0,
        font: 'inherit',
        opacity: 0.45,
        cursor: 'default',
      }}
    >
      Open task
    </button>
  )
}

const CALL_SECTION_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-3)',
  paddingTop: 'var(--space-3)',
  borderTop: '1px solid var(--border)',
} as const

/** Full call body (caption + activity). Default on-demand inspector. */
export function ShownCall({ call }: { readonly call: WorkflowRunOnDemandCall }) {
  return (
    <div style={CALL_SECTION_STYLE}>
      <span className="caption hd-faint">{call.caption}</span>
      <CallActivityBody call={call} />
    </div>
  )
}

/** User / agent / tool rows under a call caption (or under inserted approvals). */
export function CallActivityBody({
  call,
}: {
  readonly call: WorkflowRunOnDemandCall
}) {
  return (
    <>
      <div className="hd-msg-user">{call.userMessage}</div>
      <div className="hd-msg-agent">
        <p>
          <InlineRuns runs={call.agentRuns} />
        </p>
      </div>
      <div className="hd-tool">
        <button
          type="button"
          className="hd-tool__head"
          disabled
          aria-disabled="true"
          aria-expanded={false}
          aria-describedby={RUN_TOOL_UNAVAILABLE_ID}
        >
          <Icon name="terminal" size="sm" />
          <span className="hd-tool__summary">
            Ran <code>{call.tool.summary}</code>
          </span>
          <span className="hd-tool__meta">{call.tool.duration}</span>
          <Icon name="chevron-right" size="sm" />
        </button>
      </div>
      {call.result ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            fontSize: 13,
            lineHeight: '18px',
            fontWeight: 500,
            color: 'var(--success)',
          }}
        >
          <span className="hd-glyph hd-glyph--done" aria-label="Done">
            <Icon name="check" size="sm" />
          </span>
          <span>{call.result}</span>
        </div>
      ) : null}
    </>
  )
}

function InlineRuns({ runs }: { readonly runs: readonly InlineRun[] }) {
  return runs.map((run, index) =>
    run.kind === 'code' ? (
      <code key={index}>{run.value}</code>
    ) : (
      <span key={index}>{run.value}</span>
    ),
  )
}

/**
 * The on-demand node composer (Design blank-task composer). Open, it is the
 * mock-unavailable composer, with Send now beside Send while a message is
 * queued (`node-message-queued`). A cancelled run or a never-called node
 * locks it with the reason as its placeholder (`cancelled-node-locked`,
 * `node-message-unavailable`); a runtime without messages empties and
 * disables it (`messages-unsupported`).
 */
export function NodeComposer({
  title,
  lock = { kind: 'open' },
  sendNow = false,
}: {
  readonly title: string
  readonly lock?: RunComposerLock
  readonly sendNow?: boolean
}) {
  const reason = lock.kind === 'locked' ? lock.reason : null
  // A locked or unsupported composer says nothing about the mock: the lock
  // (or, unsupported, nothing at all) is the reason.
  const describedBy = lock.kind === 'open' ? RUN_CALL_UNAVAILABLE_ID : undefined
  const placeholder = reason ?? (lock.kind === 'unsupported' ? '' : 'Message this node')
  return (
    <div
      style={{
        flex: 'none',
        padding: 'var(--space-1) var(--space-3) var(--space-3)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <form
        className="hd-composer"
        aria-label="Message this node"
        style={{
          padding: 'var(--space-2) var(--space-2) var(--space-2) var(--space-3)',
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onSubmit={(event) => {
          event.preventDefault()
        }}
      >
        {reason !== null ? <Icon name="lock" size="sm" /> : null}
        <label className="hd-sr" htmlFor="workflow-run-node-message">
          Message this node
        </label>
        <textarea
          id="workflow-run-node-message"
          className="hd-composer__input"
          rows={1}
          placeholder={placeholder}
          disabled
          aria-disabled="true"
          aria-describedby={describedBy}
          style={{ minHeight: reason !== null ? 40 : 24 }}
        />
        {sendNow ? (
          <button
            type="button"
            className="hd-btn hd-btn--ghost hd-btn--sm"
            disabled
            aria-disabled="true"
            aria-describedby={describedBy}
            title={QUEUED_MESSAGE_COPY.sendNowTitle}
          >
            {QUEUED_MESSAGE_COPY.sendNowLabel}
          </button>
        ) : null}
        <button
          type="submit"
          className="hd-composer__send"
          aria-label={`Send to ${title}`}
          disabled
          aria-disabled="true"
          aria-describedby={describedBy}
          style={{ width: 28, height: 28 }}
        >
          <Icon name="arrow-up" />
        </button>
      </form>
    </div>
  )
}
