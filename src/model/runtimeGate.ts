import type { TaskId } from './ids'

/**
 * Mock-only managed-runtime gate. Not a public ctl / harflow-setup operation
 * for the Web; the real deployment needs its own install/update decision.
 */

export type RuntimeGateAction =
  | 'install'
  | 'update'
  | 'retry_setup'
  | 'retry_listing'

export type RuntimeGateActionOutcome =
  | { readonly kind: 'accepted' }
  | { readonly kind: 'failed'; readonly message: string }
  | { readonly kind: 'unknown'; readonly message: string }

/** Discriminated gate phases while the main pane is blocked (or listing). */
export type RuntimeGateState =
  | { readonly kind: 'checking' }
  | { readonly kind: 'install_required' }
  | {
      readonly kind: 'update_required'
      readonly installedVersion: string
      readonly requiredVersion: string
    }
  | { readonly kind: 'installing' }
  | { readonly kind: 'failed'; readonly message: string }
  | {
      readonly kind: 'listing'
      readonly phase: 'pending' | 'failed'
      readonly message: string | null
    }
  /**
   * Updating and update failed carry the same installed and required
   * versions as `update_required`: the approved Settings rows
   * (`settings/runtime-updating`, `runtime-update-failed`) name both.
   */
  | {
      readonly kind: 'updating'
      readonly installedVersion: string
      readonly requiredVersion: string
    }
  | {
      readonly kind: 'update_failed'
      readonly installedVersion: string
      readonly requiredVersion: string
      readonly message: string
    }
  | { readonly kind: 'deep_link_held'; readonly heldTaskId: TaskId }
  | { readonly kind: 'contract_refused'; readonly message: string }
  | {
      readonly kind: 'capability_missing'
      readonly message: string
      readonly code: string
    }

/**
 * Observation load. `ready` means no gate. `loading` / `unavailable` never
 * invent ready. Unknown is not ready.
 */
export type RuntimeGateLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'gate'; readonly state: RuntimeGateState }

export function runtimeGateLoadIsReady(load: RuntimeGateLoad): boolean {
  return load.kind === 'ready'
}
