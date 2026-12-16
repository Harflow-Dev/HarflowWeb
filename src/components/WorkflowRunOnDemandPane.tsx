import type {
  WorkflowInspectorApproval,
  WorkflowRunNodeQueuedMessage,
  WorkflowRunOnDemand,
  WorkflowRunOnDemandCall,
} from '../model'
import { partitionQueuedMessages, queuedMessageView } from '../presentation'
import {
  nodeOffersSendNow,
  type RunComposerLock,
} from '../presentation/workflowRunMessageLocks'
import { ComposerEdgeViewport } from './ComposerEdgeViewport'
import { Icon } from './Icon'
import { InspectorApprovalCards } from './InspectorApprovalCards'
import { QueuedMessageBubbles } from './QueuedMessageBubbles'
import {
  CallActivityBody,
  CallList,
  NodeComposer,
  ShownCall,
} from './workflowRunOnDemandParts'
import { highlightedCall } from './workflowRunOnDemandSelect'

type Props = {
  readonly detail: WorkflowRunOnDemand
  readonly onClose: () => void
  /** The node composer's lock for this run (Design run-message-locks). */
  readonly composerLock?: RunComposerLock
}

/**
 * Read-only on-demand call inspector. Open task, the composer, Send now and a
 * queued message's Cancel stay disabled in the mock.
 */
export function WorkflowRunOnDemandPane({ detail, onClose, composerLock = { kind: 'open' } }: Props) {
  const call = highlightedCall(detail)
  const approvals = detail.inspectorApprovals ?? []
  const withInlineApprovals = approvals.length > 0
  const queued = detail.queuedReply
  const nodeQueue = detail.queuedMessages ?? []
  const hostClass = queued || nodeQueue.length > 0 ? 'hd-pane hd-msgq-host' : 'hd-pane'
  return (
    <aside
      className={hostClass}
      style={{ width: 460 }}
      aria-label="Selected on-demand node"
    >
      <div className="hd-pane__head">
        <span className="hd-topbar__title">{detail.title}</span>
        <span className="caption hd-faint">{detail.caption}</span>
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
          data-inspector-scroll=""
          style={{
            padding: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
            minHeight: '100%',
          }}
        >
          <p className="body" style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {detail.introduction}
          </p>
          <CallList detail={detail} />
          {withInlineApprovals && call ? (
            <InspectorCallWithApprovals call={call} approvals={approvals} />
          ) : (
            <>
              {call ? <ShownCall call={call} /> : null}
              {withInlineApprovals ? (
                <InspectorApprovalCards approvals={approvals} />
              ) : null}
            </>
          )}
          {queued ? <InspectorQueuedReply id={queued.id} text={queued.text} /> : null}
          {nodeQueue.length > 0 ? <NodeQueuedMessages messages={nodeQueue} /> : null}
        </div>
      </ComposerEdgeViewport>
      <NodeComposer
        title={detail.title}
        lock={composerLock}
        sendNow={nodeOffersSendNow(detail, composerLock)}
      />
    </aside>
  )
}

function InspectorCallWithApprovals({
  call,
  approvals,
}: {
  readonly call: WorkflowRunOnDemandCall
  readonly approvals: readonly WorkflowInspectorApproval[]
}) {
  // Design states-inspector-approvals.js inserts cards immediately after the
  // Call 2 caption inside the activity block (user/agent/tool follow; Done gone).
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        paddingTop: 'var(--space-3)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <span className="caption hd-faint">{call.caption}</span>
      <InspectorApprovalCards approvals={approvals} />
      <CallActivityBody call={call} />
    </div>
  )
}

function InspectorQueuedReply({
  id,
  text,
}: {
  readonly id: string
  readonly text: string
}) {
  const message = queuedMessageView({ id, text, kind: 'queued' })
  const parts = partitionQueuedMessages([message])
  return (
    <QueuedMessageBubbles
      tail={{
        messages: [message],
        settled: parts.settled,
        pinned: parts.pinned,
        outcome: null,
      }}
    />
  )
}

/**
 * Messages queued to the node (Design `node-message-queued`,
 * `node-message-refused`): pinned bubbles captioned Queued with Cancel, below
 * the node's activity; a refused Send now leaves its note under the text.
 */
function NodeQueuedMessages({
  messages,
}: {
  readonly messages: readonly WorkflowRunNodeQueuedMessage[]
}) {
  const views = messages.map((message) =>
    queuedMessageView({
      id: message.id,
      text: message.text,
      kind: 'queued',
      ...(message.interruptUnsupported === true ? { interruptUnsupported: true } : {}),
    }),
  )
  const parts = partitionQueuedMessages(views)
  return (
    <QueuedMessageBubbles
      tail={{ messages: views, settled: parts.settled, pinned: parts.pinned, outcome: null }}
    />
  )
}
