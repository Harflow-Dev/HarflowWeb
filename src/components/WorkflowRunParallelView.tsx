import type { ReactNode } from 'react'
import type { WorkflowRunParallel } from '../presentation'
import type { RunComposerLock } from '../presentation/workflowRunMessageLocks'
import { WorkflowRunLane as Lane } from './WorkflowRunLane'

type Props = {
  readonly parallel: WorkflowRunParallel
  /** The run pane beside the lanes (Design parallel-run-pane). */
  readonly pane?: ReactNode
  /** Every lane composer's lock (Design run-message-locks). Defaults to open. */
  readonly composerLock?: RunComposerLock
  /** False drops the orchestrator footer line (settled or cancelling run). */
  readonly showFooter?: boolean
}

type LanesProps = {
  readonly parallel: WorkflowRunParallel
  readonly composerLock: RunComposerLock
  readonly showFooter: boolean
}

/**
 * Horizontal Parallel lanes and orchestrator footer for the open run. With a
 * run pane, the lanes column shrinks and scrolls and the pane keeps its width.
 */
export function WorkflowRunParallelView({
  parallel,
  pane = null,
  composerLock = { kind: 'open' },
  showFooter = true,
}: Props) {
  const lanes = <Lanes parallel={parallel} composerLock={composerLock} showFooter={showFooter} />
  if (pane === null) return lanes
  return (
    <div className="hd-split hw-run-split--lanes">
      <div className="hd-rq-lanes">{lanes}</div>
      {pane}
    </div>
  )
}

function Lanes({ parallel, composerLock, showFooter }: LanesProps) {
  const queued = parallel.lanes.some((lane) => (lane.queuedMessages ?? []).length > 0)
  return (
    <>
      <div
        className={queued ? 'hd-lanes hd-msgq-host' : 'hd-lanes'}
        role="region"
        aria-label="Parallel lanes"
      >
        {parallel.lanes.map((lane) => (
          <Lane key={lane.id} lane={lane} composerLock={composerLock} />
        ))}
      </div>
      {showFooter ? <Footer parallel={parallel} /> : null}
    </>
  )
}

function Footer({ parallel }: { readonly parallel: WorkflowRunParallel }) {
  return (
    <div
      style={{
        flex: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        padding: 'var(--space-3) var(--space-4)',
        borderTop: '1px solid var(--border)',
      }}
      role="status"
    >
      <div className="hd-working">
        <span className="hd-glyph hd-glyph--running is-animated" aria-hidden="true" />
        <span>{parallel.workingLabel}</span>
      </div>
      <span style={{ flex: 1 }} />
      <span className="caption hd-faint">{parallel.decisionAttemptsLabel}</span>
    </div>
  )
}
