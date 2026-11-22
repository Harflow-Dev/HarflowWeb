/**
 * Selected workflow inspector approval scenarios (Design cc96337 /
 * be78fa4 selected-inspector-approvals).
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import {
  NIGHTLY_AUDIT_RUN_ID,
  SECURITY_REVIEWER_NODE_ID,
} from './workflowExecutionFixtures'

const DESIGN = 'cc96337'

export const INSPECTOR_APPROVAL_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'workflow-run-inspector-approvals-single',
    label: 'Workflow run · inspector approvals single',
    description: `Approved workflow-run/inspector-approvals-single (Design ${DESIGN}). One expandable request in the selected Open pull request inspector.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
    },
  }),
  base({
    id: 'workflow-run-inspector-approvals',
    label: 'Workflow run · inspector approvals',
    description: `Approved workflow-run/inspector-approvals (Design ${DESIGN}). Five requests, first expanded, queued reply in the shared scroll.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID,
    },
  }),
  base({
    id: 'workflow-run-inspector-approvals-expanded',
    label: 'Workflow run · inspector approvals expanded',
    description: `Approved workflow-run/inspector-approvals-expanded (Design ${DESIGN}). Several expanded cards with long wrapping commands.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID,
    },
  }),
  base({
    id: 'workflow-run-inspector-approvals-settled',
    label: 'Workflow run · inspector approvals settled',
    description: `Approved workflow-run/inspector-approvals-settled (Design ${DESIGN}). First request answered elsewhere.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID,
    },
  }),
]
