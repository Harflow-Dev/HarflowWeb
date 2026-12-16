import type { EngineRefusalFact, HarnessesLoad } from '../model'

/**
 * Confirmation over Settings → Harnesses (HarflowDesign harness-settings.md:
 * harnesses-remove-confirm, mcp-approvals-add-confirm,
 * mcp-approvals-remove-confirm). Cancel closes; the confirm button stays
 * unavailable because no control here edits a harness configuration.
 */
export type HarnessesDialog =
  | {
      readonly kind: 'remove-harness'
      readonly harnessId: string
      readonly harnessLabel: string
    }
  | {
      readonly kind: 'add-approval'
      readonly harnessId: string
      readonly harnessLabel: string
      readonly value: string
      /** False for a harness that takes exact tool names only (Vibe). */
      readonly wildcards: boolean
    }
  | {
      readonly kind: 'remove-approval'
      readonly harnessId: string
      readonly harnessLabel: string
      readonly entry: string
    }

/**
 * Outcome of a registration action on one row (install, update, remove).
 * Session chrome: the tool failure of the action, drawn on the row it acted
 * on with Retry (owner answer 2 of harness-settings.md).
 */
export type HarnessActionFailure = {
  readonly harnessId: string
  readonly refusal: EngineRefusalFact
}

/** Refused change of the expanded harness's global MCP approvals. */
export type HarnessApprovalRefusal = {
  readonly harnessId: string
  readonly refusal: EngineRefusalFact
}

export type HarnessesScreenState = {
  readonly load: HarnessesLoad
  /**
   * Harness whose MCP approvals are expanded. Session state, so the same
   * harness stays expanded while the observation loads and when it is ready.
   */
  readonly expandedId: string | null
  readonly dialog: HarnessesDialog | null
  /** Value typed in the approvals field of the expanded harness. */
  readonly approvalDraft: string | null
  readonly approvalRefusal: HarnessApprovalRefusal | null
  readonly actionFailure: HarnessActionFailure | null
}

export function initialHarnessesState(): HarnessesScreenState {
  return {
    load: { kind: 'loading' },
    expandedId: null,
    dialog: null,
    approvalDraft: null,
    approvalRefusal: null,
    actionFailure: null,
  }
}

/** The chrome a preview seeds over Settings → Harnesses. */
export type HarnessesChromeSeed = {
  readonly dialog?: HarnessesDialog | null
  readonly approvalDraft?: string | null
  readonly approvalRefusal?: HarnessApprovalRefusal | null
  readonly actionFailure?: HarnessActionFailure | null
}
