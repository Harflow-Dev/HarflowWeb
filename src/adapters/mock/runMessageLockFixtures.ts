/**
 * Run message lock overlays (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-questions.js`, decision
 * `v2/docs/decisions/run-message-locks.md`, approved 2026-11-20).
 * Lane text is the drawings' fixture text.
 */
import type { WorkflowRunLane, WorkflowRunObservation, WorkflowRunParallel } from '../../model'

const QUEUED_TEXT = 'Also list which advisories have a fixed version.'
const DRAFT_DONE = 'Opened one pull request with the three upgrades and the lockfile changes.'

/** The second lane ends done: its working row goes and an end row closes it. */
function npmDone(lane: WorkflowRunLane): WorkflowRunLane {
  return {
    ...lane,
    status: 'done',
    statusMeta: 'Done 02:51',
    blocks: lane.blocks.filter((block) => block.kind !== 'working'),
    end: { kind: 'done', clock: '02:51' },
  }
}

/** The pending third lane ran and ended done. */
function draftDone(lane: WorkflowRunLane): WorkflowRunLane {
  return {
    ...lane,
    status: 'done',
    statusMeta: 'Done 02:40',
    blocks: [{ kind: 'agent', runs: [{ kind: 'text', value: DRAFT_DONE }] }],
    end: { kind: 'done', clock: '02:40' },
  }
}

function completedLanes(parallel: WorkflowRunParallel): WorkflowRunParallel {
  return {
    ...parallel,
    lanes: parallel.lanes.map((lane) => {
      if (lane.id === 'lane-scan-npm') return npmDone(lane)
      if (lane.id === 'lane-draft-pr') return draftDone(lane)
      return lane
    }),
  }
}

/** A message queued earlier to the running lane keeps its Cancel while the run cancels. */
function cancellingLanes(parallel: WorkflowRunParallel): WorkflowRunParallel {
  return {
    ...parallel,
    lanes: parallel.lanes.map((lane) =>
      lane.id === 'lane-scan-npm'
        ? { ...lane, queuedMessages: [{ id: 'lane-npm-queued', text: QUEUED_TEXT }] }
        : lane,
    ),
  }
}

/** Apply a run-message-locks overlay onto the Nightly run, or null for other scenarios. */
export function runMessageLockRunForScenario(
  run: WorkflowRunObservation,
  scenarioId: string,
): WorkflowRunObservation | null {
  const id = scenarioId.replace(/-minimum$/, '')
  switch (id) {
    case 'workflow-run-lanes-completed':
      return {
        ...run,
        phase: 'completed',
        parallel: run.parallel ? completedLanes(run.parallel) : null,
      }
    case 'workflow-run-lanes-cancelling':
      return {
        ...run,
        phase: 'cancelling',
        parallel: run.parallel ? cancellingLanes(run.parallel) : null,
      }
    case 'workflow-run-cancelled-node-locked':
    case 'workflow-run-cancelled-orchestrator-locked':
      return { ...run, phase: 'cancelled' }
    default:
      return null
  }
}
