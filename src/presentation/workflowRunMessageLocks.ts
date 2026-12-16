import type { MessagingCapabilityLoad, WorkflowRunObservation } from '../model'

/**
 * Which run composers lock, and why (HarflowDesign `461e10c`,
 * `v2/docs/decisions/run-message-locks.md`, approved 2026-11-20).
 *
 * - Lanes lock on a completed, cancelling or cancelled run.
 * - Graph node composers lock on a cancelled run only.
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

/** The lock of a graph node composer. Only a cancelled run locks it. */
export function nodeComposerLock(run: WorkflowRunObservation): RunComposerLock {
  return run.phase === 'cancelled' ? locked(RUN_LOCK_COPY.cancelled) : OPEN
}

/**
 * True while the run still decides its next node, so the Parallel footer's
 * orchestrator line is shown. Settled and cancelling runs drop it.
 */
export function workflowRunShowsOrchestratorFooter(run: WorkflowRunObservation): boolean {
  return run.phase !== 'completed' && run.phase !== 'cancelled' && run.phase !== 'cancelling'
}
