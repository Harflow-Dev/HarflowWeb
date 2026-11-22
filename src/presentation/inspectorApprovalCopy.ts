/**
 * Selected-inspector approval result copy (Design cc96337 /
 * selected-inspector-approvals). Reuses task APPROVAL_COPY for shared lines.
 */
import type { WorkflowInspectorApprovalDecision } from '../model'
import { APPROVAL_COPY } from './taskApprovalCopy'

export function inspectorApprovalResultTitle(
  decision: WorkflowInspectorApprovalDecision,
): string {
  return `${APPROVAL_COPY.byMonitor} · ${decision}`
}

export const INSPECTOR_APPROVAL_SETTLED_AT = 'Oct 14, 2026, 5:46 PM'

export const INSPECTOR_APPROVAL_SECTION_LABEL = 'Task approval requests'
