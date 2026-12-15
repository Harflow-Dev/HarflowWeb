/**
 * Orchestrator conversation fixtures (HarflowDesign states-run-actions.js,
 * approved 2026-11-15; states-run-questions.js, approved 2026-11-20;
 * states-orchestrator-attention.js, approved 2026-12-08). Messages are the
 * drawings' fixture text.
 */
import type {
  WorkflowOrchestratorConversation,
  WorkflowOrchestratorEpisode,
  WorkflowOrchestratorEpisodeState,
  WorkflowRunObservation,
} from '../../model'

const EARLIER_ASK = 'Skip the docs checker for this run; the docs did not change.'
const EARLIER_ANSWER = 'Understood. I will not call Docs checker in this run.'
const OPEN_ASK = 'Run the security reviewer again after the pull request opens.'
const OPEN_ANSWER = 'I will call Security reviewer again once the pull request is open.'
const QUESTION = 'Should the security reviewer run before or after the pull request opens?'
const REFUSED_ASK = 'Replace the Security reviewer with a custom checker.'
const REFUSED_REASON = 'The request could not be applied to the current run.'
const RESUME_REASON = 'No qualified actionable checkpoint is available; refresh the workflow.'

/** The orchestrator-selected conversation: one earlier, answered exchange. */
export function nightlyOrchestratorConversation(): WorkflowOrchestratorConversation {
  return {
    earlier: [{ id: 'steer-earlier', ask: EARLIER_ASK, answer: EARLIER_ANSWER }],
    episode: null,
    refusal: null,
  }
}

function episode(
  state: WorkflowOrchestratorEpisodeState,
  overrides: Partial<WorkflowOrchestratorEpisode> = {},
): WorkflowOrchestratorEpisode {
  return { id: 'steer-open', state, ask: OPEN_ASK, reply: null, refusalReason: null, ...overrides }
}

function withConversation(
  run: WorkflowRunObservation,
  change: Partial<WorkflowOrchestratorConversation>,
  runChange: Partial<WorkflowRunObservation> = {},
): WorkflowRunObservation {
  return {
    ...run,
    ...runChange,
    orchestrator: {
      ...run.orchestrator,
      conversation: { ...nightlyOrchestratorConversation(), ...change },
    },
  }
}

/** Apply Design orchestrator-steering* overlays onto the Nightly run. */
export function orchestratorConversationRunForScenario(
  run: WorkflowRunObservation,
  scenarioId: string,
): WorkflowRunObservation | null {
  switch (scenarioId) {
    case 'workflow-run-orchestrator-steering-open':
      return withConversation(run, { episode: episode('in_flight') })
    case 'workflow-run-orchestrator-steering-unavailable':
      return withConversation(run, { refusal: 'steering_question_pending' })
    case 'workflow-run-orchestrator-steering-cancelling':
      return withConversation(run, {}, { phase: 'cancelling' })
    case 'workflow-run-orchestrator-steering-unknown':
      return withConversation(run, { episode: episode('delivery_unknown') })
    case 'workflow-run-orchestrator-attention-waiting':
      return withConversation(run, { episode: episode('awaiting_caller', { reply: QUESTION }) })
    case 'workflow-run-orchestrator-steering-stale':
      return withConversation(run, { episode: episode('stale', { reply: OPEN_ANSWER }) })
    case 'workflow-run-orchestrator-steering-expired':
      return withConversation(run, { episode: episode('expired', { reply: OPEN_ANSWER }) })
    case 'workflow-run-orchestrator-steering-command-refused':
      return withConversation(run, {
        episode: episode('command_refused', { ask: REFUSED_ASK, refusalReason: REFUSED_REASON }),
      })
    case 'workflow-run-orchestrator-steering-dismissing':
      return withConversation(run, {
        episode: episode('dismiss_pending_settlement', { reply: OPEN_ANSWER }),
      })
    case 'workflow-run-orchestrator-steering-dismissed':
      return withConversation(
        run,
        { episode: episode('dismissed', { reply: OPEN_ANSWER }) },
        { phase: 'paused', resumeUnavailableReason: RESUME_REASON },
      )
    default:
      return null
  }
}
