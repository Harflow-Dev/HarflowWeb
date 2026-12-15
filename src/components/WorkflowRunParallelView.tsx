import type { ReactNode } from 'react'
import type { WorkflowRunParallel } from '../presentation'
import { WorkflowRunLane as Lane } from './WorkflowRunLane'

type Props = {
  readonly parallel: WorkflowRunParallel
  /** The run pane beside the lanes (Design parallel-run-pane). */
  readonly pane?: ReactNode
}

/**
 * Horizontal Parallel lanes and orchestrator footer for the open run. With a
 * run pane, the lanes column shrinks and scrolls and the pane keeps its width.
 */
export function WorkflowRunParallelView({ parallel, pane = null }: Props) {
  if (pane === null) return <Lanes parallel={parallel} />
  return (
    <div className="hd-split hw-run-split--lanes">
      <div className="hd-rq-lanes">
        <Lanes parallel={parallel} />
      </div>
      {pane}
    </div>
  )
}

function Lanes({ parallel }: { readonly parallel: WorkflowRunParallel }) {
  return (
    <>
      <div className="hd-lanes" role="region" aria-label="Parallel lanes">
        {parallel.lanes.map((lane) => (
          <Lane key={lane.id} lane={lane} />
        ))}
      </div>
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
          <span
            className="hd-glyph hd-glyph--running is-animated"
            aria-hidden="true"
          />
          <span>{parallel.workingLabel}</span>
        </div>
        <span style={{ flex: 1 }} />
        <span className="caption hd-faint">{parallel.decisionAttemptsLabel}</span>
      </div>
    </>
  )
}
