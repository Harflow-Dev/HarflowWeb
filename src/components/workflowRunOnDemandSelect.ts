import type { WorkflowRunOnDemand, WorkflowRunOnDemandCall } from '../model'

/** The highlighted call body for an on-demand inspector, if any. */
export function highlightedCall(
  detail: WorkflowRunOnDemand,
): WorkflowRunOnDemandCall | null {
  const row = detail.calls.find(
    (item) => item.id === detail.call.id && item.highlighted,
  )
  return row ? detail.call : null
}
