/**
 * Selected workflow inspector approval fixtures (Design cc96337 /
 * workflow-run/inspector-approvals*). Synthetic request surfaces only.
 */
import {
  asWorkflowNodeId,
  type WorkflowInspectorApproval,
  type WorkflowRunObservation,
  type WorkflowRunOnDemand,
} from '../../model'

export const INSPECTOR_SECURITY_NODE_ID = asWorkflowNodeId('run-security-reviewer')

const VERIFY_CMD =
  'bash -c "printf checking-dependency-lockfile-and-verification-results-for-the-selected-workflow-task; printf checking-the-complete-synthetic-test-output-before-continuing"'
const PACKAGES_CMD =
  'bash -c "printf inspecting-synthetic-package-inventory-and-all-resolved-dependency-versions-before-the-audit-continues"'
const REPORTS_CMD =
  'bash -c "printf checking-synthetic-audit-reports-and-comparing-the-results-with-the-current-lockfile"'
const SUMMARY_CMD =
  'bash -c "printf preparing-a-synthetic-summary-of-each-dependency-and-the-validation-results"'
const FINAL_CMD =
  'bash -c "printf running-the-final-synthetic-verification-of-every-package-and-all-recorded-audit-results"'

const ACCESS = 'Runs in the workflow repository.'
const QUEUED_REPLY_ID = 'insp-queued-lockfile-check'

function request(
  id: string,
  title: string,
  source: string,
  command: string,
  body: string,
  extras: Partial<WorkflowInspectorApproval> = {},
): WorkflowInspectorApproval {
  return { id, title, source, command, body, access: ACCESS, ...extras }
}

/** One request on Open pull request (inspector-approvals-single). */
export function singleInspectorApprovals(): readonly WorkflowInspectorApproval[] {
  return [
    request(
      'insp-appr-verify-single',
      'Run verification',
      'Open pull request · Codex',
      VERIFY_CMD,
      'Run the requested verification for this task.',
      { defaultOpen: true },
    ),
  ]
}

function stackedRequests(
  source: string,
  expanded: readonly number[],
  settledFirst = false,
): readonly WorkflowInspectorApproval[] {
  const rows: Array<[string, string, string, string]> = [
    ['insp-appr-verify', 'Run verification', VERIFY_CMD, 'Run the requested verification for this task.'],
    ['insp-appr-packages', 'Inspect packages', PACKAGES_CMD, 'Inspect the package inventory.'],
    ['insp-appr-reports', 'Check reports', REPORTS_CMD, 'Check the audit reports.'],
    ['insp-appr-summary', 'Prepare summary', SUMMARY_CMD, 'Prepare the audit summary.'],
    ['insp-appr-final', 'Run final check', FINAL_CMD, 'Run the final check.'],
  ]
  return rows.map(([id, title, command, body], index) =>
    request(id, title, source, command, body, {
      defaultOpen: expanded.includes(index),
      ...(settledFirst && index === 0
        ? {
            settledDecision: 'approve' as const,
            settledAt: 1792000005,
          }
        : {}),
    }),
  )
}

function needsYouSecurityReviewer(
  base: WorkflowRunOnDemand,
  approvals: readonly WorkflowInspectorApproval[],
): WorkflowRunOnDemand {
  return {
    ...base,
    calls: base.calls.map((row) =>
      row.highlighted
        ? { ...row, label: 'Call 2 · Needs you · 01:12' }
        : row,
    ),
    call: base.call === null ? null : { ...base.call, result: '' },
    inspectorApprovals: approvals,
    queuedReply: {
      id: QUEUED_REPLY_ID,
      text: 'Check the lockfile too.',
    },
  }
}

function withSecurityApprovals(
  run: WorkflowRunObservation,
  approvals: readonly WorkflowInspectorApproval[],
): WorkflowRunObservation {
  return {
    ...run,
    selectedNodeId: INSPECTOR_SECURITY_NODE_ID,
    onDemand: run.onDemand.map((node) =>
      node.nodeId === INSPECTOR_SECURITY_NODE_ID
        ? needsYouSecurityReviewer(node, approvals)
        : node,
    ),
    nodes: run.nodes.map((node) =>
      node.id === INSPECTOR_SECURITY_NODE_ID
        ? { ...node, status: 'needs-you', meta: '2 calls · Needs you' }
        : node,
    ),
  }
}

/** Apply Design inspector-approvals* overlays onto the Nightly run. */
export function inspectorApprovalRunForScenario(
  run: WorkflowRunObservation,
  scenarioId: string,
): WorkflowRunObservation | null {
  switch (scenarioId) {
    case 'workflow-run-inspector-approvals-single':
      return {
        ...run,
        detail: {
          ...run.detail,
          inspectorApprovals: singleInspectorApprovals(),
        },
      }
    case 'workflow-run-inspector-approvals':
      return withSecurityApprovals(
        run,
        stackedRequests('Security reviewer · Codex', [0]),
      )
    case 'workflow-run-inspector-approvals-expanded':
      return withSecurityApprovals(
        run,
        stackedRequests('Security reviewer · Codex', [0, 1, 2, 4]),
      )
    case 'workflow-run-inspector-approvals-settled':
      return withSecurityApprovals(
        run,
        stackedRequests('Security reviewer · Codex', [0], true),
      )
    default:
      return null
  }
}
