import type { WorkflowRunOnDemand, WorkflowRunOnDemandCall } from '../model'

/** The highlighted call body for an on-demand inspector, if any. */
export function highlightedCall(
  detail: WorkflowRunOnDemand,
): WorkflowRunOnDemandCall | null {
  const call = detail.call
  if (call === null) return null
  const row = detail.calls.find((item) => item.id === call.id && item.highlighted)
  return row ? call : null
}
