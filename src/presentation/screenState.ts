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
  readonly selectedAccess: AccessLevel
  readonly openMenu: OpenMenu
  readonly optionsOpen: boolean
  readonly effort: EffortLevel
  readonly turns: string
  readonly approvals: ApprovalsMode
  readonly submission: SubmissionStatus
  readonly canSubmit: boolean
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
    selectedAccess: 'edit_repo',
    openMenu: null,
    optionsOpen: false,
    effort: DEFAULT_EFFORT,
    turns: DEFAULT_TURNS,
    approvals: DEFAULT_APPROVALS,
    submission: { kind: 'idle' },
    canSubmit: false,
  }
}
