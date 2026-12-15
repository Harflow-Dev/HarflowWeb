/**
 * Approved orchestrator conversation states (HarflowDesign
 * states-run-actions.js, approved 2026-11-15, Dismiss added 2026-11-20;
 * states-run-questions.js, record orchestrator-steering-held, approved
 * 2026-11-20; states-orchestrator-attention.js `orchestrator-attention-waiting`,
 * approved 2026-12-08). Each opens the Nightly run with the orchestrator selected.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import type { ScenarioId } from './scenarioIds'
import { NIGHTLY_AUDIT_RUN_ID } from './workflowExecutionFixtures'

function orchestratorScenario(id: ScenarioId, label: string, description: string): ScenarioDefinition {
  return base({
    id,
    label: `Workflow run · ${label}`,
    description,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      openWorkflowExecutionOrchestrator: true,
    },
  })
}

export const ORCHESTRATOR_CONVERSATION_SCENARIOS: readonly ScenarioDefinition[] = [
  orchestratorScenario('workflow-run-orchestrator-selected', 'orchestrator selected',
    'Approved workflow-run/orchestrator-selected. The pane shows what the orchestrator is doing, one earlier exchange and an open composer.'),
  orchestratorScenario('workflow-run-orchestrator-steering-open', 'orchestrator conversation open',
    'Approved workflow-run/orchestrator-steering-open. A message waits for its reply; the composer is locked and Dismiss is shown.'),
  orchestratorScenario('workflow-run-orchestrator-steering-unavailable', 'orchestrator conversation unavailable',
    'Approved workflow-run/orchestrator-steering-unavailable. The run has an open question, so the composer is locked and Open Needs you is offered.'),
  orchestratorScenario('workflow-run-orchestrator-steering-cancelling', 'orchestrator while cancelling',
    'Approved workflow-run/orchestrator-steering-cancelling. The top bar shows Cancelling without Pause or Cancel run; the composer is locked.'),
  orchestratorScenario('workflow-run-orchestrator-steering-unknown', 'orchestrator delivery unknown',
    'Approved workflow-run/orchestrator-steering-unknown. The message is captioned Delivery unknown and is not sent again; the composer is locked.'),
  orchestratorScenario('workflow-run-orchestrator-attention-waiting', 'orchestrator needs you',
    'Approved workflow-run/orchestrator-attention-waiting (Design e4e91f0). The orchestrator asked a question; its card shows Needs you instead of its running metadata.'),
  orchestratorScenario('workflow-run-orchestrator-steering-stale', 'orchestrator conversation stale',
    'Approved workflow-run/orchestrator-steering-stale. The run moved on; a note with Dismiss, and the next message starts a new conversation.'),
  orchestratorScenario('workflow-run-orchestrator-steering-expired', 'orchestrator conversation expired',
    'Approved workflow-run/orchestrator-steering-expired. The conversation expired after 30 minutes; Dismiss is the one action.'),
  orchestratorScenario('workflow-run-orchestrator-steering-command-refused', 'orchestrator conversation refused',
    'Approved workflow-run/orchestrator-steering-command-refused. The orchestrator could not carry out a request; the reason shows and a reply is allowed.'),
  orchestratorScenario('workflow-run-orchestrator-steering-dismissing', 'orchestrator conversation dismissing',
    'Approved workflow-run/orchestrator-steering-dismissing. Dismiss waits for running work to settle; the composer is locked.'),
  orchestratorScenario('workflow-run-orchestrator-steering-dismissed', 'orchestrator conversation dismissed',
    'Approved workflow-run/orchestrator-steering-dismissed. The run is paused; Resume is disabled with the engine reason.'),
]
