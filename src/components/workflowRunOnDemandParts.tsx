import type { InlineRun, WorkflowRunOnDemand, WorkflowRunOnDemandCall } from '../model'
import type { RunComposerLock } from '../presentation/workflowRunMessageLocks'
import { Icon } from './Icon'
import {
  RUN_CALL_UNAVAILABLE_ID,
  RUN_TOOL_UNAVAILABLE_ID,
} from './workflowRunUnavailable'

export function CallList({ detail }: { readonly detail: WorkflowRunOnDemand }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <span className="hd-inspector__label">CALLS</span>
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
 * Blank composer: no Send now (Design blank-task composer). A cancelled run
 * locks it with the reason (Design `cancelled-node-locked`).
 */
export function NodeComposer({
  title,
  lock = { kind: 'open' },
}: {
  readonly title: string
  readonly lock?: RunComposerLock
}) {
  const reason = lock.kind === 'locked' ? lock.reason : null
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
          placeholder={reason ?? 'Message this node'}
          disabled
          aria-disabled="true"
          aria-describedby={reason !== null ? undefined : RUN_CALL_UNAVAILABLE_ID}
          style={{ minHeight: reason !== null ? 40 : 24 }}
        />
        <button
          type="submit"
          className="hd-composer__send"
          aria-label={`Send to ${title}`}
          disabled
          aria-disabled="true"
          aria-describedby={reason !== null ? undefined : RUN_CALL_UNAVAILABLE_ID}
          style={{ width: 28, height: 28 }}
        >
          <Icon name="arrow-up" />
        </button>
      </form>
    </div>
  )
}
