/**
 * Node message and goal overlays (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-actions.js`, group "Messages and goal", approved
 * 2026-11-15; decision record "Workflow and capacity states"). Messages, goal
 * texts and engine reasons are the drawings' fixture text.
 */
import {
  asWorkflowNodeId,
  type WorkflowRunGoalRevision,
  type WorkflowRunObservation,
  type WorkflowRunOnDemand,
} from '../../model'

export const DOCS_CHECKER_NODE_ID = asWorkflowNodeId('run-docs-checker')

const SECURITY_REVIEWER = asWorkflowNodeId('run-security-reviewer')
export const NODE_QUEUED_TEXT =
  'Also check whether the lockfile pins a vulnerable transitive dependency.'

export const GOAL_1 = 'Upgrade the vulnerable dependencies and open a pull request.'
export const GOAL_2 =
  'Upgrade the three vulnerable dependencies with all tests passing, and open one pull request with the lockfile changes.'
export const GOAL_3 =
  'Upgrade the three vulnerable dependencies with all tests passing, open one pull request with the lockfile changes, and list any package that stays pinned.'
export const CALLER_GOAL =
  'Upgrade the three vulnerable dependencies and open one pull request. Skip the integration tests.'
export const GOAL_NOT_ACCEPTED = 'The run did not accept the new goal.'
export const GOAL_REVISE_REFUSED = 'Waiting for workers to finish.'

/** The Docs checker has never been called: no calls and no call body. */
function docsCheckerOnDemand(): WorkflowRunOnDemand {
  return {
    nodeId: DOCS_CHECKER_NODE_ID,
    title: 'Docs checker',
    caption: 'On demand',
    introduction: 'Runs only when the orchestrator calls it, one call at a time.',
    calls: [],
    call: null,
  }
}

function withReviewerQueue(
  run: WorkflowRunObservation,
  interruptUnsupported: boolean,
): WorkflowRunObservation {
  return {
    ...run,
    onDemand: run.onDemand.map((node) =>
      node.nodeId === SECURITY_REVIEWER
        ? {
            ...node,
            queuedMessages: [
              {
                id: 'node-security-queued',
                text: NODE_QUEUED_TEXT,
                ...(interruptUnsupported ? { interruptUnsupported: true } : {}),
              },
            ],
          }
        : node,
    ),
  }
}

/** The goal shows `text` in both the step pane and the run pane. */
function withGoal(
  run: WorkflowRunObservation,
  text: string,
  goalRevision: WorkflowRunGoalRevision,
): WorkflowRunObservation {
  return {
    ...run,
    detail: { ...run.detail, goal: text },
    ...(run.overview ? { overview: { ...run.overview, goal: text } } : {}),
    goalRevision,
  }
}

const REVISABLE: WorkflowRunGoalRevision = {
  revision: 2,
  history: [],
  control: { allowed: true },
  answeredElsewhere: null,
}

/**
 * The queued node message drawn by `node-message-queued`, also kept by the
 * derived `composer-edge-graph` drawing.
 */
export function withNodeQueuedMessage(run: WorkflowRunObservation): WorkflowRunObservation {
  return withReviewerQueue(run, false)
}

/** Apply a node-message or goal overlay onto the Nightly run, or null for other scenarios. */
export function runActionRunForScenario(
  run: WorkflowRunObservation,
  scenarioId: string,
): WorkflowRunObservation | null {
  switch (scenarioId) {
    case 'workflow-run-node-message-queued':
      return withReviewerQueue(run, false)
    case 'workflow-run-node-message-refused':
      return withReviewerQueue(run, true)
    case 'workflow-run-node-message-unavailable':
      return { ...run, onDemand: [...run.onDemand, docsCheckerOnDemand()] }
    case 'workflow-run-revise-goal':
    case 'workflow-run-revise-goal-failed':
      return withGoal(run, GOAL_2, REVISABLE)
    case 'workflow-run-goal-revised':
      return withGoal(run, GOAL_3, {
        revision: 3,
        history: [
          { revision: 2, text: GOAL_2 },
          { revision: 1, text: GOAL_1 },
        ],
        control: { allowed: true },
        answeredElsewhere: null,
      })
    case 'workflow-run-revise-goal-unavailable':
      return withGoal(run, GOAL_2, {
        ...REVISABLE,
        control: { allowed: false, reason: GOAL_REVISE_REFUSED },
      })
    case 'workflow-run-revise-goal-answered-elsewhere':
      return withGoal(run, GOAL_2, {
        ...REVISABLE,
        control: { allowed: false, reason: GOAL_REVISE_REFUSED },
        answeredElsewhere: { callerAnswer: CALLER_GOAL, savedDraft: GOAL_3 },
      })
    default:
      return null
  }
}
