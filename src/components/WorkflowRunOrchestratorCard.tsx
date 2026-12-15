import type { RefObject } from 'react'
import type { WorkflowRunObservation } from '../model'
import {
  workflowRunOrchestratorCue,
  workflowRunOrchestratorName,
  workflowRunOrchestratorSelectable,
} from '../presentation/workflowRunOrchestrator'
import { Icon } from './Icon'
import {
  RUN_ORCHESTRATOR_UNAVAILABLE_ID,
  WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION,
} from './workflowRunUnavailable'

type Props = {
  readonly run: WorkflowRunObservation
  readonly selected?: boolean
  readonly onSelect?: (selected: boolean) => void
  readonly buttonRef?: RefObject<HTMLButtonElement | null>
}

/**
 * The run's locked orchestrator card, first in the Standalone strip
 * (HarflowDesign `workflow-run/orchestrator-attention`, dbb933a / e4e91f0;
 * `workflow-run/orchestrator-selected`, approved 2026-11-15).
 * "Run needs you" is a run-level cue and keeps the running metadata;
 * "Needs you" replaces it while the orchestrator awaits a reply.
 * A run without a conversation keeps the card inert.
 */
export function WorkflowRunOrchestratorCard({ run, selected = false, onSelect, buttonRef }: Props) {
  const cue = workflowRunOrchestratorCue(run)
  const selectable = workflowRunOrchestratorSelectable(run)
  const pressed = selectable && selected
  const classes = ['hd-node', 'hd-node--orchestrator']
  if (cue !== null) classes.push('hd-orchestrator-attention')
  if (pressed) classes.push('is-selected')
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={classes.join(' ')}
        aria-label={workflowRunOrchestratorName(cue, pressed)}
        aria-pressed={selectable ? pressed : undefined}
        disabled={!selectable}
        aria-disabled={selectable ? undefined : 'true'}
        aria-describedby={selectable ? undefined : RUN_ORCHESTRATOR_UNAVAILABLE_ID}
        onClick={() => {
          if (selectable) onSelect?.(!pressed)
        }}
      >
        <div className="hd-node__kind">
          <Icon name="lock" size="sm" />
          Always present
        </div>
        <div className="hd-node__head">
          <span>Orchestrator</span>
        </div>
        {cue === 'orchestrator-needs-you' ? (
          <div className="hd-node__meta hd-orchestrator-attention__cue">
            <Icon name="hand" size="sm" />
            Needs you
          </div>
        ) : (
          <div className="hd-node__meta">
            <span className="hd-glyph hd-glyph--running is-animated" aria-label="Running" />
            {run.orchestrator.meta}
          </div>
        )}
        {cue === 'run-needs-you' ? (
          <div className="hd-node__meta hd-orchestrator-attention__cue">
            <Icon name="hand" size="sm" />
            Run needs you
          </div>
        ) : null}
      </button>
      {selectable ? null : (
        <p id={RUN_ORCHESTRATOR_UNAVAILABLE_ID} className="hd-sr">
          {WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION}
        </p>
      )}
    </>
  )
}
