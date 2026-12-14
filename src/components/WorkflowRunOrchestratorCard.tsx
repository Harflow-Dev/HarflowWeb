import type { WorkflowRunObservation } from '../model'
import {
  workflowRunOrchestratorCue,
  workflowRunOrchestratorName,
} from '../presentation/workflowRunOrchestrator'
import { Icon } from './Icon'
import {
  RUN_ORCHESTRATOR_UNAVAILABLE_ID,
  WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION,
} from './workflowRunUnavailable'

type Props = {
  readonly run: WorkflowRunObservation
}

/**
 * The run's locked orchestrator card, first in the Standalone strip
 * (HarflowDesign `workflow-run/orchestrator-attention`, dbb933a / e4e91f0).
 * The running metadata stays; "Run needs you" is a run-level cue only.
 * The conversation pane is not rendered on the Web, so the card is inert.
 */
export function WorkflowRunOrchestratorCard({ run }: Props) {
  const cue = workflowRunOrchestratorCue(run)
  const attention = cue === 'run-needs-you'
  return (
    <>
      <button
        type="button"
        className={`hd-node hd-node--orchestrator${attention ? ' hd-orchestrator-attention' : ''}`}
        aria-label={workflowRunOrchestratorName(cue)}
        disabled
        aria-disabled="true"
        aria-describedby={RUN_ORCHESTRATOR_UNAVAILABLE_ID}
      >
        <div className="hd-node__kind">
          <Icon name="lock" size="sm" />
          Always present
        </div>
        <div className="hd-node__head">
          <span>Orchestrator</span>
        </div>
        <div className="hd-node__meta">
          <span className="hd-glyph hd-glyph--running is-animated" aria-label="Running" />
          {run.orchestrator.meta}
        </div>
        {attention ? (
          <div className="hd-node__meta hd-orchestrator-attention__cue">
            <Icon name="hand" size="sm" />
            Run needs you
          </div>
        ) : null}
      </button>
      <p id={RUN_ORCHESTRATOR_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION}
      </p>
    </>
  )
}
