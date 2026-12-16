/**
 * Settings harness facts. Installation, MCP registration, and qualification
 * are independent. None is derived from another.
 * Labels are fixture copy, not a probe of this computer.
 */

export type HarnessInstallFact =
  | { readonly kind: 'installed' }
  | { readonly kind: 'update-available' }
  | { readonly kind: 'not-found'; readonly label: string }
  | { readonly kind: 'unknown' }

export type HarnessRegistrationFact =
  | { readonly kind: 'registered' }
  | { readonly kind: 'not-registered' }
  | { readonly kind: 'unknown' }

export type HarnessQualificationFact =
  | { readonly kind: 'ready'; readonly label: string }
  | { readonly kind: 'not-qualified'; readonly label: string }
  /** No native qualification target (G-HARNESS); plain label, no glyph. */
  | { readonly kind: 'plain'; readonly label: string }
  | { readonly kind: 'unknown' }

export type HarnessUnavailableAction =
  | 'mcp-approvals'
  | 'remove'
  | 'update'
  /** Retry of a failed registration action, on the row it acted on. */
  | 'retry'

/**
 * An engine refusal: the message is the main text and the code goes on a
 * "Code" detail line (engine and runtime owner answer 6, HarflowDesign
 * harness-settings.md "Refusals").
 */
export type EngineRefusalFact = {
  readonly message: string
  readonly code: string
}

/**
 * Tool approvals recorded for one harness.
 * `unknown` is missing data. It is not an empty approved list.
 * `null` on the harness means this row has no approval observation.
 * `configPath` / `detail` map engine `config_path` / `detail` (mcp-allowlist).
 */
export type HarnessApprovalsFact =
  | {
      readonly kind: 'listed'
      readonly entries: readonly string[]
      readonly configPath: string | null
      readonly detail: string | null
      /**
       * False for a harness that takes exact tool names only (Vibe): a typed
       * `*` keeps Add approval disabled and the help text says why.
       */
      readonly wildcards: boolean
    }
  /** Engine `supported: false`: the reason is shown, every control disabled. */
  | {
      readonly kind: 'unsupported'
      readonly configPath: string | null
      readonly reason: string
    }
  /** The read gave no answer. Backticks mark the failed command. */
  | { readonly kind: 'read-failed'; readonly message: string }
  /** The runtime advertises no global MCP approvals feature. */
  | { readonly kind: 'capability-missing' }
  | { readonly kind: 'unknown' }

export type SettingsHarnessFact = {
  readonly id: string
  readonly label: string
  readonly hint: string | null
  readonly install: HarnessInstallFact
  readonly registration: HarnessRegistrationFact
  readonly qualification: HarnessQualificationFact
  readonly approvals: HarnessApprovalsFact | null
  readonly actions: readonly HarnessUnavailableAction[]
  /**
   * The setup row's own notes (for example "Registered via `codex mcp add`.").
   * Backticks mark a command. Null when the row carries none.
   */
  readonly note: string | null
}

/** State of one native qualification card (HarflowMac qualification model). */
export type QualificationCardState =
  | 'not-checked'
  | 'qualifying'
  | 'ready'
  | 'failed'
  | 'failed-at-runtime'
  | 'cancelled'
  | 'binary-changed'
  | 'unsupported-runtime'

export type QualificationCardAction =
  | 'check-harness'
  | 'cancel-check'
  | 'check-again'
  | 'retry-qualification'

/** One feature row: "<Ready|Failed|Unavailable> · <source>" and its reason. */
export type QualificationFeatureFact = {
  readonly id: string
  readonly result: string
  readonly reason: string | null
}

/**
 * One entry of the qualification section. A card is a harness with native
 * qualification (or the discovery card); a line is a harness without it, or
 * the approved page's plain row. Backticks in a message mark a command.
 */
export type HarnessQualificationEntry =
  | {
      readonly kind: 'card'
      readonly id: string
      readonly identity: string
      readonly state: QualificationCardState
      readonly message: string
      readonly features: readonly QualificationFeatureFact[]
      readonly action: QualificationCardAction | null
      readonly note: string | null
    }
  | {
      readonly kind: 'line'
      readonly id: string
      readonly identity: string
      readonly fact: HarnessQualificationFact
    }

/** Where the fixture says the MCP server binary is registered. */
export type McpServerFact =
  | { readonly kind: 'registered'; readonly serverLabel: string }
  | { readonly kind: 'not-registered' }
  | { readonly kind: 'unknown' }

export type HarnessesObservation = {
  readonly server: McpServerFact
  readonly harnesses: readonly SettingsHarnessFact[]
  /**
   * The setup tool refused this runtime (for example `incompatible_runtime`).
   * The page shows the refusal without rows or the server line.
   */
  readonly setupRefusal: EngineRefusalFact | null
  /**
   * Qualification section entries. Null draws one line per harness row from
   * its own qualification fact (the approved settings/harnesses page).
   */
  readonly qualification: readonly HarnessQualificationEntry[] | null
}

export type HarnessesLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly observation: HarnessesObservation }

export function harnessInstallLabel(install: HarnessInstallFact): string {
  switch (install.kind) {
    case 'installed':
      return 'Installed'
    case 'update-available':
      return 'Update available'
    case 'not-found':
      return install.label
    case 'unknown':
      return 'Unknown'
  }
}

export function harnessRegistrationLabel(
  registration: HarnessRegistrationFact,
): string {
  switch (registration.kind) {
    case 'registered':
      return 'MCP registered'
    case 'not-registered':
      return 'Not registered'
    case 'unknown':
      return 'Registration unknown'
  }
}

export function harnessQualificationLabel(
  qualification: HarnessQualificationFact,
): string {
  switch (qualification.kind) {
    case 'ready':
    case 'not-qualified':
    case 'plain':
      return qualification.label
    case 'unknown':
      return 'Unknown'
  }
}

export function qualificationCardTitle(state: QualificationCardState): string {
  switch (state) {
    case 'not-checked':
      return 'Not checked'
    case 'qualifying':
      return 'Qualifying'
    case 'ready':
      return 'Ready'
    case 'failed':
      return 'Failed'
    case 'failed-at-runtime':
      return 'Failed at runtime'
    case 'cancelled':
      return 'Cancelled'
    case 'binary-changed':
      return 'Binary changed'
    case 'unsupported-runtime':
      return 'Unsupported runtime'
  }
}

export function qualificationActionLabel(
  action: QualificationCardAction,
): string {
  switch (action) {
    case 'check-harness':
      return 'Check harness'
    case 'cancel-check':
      return 'Cancel check'
    case 'check-again':
      return 'Check again'
    case 'retry-qualification':
      return 'Retry qualification'
  }
}
