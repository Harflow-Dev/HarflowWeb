/**
 * Owner-approved Design 9cfcc3f states (composer trailing slot, Changes
 * inline, Events usage, composer edge, run top bar).
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import { QUEUE_SELECTED_CHROME } from './scenarioCatalogTaskChanges'
import { COMPOSER_EDGE_PARALLEL_GROUP_ID } from './parallelGroupFixtures'
import { TASK_CHANGES_INLINE_ID } from './taskChangesFixtureIds'
import {
  TASK_EVENTS_POPULATED_ID,
  TASK_EVENTS_RESULT_USAGE_ID,
} from './taskEventsFixtureIds'
import {
  COMPOSER_EDGE_SHORT_TASK_ID,
  COMPOSER_EDGE_TASK_ID,
  SLOT_RELEASE_TASK_ID,
  taskLoadFor,
} from './taskFixtures'
import {
  NIGHTLY_AUDIT_RUN_ID,
  SECURITY_REVIEWER_NODE_ID,
} from './workflowExecutionFixtures'

const tasks = (taskId: string) => taskLoadFor(taskId)

const DESIGN = '9cfcc3f'

export const DESIGN_APPROVED_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'task-running-composer-empty',
    label: 'Task · running composer empty',
    description: `Approved task/running-composer-empty (Design ${DESIGN}). Icon-only Stop in the trailing slot.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: { openTaskId: SLOT_RELEASE_TASK_ID },
  }),
  base({
    id: 'task-running-composer-draft',
    label: 'Task · running composer draft',
    description: `Approved task/running-composer-draft (Design ${DESIGN}). Queued Send and Send now with a nonblank draft.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: {
      openTaskId: SLOT_RELEASE_TASK_ID,
      followUpDraft: 'Please check the cancellation path too.',
    },
  }),
  base({
    id: 'task-changes-inline',
    label: 'Task · Changes · inline',
    description: `Approved task/changes-inline (Design ${DESIGN}). File rows expand stored diffs above the next file.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openTaskId: TASK_CHANGES_INLINE_ID,
      eventsPaneOpen: true,
      paneTab: 'changes',
      changesChrome: QUEUE_SELECTED_CHROME,
    },
  }),
  base({
    id: 'task-events-result-usage',
    label: 'Task · Events · result and usage',
    description: `Approved task/events-result-usage (Design ${DESIGN}). Reported result and usage in Events.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openTaskId: TASK_EVENTS_RESULT_USAGE_ID,
      eventsPaneOpen: true,
      paneTab: 'events',
      eventsFactsReveal: 'reported',
    },
  }),
  base({
    id: 'task-events-usage',
    label: 'Task · Events · usage',
    description: `Approved task/events-usage (Design ${DESIGN}). Reported usage when the transcript already has Summary.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openTaskId: TASK_EVENTS_POPULATED_ID,
      eventsPaneOpen: true,
      paneTab: 'events',
      eventsFactsReveal: 'reported',
    },
  }),
  base({
    id: 'task-composer-edge',
    label: 'Task · composer edge',
    description: `Approved task/composer-edge (Design ${DESIGN}). Activity fades while more content remains below.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: { openTaskId: COMPOSER_EDGE_TASK_ID },
  }),
  base({
    id: 'task-composer-edge-end',
    label: 'Task · composer edge end',
    description: `Approved task/composer-edge-end (Design ${DESIGN}). Fade clears at the last message.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: {
      openTaskId: COMPOSER_EDGE_TASK_ID,
      composerEdgeScrollEnd: true,
    },
  }),
  base({
    id: 'task-composer-edge-short',
    label: 'Task · composer edge short',
    description: `Approved task/composer-edge-short (Design ${DESIGN}). Short feed, composer anchored, no fade.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: { openTaskId: COMPOSER_EDGE_SHORT_TASK_ID },
  }),
  base({
    id: 'task-composer-edge-embedded',
    label: 'Task · composer edge embedded',
    description: `Approved task/composer-edge-embedded (Design ${DESIGN}). Shared conversation boundary.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    messagingCapability: true,
    seed: { openTaskId: SLOT_RELEASE_TASK_ID },
  }),
  base({
    id: 'parallel-group-composer-edge',
    label: 'Parallel group · composer edge',
    description: `Approved parallel-group/composer-edge (Design ${DESIGN}). Lane activity above its fixed composer.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: { openParallelGroupId: COMPOSER_EDGE_PARALLEL_GROUP_ID },
  }),
  base({
    id: 'workflow-run-composer-edge-parallel',
    label: 'Workflow run · composer edge Parallel',
    description: `Approved workflow-run/composer-edge-parallel (Design ${DESIGN}). Task lane activity above its composer.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'parallel',
    },
  }),
  base({
    id: 'workflow-run-composer-edge-graph',
    label: 'Workflow run · composer edge Graph',
    description: `Approved workflow-run/composer-edge-graph (Design ${DESIGN}). Selected on-demand worker composer edge; it keeps the queued message and Send now of workflow-run/node-message-queued.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID,
    },
  }),
  base({
    id: 'workflow-run-topbar-no-more',
    label: 'Workflow run · top bar no More',
    description: `Approved workflow-run/topbar-no-more (Design ${DESIGN}). Run started line, Pause and Cancel run, no More actions; sidebar shows elapsed time.`,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
    },
  }),
]
