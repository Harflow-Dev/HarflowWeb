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
  | { readonly kind: 'updating' }
  | { readonly kind: 'update_failed'; readonly message: string }
  | { readonly kind: 'deep_link_held'; readonly heldTaskId: TaskId }

/**
 * Observation load: `ready` means no gate (runtime qualified and first list
 * settled). Every other specimen is an explicit `gate` state.
 */
export type RuntimeGateLoad =
  | { readonly kind: 'ready' }
  | { readonly kind: 'gate'; readonly state: RuntimeGateState }
