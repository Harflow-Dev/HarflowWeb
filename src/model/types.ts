import type { HarnessModelsObservation } from './backendModels'
import type { HarnessId, ModelId, ObservationId, RepositoryId, TaskId } from './ids'

/** Appearance preference — system follows the host. */
export type Appearance = 'system' | 'light' | 'dark'

/**
 * Requested access label for the composer.
 * Describes intent only; the mock does not enforce permissions.
 */
export type AccessLevel = 'read_only' | 'edit_repo' | 'publish' | 'full'

export type AccessOption = {
  readonly id: AccessLevel
  readonly label: string
  readonly hint: string
  readonly available: boolean
}

export type RepositoryOption = {
  readonly id: RepositoryId
  /** Display name for a future server-hosted repository. */
  readonly label: string
  /**
   * Fixture absolute path for the repository picker (Design 56b49cb).
   * Absent on workflow-only lists that are not the New task picker.
   */
  readonly path?: string
}

export type ModelOption = {
  readonly id: ModelId
  readonly label: string
  /** Contract `default` when the row comes from a backend-models listing. */
  readonly default?: boolean | null
}

export type HarnessOption = {
  readonly id: HarnessId
  readonly label: string
  readonly available: boolean
  readonly unavailableReason: string | null
  readonly models: readonly ModelOption[]
  readonly defaultModelId: ModelId | null
  /** Access levels this harness fixture admits. */
  readonly accessLevels: readonly AccessLevel[]
  /**
   * Whether this harness takes a model option (harness catalog control).
   * False (e.g. Mistral Vibe): no listing is read; typed models are refused by
   * the harness, not by the listing. Default true when omitted.
   */
  readonly acceptsModel?: boolean
  /**
   * When true, the Harness select appends " — not installed" (PATH miss).
   * Distinct from a gated "Unavailable harness" specimen. Default false.
   */
  readonly notInstalled?: boolean
  /**
   * Advisory backend-models observation for the Model combo.
   * Omitted: treat as ready `available` with `models` (legacy fixtures).
   */
  readonly modelsListing?: HarnessModelsObservation
}

export type SidebarGlyph =
  | 'running'
  | 'attention'
  | 'done'
  | 'failed'
  | 'cancelled'
  | 'parallel'
  | 'workflow'

export type SidebarEntry = {
  readonly id: string
  readonly title: string
  readonly meta: string
  readonly glyph: SidebarGlyph
  /**
   * Explicit fixture mapping to a running-task transcript.
   * Null means the row is not a task destination — never invent a fallback task.
   */
  readonly mappedTaskId: import('./ids').TaskId | null
  /**
   * Explicit fixture mapping to a Parallel group screen.
   * Null means the row is not a Parallel group destination.
   * When set, takes precedence over mappedTaskId for navigation.
   */
  readonly mappedParallelGroupId: import('./ids').ParallelGroupId | null
}

/** Sidebar note after a failed work refresh (not a gate). */
export type WorkRefreshFailure = {
  readonly message: string
}

/** One-shot outcome of an explicit work-refresh Retry. */
export type WorkRefreshOutcome =
  | { readonly kind: 'refreshed' }
  | { readonly kind: 'failed'; readonly message: string }

export type SidebarData = {
  readonly running: readonly SidebarEntry[]
  /**
   * Recent work page listing (discriminated). Visible rows come from
   * `recentWorkRows(recentListing)`; selection may be absent from a retained page.
   */
  readonly recentListing: import('./sidebarHistory').RecentWorkListing
  /**
   * Mock-only design-specimen flag for approved sidebar/history-* routes.
   * Drives Running empty copy; ordinary scenarios leave Running unchanged
   * when empty. Not a ctl catalog projection.
   */
  readonly historySpecimen?: boolean
  readonly needsYouCount: number
  /**
   * When true, Running/Recent may be incomplete.
   * Mock-only presentation flag — not a ctl catalog projection.
   */
  readonly coverageIncomplete: boolean
  readonly coverageNote: string | null
  /**
   * Non-gate failure after a work refresh. Null when the last refresh
   * succeeded or no failure has been reported. Last known rows stay.
   */
  readonly refreshFailure: WorkRefreshFailure | null
}

/**
 * Observation-reported composer readiness for Start.
 * checking = harness options still being discovered; unqualified = none ready.
 */
export type ComposerQualification = 'checking' | 'ready' | 'unqualified'

export type ComposerContext = {
  readonly repositories: readonly RepositoryOption[]
  readonly harnesses: readonly HarnessOption[]
  readonly accessOptions: readonly AccessOption[]
  readonly selectedRepositoryId: RepositoryId | null
  readonly selectedHarnessId: HarnessId | null
  readonly selectedModelId: ModelId | null
  readonly selectedAccess: AccessLevel
  readonly qualification: ComposerQualification
  /**
   * Recent repository paths for the picker (newest first, at most five).
   * Fixture paths only — not a filesystem probe. Empty omits the Recent row.
   */
  readonly recentRepositoryPaths?: readonly string[]
  /**
   * Absolute paths the fixture treats as existing folders for path checks.
   * Includes recents plus any Choose folder… target.
   */
  readonly existingRepositoryPaths?: readonly string[]
}

export type ContextLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | {
      readonly kind: 'ready'
      readonly composer: ComposerContext
      readonly sidebar: SidebarData
      /**
       * When true, Running / Recent rows and the Needs you count slot are
       * unread (Design `sidebar/loading`). Composer stays operable.
       */
      readonly sidebarListingLoading?: boolean
    }

/**
 * Start-task outcomes mapped from HarflowMCP 0.0.10 ctl launch-run fixtures:
 * accepted → result.task_id; refused → error; unknown → unknown envelope.
 */
export type StartTaskOutcome =
  | { readonly kind: 'accepted'; readonly taskId: TaskId }
  | { readonly kind: 'refused'; readonly code: string; readonly reason: string }
  | { readonly kind: 'unknown'; readonly message: string }

export type StartTaskRequest = {
  readonly prompt: string
  readonly repositoryId: RepositoryId
  readonly harnessId: HarnessId
  /** Null means Default — leave the model choice to the harness. */
  readonly modelId: ModelId | null
  readonly access: AccessLevel
}

export type ObservationHandle = {
  readonly id: ObservationId
  cancel(): void
}
