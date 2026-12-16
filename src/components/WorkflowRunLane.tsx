import type { InlineRun } from '../model'
import type { WorkflowRunLane, WorkflowRunLaneBlock } from '../presentation'
import { partitionQueuedMessages, queuedMessageView } from '../presentation'
import type { RunComposerLock } from '../presentation/workflowRunMessageLocks'
import { ComposerEdgeViewport } from './ComposerEdgeViewport'
import { Icon, type IconName } from './Icon'
import { LaneEndRow } from './ParallelGroupLaneParts'
import { QueuedMessageBubbles } from './QueuedMessageBubbles'
import { WorkflowRunLaneComposer } from './WorkflowRunLaneComposer'
import {
  RUN_LANE_UNAVAILABLE_ID,
  RUN_TOOL_UNAVAILABLE_ID,
  WORKFLOW_RUN_LANE_EXPLANATION,
  WORKFLOW_RUN_TOOL_EXPLANATION,
} from './workflowRunUnavailable'

type Props = {
  readonly lane: WorkflowRunLane
  readonly laneUnavailableId?: string
  readonly laneExplanation?: string
  readonly toolUnavailableId?: string
  readonly toolExplanation?: string
  /** When false, the working glyph stays still. Defaults to animated. */
  readonly animateWorking?: boolean
  /** The composer's lock for this run (Design run-message-locks). Defaults to open. */
  readonly composerLock?: RunComposerLock
}

/**
 * One read-only Parallel lane. Composers and lane actions stay disabled; a
 * settled or cancelling run locks the composer with the reason.
 */
export function WorkflowRunLane({
  lane,
  laneUnavailableId = RUN_LANE_UNAVAILABLE_ID,
  laneExplanation = WORKFLOW_RUN_LANE_EXPLANATION,
  toolUnavailableId = RUN_TOOL_UNAVAILABLE_ID,
  toolExplanation = WORKFLOW_RUN_TOOL_EXPLANATION,
  animateWorking = true,
  composerLock = { kind: 'open' },
}: Props) {
  const queued = laneQueueTail(lane)
  return (
    <section className="hd-lane" aria-label={lane.title}>
      <div className="hd-lane__head">
        <LaneGlyph status={lane.status} />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span className="hd-lane__title">{lane.title}</span>
          <span className="caption hd-faint">{lane.agentLabel}</span>
        </div>
        <span className="caption" style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {lane.statusMeta}
        </span>
        <button
          type="button"
          className="hd-btn hd-btn--icon hd-btn--sm"
          aria-label="Lane actions"
          disabled
          aria-disabled="true"
          aria-describedby={laneUnavailableId}
          title={laneExplanation}
        >
          <Icon name="more" />
        </button>
      </div>
      <ComposerEdgeViewport scrollClassName="hd-lane__body">
        {lane.blocks.map((block, index) => (
          <LaneBlock
            key={`${lane.id}-${index}`}
            block={block}
            toolUnavailableId={toolUnavailableId}
            toolExplanation={toolExplanation}
            animateWorking={animateWorking}
          />
        ))}
        {queued ? <QueuedMessageBubbles tail={queued} /> : null}
        {lane.end ? <LaneEndRow end={{ ...lane.end, extra: null }} /> : null}
      </ComposerEdgeViewport>
      {lane.status === 'pending' ? null : (
        <WorkflowRunLaneComposer
          laneId={lane.id}
          composerName={lane.composerName}
          lock={composerLock}
          unavailableId={laneUnavailableId}
        />
      )}
    </section>
  )
}

/** Queued messages below the lane's activity; Cancel stays unavailable in the mock. */
function laneQueueTail(lane: WorkflowRunLane) {
  const list = lane.queuedMessages ?? []
  if (list.length === 0) return null
  const messages = list.map((message) =>
    queuedMessageView({ id: message.id, text: message.text, kind: 'queued' }),
  )
  const parts = partitionQueuedMessages(messages)
  return { messages, settled: parts.settled, pinned: parts.pinned, outcome: null }
}

function LaneGlyph({ status }: { readonly status: WorkflowRunLane['status'] }) {
  if (status === 'done') {
    return (
      <span className="hd-glyph hd-glyph--done" aria-label="Done">
        <Icon name="check" size="sm" />
      </span>
    )
  }
  if (status === 'running') {
    return <span className="hd-glyph hd-glyph--running" aria-label="Running" />
  }
  return <span className="hd-glyph hd-glyph--queued" aria-label="Pending" />
}

function LaneBlock({
  block,
  toolUnavailableId,
  toolExplanation,
  animateWorking,
}: {
  readonly block: WorkflowRunLaneBlock
  readonly toolUnavailableId: string
  readonly toolExplanation: string
  readonly animateWorking: boolean
}) {
  if (block.kind === 'agent') {
    return (
      <div className="hd-msg-agent">
        <p>
          <InlineRuns runs={block.runs} />
        </p>
        {block.listItems && block.listItems.length > 0 ? (
          <ul>
            {block.listItems.map((item, index) => (
              <li key={index}>
                <InlineRuns runs={item} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    )
  }
  if (block.kind === 'tool') {
    const iconName: IconName = block.icon ?? 'terminal'
    const summaryKind = block.summaryKind ?? 'ran-code'
    return (
      <div className="hd-tool">
        <button
          type="button"
          className="hd-tool__head"
          disabled
          aria-disabled="true"
          aria-expanded="false"
          aria-describedby={toolUnavailableId}
          title={toolExplanation}
        >
          <Icon name={iconName} size="sm" />
          <span className="hd-tool__summary">
            {summaryKind === 'plain' ? block.summary : <>Ran <code>{block.summary}</code></>}
          </span>
          <span className="hd-tool__meta">{block.duration}</span>
          <Icon name="chevron-right" size="sm" />
        </button>
      </div>
    )
  }
  if (block.kind === 'result') {
    return (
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
        <span>{block.text}</span>
      </div>
    )
  }
  if (block.kind === 'working') {
    const glyph = animateWorking
      ? 'hd-glyph hd-glyph--running is-animated'
      : 'hd-glyph hd-glyph--running'
    return (
      <div className="hd-working">
        <span className={glyph} aria-hidden="true" />
        <span>{block.text}</span>
      </div>
    )
  }
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-2)',
        textAlign: 'center',
        color: 'var(--text-tertiary)',
      }}
    >
      <span className="hd-glyph hd-glyph--queued" aria-hidden="true" />
      <span className="body">{block.title}</span>
      <span className="caption">{block.caption}</span>
    </div>
  )
}

function InlineRuns({ runs }: { readonly runs: readonly InlineRun[] }) {
  return (
    <>
      {runs.map((run, index) =>
        run.kind === 'code' ? (
          <code key={index}>{run.value}</code>
        ) : (
          <span key={index}>{run.value}</span>
        ),
      )}
    </>
  )
}
