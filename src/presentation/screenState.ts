import type {
  AccessLevel,
  Appearance,
  ContextLoad,
  HarnessId,
  ModelId,
  RecentWorkListing,
  RepositoryId,
  TaskId,
} from '../model'
import type {
  RecentWorkSessionState,
  RecentWorkUiCue,
} from './sidebarHistorySession'
import {
  DEFAULT_APPROVALS,
  DEFAULT_EFFORT,
  DEFAULT_TURNS,
  type ApprovalsMode,
  type EffortLevel,
} from './taskOptions'

export type OpenMenu = 'repository' | 'harness' | 'access' | null

export type WorkRefreshState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'pending' }

export type SubmissionStatus =
  | { readonly kind: 'idle' }
  | { readonly kind: 'pending' }
  | { readonly kind: 'accepted'; readonly taskId: TaskId }
  | { readonly kind: 'refused'; readonly code: string; readonly reason: string }
  | { readonly kind: 'unknown'; readonly message: string }

export type NewTaskScreenState = {
  readonly appearance: Appearance
  readonly sidebarCollapsed: boolean
  readonly context: ContextLoad
  /**
   * First-page Recent work listing from the last ready context (before session
   * merge). Null when context is not ready.
   */
  readonly recentWorkFirstPage: RecentWorkListing | null
  /** Older-page rows and Retry phase keyed by first-page listing identity. */
  readonly recentWorkSession: RecentWorkSessionState | null
  /** One-shot focus / StatusRegion cue after Retry transitions. */
  readonly recentWorkUiCue: RecentWorkUiCue | null
  readonly prompt: string
  readonly selectedRepositoryId: RepositoryId | null
  readonly selectedHarnessId: HarnessId | null
  readonly selectedModelId: ModelId | null
  /**
   * Typed model id for the editable combo. Empty string means Default.
   * Free text is never blocked by the listing (advisory).
   */
  readonly modelText: string
  /** Suggestions list open beside the Model combo. */
  readonly modelSuggestionsOpen: boolean
  /**
   * Repository path field (picker). Empty means no repository chosen.
   * Checked on commit (blur/Return) and again at Start.
   */
  readonly repositoryPath: string
  /** True after a committed path that is not an existing fixture folder. */
  readonly repositoryPathInvalid: boolean
  /** Seeded tooltip path on a recent chip (hover specimen). */
  readonly repositoryChipTipPath: string | null
  /** Seeded keyboard-focus path on a recent chip (focus specimen). */
  readonly repositoryChipFocusPath: string | null
  readonly selectedAccess: AccessLevel
  readonly openMenu: OpenMenu
  readonly optionsOpen: boolean
  readonly effort: EffortLevel
  readonly turns: string
  readonly approvals: ApprovalsMode
  readonly submission: SubmissionStatus
  readonly canSubmit: boolean
  /** Explicit work-refresh Retry flight (sidebar note). */
  readonly workRefresh: WorkRefreshState
}

export function initialScreenState(
  appearance: Appearance = 'system',
): NewTaskScreenState {
  return {
    appearance,
    sidebarCollapsed: false,
    context: { kind: 'loading' },
    recentWorkFirstPage: null,
    recentWorkSession: null,
    recentWorkUiCue: null,
    prompt: '',
    selectedRepositoryId: null,
    selectedHarnessId: null,
    selectedModelId: null,
    modelText: '',
    modelSuggestionsOpen: false,
    repositoryPath: '',
    repositoryPathInvalid: false,
    repositoryChipTipPath: null,
    repositoryChipFocusPath: null,
    selectedAccess: 'edit_repo',
    openMenu: null,
    optionsOpen: false,
    effort: DEFAULT_EFFORT,
    turns: DEFAULT_TURNS,
    approvals: DEFAULT_APPROVALS,
    submission: { kind: 'idle' },
    canSubmit: false,
    workRefresh: { kind: 'idle' },
  }
}
