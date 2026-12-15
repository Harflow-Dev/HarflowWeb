export const RUN_UNAVAILABLE_ID = 'workflow-run-unavailable'
export const WORKFLOW_RUN_ACTION_EXPLANATION =
  'Unavailable. This control does not pause, cancel, approve, reject, or revise the goal.'

export const RUN_LANE_UNAVAILABLE_ID = 'workflow-run-lane-unavailable'
export const WORKFLOW_RUN_LANE_EXPLANATION =
  'Unavailable. Lane actions and composers do not send messages in this mock.'

export const RUN_PARALLEL_UNAVAILABLE_ID = 'workflow-run-parallel-unavailable'
export const WORKFLOW_RUN_PARALLEL_EXPLANATION =
  'Unavailable. This run has no Parallel lane data.'

export const RUN_CALL_UNAVAILABLE_ID = 'workflow-run-call-unavailable'
export const WORKFLOW_RUN_CALL_EXPLANATION =
  'Unavailable. This control does not open a task or send a message to the node.'

export const RUN_TOOL_UNAVAILABLE_ID = 'workflow-run-tool-unavailable'
export const WORKFLOW_RUN_TOOL_EXPLANATION =
  'Unavailable. Tool output is not available in this mock.'

export const RUN_ZOOM_UNAVAILABLE_ID = 'workflow-run-zoom-unavailable'
export const WORKFLOW_RUN_ZOOM_EXPLANATION =
  'Unavailable. This mock stays at 70% and does not zoom the canvas.'

export const RUN_ORCHESTRATOR_UNAVAILABLE_ID = 'workflow-run-orchestrator-unavailable'

/** This run has no orchestrator conversation to open. */
export const WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION =
  'Unavailable. The orchestrator conversation does not open here.'

export const RUN_STEER_UNAVAILABLE_ID = 'workflow-run-steer-unavailable'

/** The orchestrator pane renders, but messages and Dismiss do not reach it in this mock. */
export const WORKFLOW_RUN_STEER_EXPLANATION =
  'Unavailable. Messages and Dismiss do not reach the orchestrator in this mock.'
