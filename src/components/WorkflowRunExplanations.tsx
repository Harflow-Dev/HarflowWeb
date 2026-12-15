import {
  PARALLEL_GROUP_QUEUED_CANCEL_EXPLANATION,
  PARALLEL_GROUP_QUEUED_CANCEL_UNAVAILABLE_ID,
} from './parallelGroupUnavailable'
import {
  RUN_CALL_UNAVAILABLE_ID,
  RUN_LANE_UNAVAILABLE_ID,
  RUN_PARALLEL_UNAVAILABLE_ID,
  RUN_STEER_UNAVAILABLE_ID,
  RUN_TOOL_UNAVAILABLE_ID,
  RUN_UNAVAILABLE_ID,
  WORKFLOW_RUN_ACTION_EXPLANATION,
  WORKFLOW_RUN_CALL_EXPLANATION,
  WORKFLOW_RUN_LANE_EXPLANATION,
  WORKFLOW_RUN_PARALLEL_EXPLANATION,
  WORKFLOW_RUN_STEER_EXPLANATION,
  WORKFLOW_RUN_TOOL_EXPLANATION,
} from './workflowRunUnavailable'

/** Screen-reader explanations for the run's disabled controls. */
export function WorkflowRunExplanations() {
  return (
    <>
      <p id={RUN_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_ACTION_EXPLANATION}
      </p>
      <p id={RUN_CALL_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_CALL_EXPLANATION}
      </p>
      <p id={RUN_TOOL_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_TOOL_EXPLANATION}
      </p>
      <p id={RUN_LANE_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_LANE_EXPLANATION}
      </p>
      <p id={RUN_PARALLEL_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_PARALLEL_EXPLANATION}
      </p>
      <p id={RUN_STEER_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_RUN_STEER_EXPLANATION}
      </p>
      <p id={PARALLEL_GROUP_QUEUED_CANCEL_UNAVAILABLE_ID} className="hd-sr">
        {PARALLEL_GROUP_QUEUED_CANCEL_EXPLANATION}
      </p>
    </>
  )
}
