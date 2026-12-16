import type {
  MessagingCapabilityLoad,
  WorkflowRunObservation,
  WorkflowRunOnDemand,
} from '../model'

/**
 * Which run composers lock, and why (HarflowDesign `461e10c`,
 * `v2/docs/decisions/run-message-locks.md`, approved 2026-11-20).
 *
 * - Lanes lock on a completed, cancelling or cancelled run.
 * - Graph node composers lock on a cancelled run; without the messaging
 *   capability they take the unsupported form; a node that was never called
 *   locks with its own reason (Design `workflow-run/messages-unsupported`,
 *   `node-message-unavailable`, approved 2026-11-15).
 * - The orchestrator composer locks on a completed or cancelled run (and on a
 *   cancelling one, see `workflowRunOrchestratorPane.ts`).
 * - Without the engine's messaging capability, lanes take the unsupported
 *   form: no placeholder, no hint, Send disabled.
 * Failed runs keep their composers open: messages are retained for recovery.
 */

export const RUN_LOCK_COPY = {
  complete: 'Messages are off — this run is complete',
  cancelling: 'Messages are off — this run is cancelling',
  cancelled: 'Messages are off — this run was cancelled',
} as const

/** Mac `WorkflowActivityMessageComposer.swift:17`. */
export const NODE_MESSAGE_COPY = {
  notStarted: 'This node has no issued task or child workflow to message yet.',
} as const

export type RunComposerLock =
  | { readonly kind: 'open' }
  | { readonly kind: 'locked'; readonly reason: string }
  | { readonly kind: 'unsupported' }

const OPEN: RunComposerLock = { kind: 'open' }

function locked(reason: string): RunComposerLock {
  return { kind: 'locked', reason }
}

/** True only when the engine says it does not take messages. Loading is not a no. */
export function messagingUnsupported(capability: MessagingCapabilityLoad): boolean {
  return capability.kind === 'ready' && !capability.supported
}

/** The lock of every lane composer of this run. A run status lock wins over the unsupported form. */
export function laneComposerLock(
  run: WorkflowRunObservation,
  capability: MessagingCapabilityLoad,
): RunComposerLock {
  switch (run.phase) {
    case 'completed':
      return locked(RUN_LOCK_COPY.complete)
    case 'cancelling':
      return locked(RUN_LOCK_COPY.cancelling)
    case 'cancelled':
      return locked(RUN_LOCK_COPY.cancelled)
    default:
      return messagingUnsupported(capability) ? { kind: 'unsupported' } : OPEN
  }
}

const UNOBSERVED: MessagingCapabilityLoad = { kind: 'loading' }

/**
 * The lock of an on-demand node composer. A cancelled run wins; then an
 * engine without messages (no message can reach any node, so it says nothing
 * more); then a node that was never called and has nothing to message yet.
 */
export function nodeComposerLock(
  run: WorkflowRunObservation,
  node: WorkflowRunOnDemand | null = null,
  capability: MessagingCapabilityLoad = UNOBSERVED,
): RunComposerLock {
  if (run.phase === 'cancelled') return locked(RUN_LOCK_COPY.cancelled)
  if (messagingUnsupported(capability)) return { kind: 'unsupported' }
  if (node !== null && node.call === null) return locked(NODE_MESSAGE_COPY.notStarted)
  return OPEN
}

/**
 * Send now sits beside Send while the node holds a queued message and its
 * composer is open (Design `workflow-run/node-message-queued`).
 */
export function nodeOffersSendNow(node: WorkflowRunOnDemand, lock: RunComposerLock): boolean {
  return lock.kind === 'open' && (node.queuedMessages?.length ?? 0) > 0
}

/**
 * True while the run still decides its next node, so the Parallel footer's
 * orchestrator line is shown. Settled and cancelling runs drop it.
 */
export function workflowRunShowsOrchestratorFooter(run: WorkflowRunObservation): boolean {
  return run.phase !== 'completed' && run.phase !== 'cancelled' && run.phase !== 'cancelling'
}
