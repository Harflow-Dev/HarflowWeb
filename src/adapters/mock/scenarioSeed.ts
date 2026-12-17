import type {
  EngineRefusalFact,
  TaskChangesEntryRef,
  TaskChangesTextObservation,
  TaskId,
  WorkflowBuilderAgent,
  WorkflowBuilderSession,
  WorkflowGenerateRun,
} from '../../model'

/**
 * Settings → Harnesses session chrome a preview scenario seeds after the
 * harnesses observation is ready: a confirmation, a typed approval value, a
 * refused approval change, or a failed registration action on one row.
 */
export type HarnessesChromeScenarioSeed = {
  readonly dialog?:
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
        readonly wildcards: boolean
      }
    | {
        readonly kind: 'remove-approval'
        readonly harnessId: string
        readonly harnessLabel: string
        readonly entry: string
      }
  readonly approvalDraft?: string
  readonly approvalRefusal?: {
    readonly harnessId: string
    readonly refusal: EngineRefusalFact
  }
  readonly actionFailure?: {
    readonly harnessId: string
    readonly refusal: EngineRefusalFact
  }
}

/** Command lifecycle chrome a preview scenario seeds on its open task. */
export type TaskCommandChromeSeed =
  | 'stop-requested'
  | 'continue-starting'
  | 'continue-started'
  | 'continue-unknown'
  | 'continue-refused'

/** Structural mirror of presentation `TaskChangesTurnMember` (turn lineage chrome). */
export type TaskChangesTurnSeed = {
  readonly taskId: TaskId
  readonly turnIndex: number
  readonly turnCount: number
  readonly current: boolean
}

/** Structural mirror of presentation `TaskChangesTextPanel` (specimen chrome). */
export type TaskChangesTextPanelSeed =
  | { readonly kind: 'loading'; readonly entry: TaskChangesEntryRef }
  | { readonly kind: 'chunk'; readonly text: TaskChangesTextObservation }
  | { readonly kind: 'refusal'; readonly entry: TaskChangesEntryRef }

/** Changes-pane chrome a preview scenario seeds after the pane opens. */
export type TaskChangesChromeSeed = {
  readonly selectedEntry?: TaskChangesEntryRef | null
  readonly turnTaskId?: TaskId | null
  readonly expandedRepos?: readonly string[]
  /** Turn lineage drawn by the turn picker (not a task-changes.v1 field). */
  readonly turns?: readonly TaskChangesTurnSeed[]
  /** Stacked text-mode specimen drawn instead of the list. */
  readonly textPanels?: readonly TaskChangesTextPanelSeed[]
}

/**
 * Presentation seed applied by the preview composition after context is ready.
 * Observation still owns qualification and start outcomes; this only sets
 * session chrome that the specimen shows already open or customized.
 * Field unions mirror presentation task-option and OpenMenu values without
 * importing the presentation layer.
 */
export type NewTaskScenarioSeed = {
  readonly prompt?: string
  readonly optionsOpen?: boolean
  readonly openMenu?: 'repository' | 'harness' | 'access' | null
  readonly turns?: string
  readonly effort?:
    | 'default'
    | 'low'
    | 'medium'
    | 'high'
    | 'xhigh'
    | 'unsupported'
  readonly approvals?: 'harness' | 'caller' | 'none'
  /** Empty = Default for the model combo. */
  readonly modelText?: string
  readonly modelSuggestionsOpen?: boolean
  readonly selectedHarnessId?: string
  readonly repositoryPath?: string
  readonly repositoryPathInvalid?: boolean
  readonly repositoryChipTipPath?: string | null
  readonly repositoryChipFocusPath?: string | null
  readonly sidebarCollapsed?: boolean
  /** Preview frame size matching Design centered-minimum (1000×620). */
  readonly frame?: 'default' | 'minimum'
  /** Submit once after ready so starting/refused specimens are observation-driven. */
  readonly autoSubmit?: boolean
  /** Open a mapped task after context is ready (transcript scenarios). */
  readonly openTaskId?: string
  /** Stop or Continue command lifecycle chrome after the task observation is ready. */
  readonly taskCommandChrome?: TaskCommandChromeSeed
  /**
   * Transient messaging command outcome for the open task (session chrome:
   * the status ledger offers no event-level outcome, so the mock seeds it).
   */
  readonly taskMessagingOutcome?: 'cancelled' | 'delivered'
  /** Send-now refusals from send acknowledgements, keyed by message id. */
  readonly taskSendNowRefusals?: readonly {
    readonly messageId: string
    readonly code: string
    readonly message: string
  }[]
  /**
   * Approval respond refusals held in session chrome (acknowledgement only),
   * keyed by request id. Seeded for stale / answered-elsewhere / refused.
   */
  readonly taskApprovalRefusals?: readonly {
    readonly requestId: string
    readonly reason: string
    readonly interaction?: {
      readonly answeredBy: 'caller' | 'monitor'
      readonly answer: 'approve' | 'reject'
      readonly answeredAt: number
    }
  }[]
  /**
   * Needs you task-approval respond refusals held in session chrome,
   * keyed by task id + request id.
   */
  readonly needsYouApprovalRefusals?: readonly {
    readonly taskId: string
    readonly requestId: string
    readonly reason: string
    readonly interaction?: {
      readonly answeredBy: 'caller' | 'monitor'
      readonly answer: 'approve' | 'reject'
      readonly answeredAt: number
    }
  }[]
  /** Unsent local drafts for Needs you workflow questions, by item id. */
  readonly needsYouQuestionDrafts?: readonly {
    readonly itemId: string
    readonly text: string
  }[]
  /** Needs you workflow checkpoint opens already stale. */
  readonly needsYouCheckpointStale?: {
    readonly runId: string
    readonly attentionCheckpointId: string
  }
  /** Open the task overflow More-actions menu after the observation is ready. */
  readonly taskOverflowMenuOpen?: boolean
  /** Screen identity: the approved transcript routes draw no More anchor. */
  readonly taskOverflowAnchorOmitted?: boolean
  /** Open a task confirmation dialog after the observation is ready. */
  readonly taskDialog?: 'stop' | 'takeover'
  /** Open the right pane (Events for transcript states; Changes otherwise). */
  readonly eventsPaneOpen?: boolean
  /**
   * Open the pane while the task observation is still deferred (loading-pane).
   * Requires `eventsPaneOpen`.
   */
  readonly openPaneWhileLoading?: boolean
  /** Active pane tab after the pane opens (M05 Changes ↔ Events). */
  readonly paneTab?: 'changes' | 'events' | 'artifacts'
  /** Expand an Events facts group (top-bar chip reveal). */
  readonly eventsFactsReveal?:
    | 'enforcement'
    | 'notices'
    | 'continuity'
    | 'reported'
  /**
   * When seeding a facts reveal, move keyboard focus to the section summary.
   * Pointer-style reveals leave focus where it was (Design 9cfcc3f). Default true.
   */
  readonly eventsFactsRevealFocus?: boolean
  /** Initial follow-up draft for running-composer-draft. */
  readonly followUpDraft?: string
  /** Land the activity viewport at the end (composer-edge-end). */
  readonly composerEdgeScrollEnd?: boolean
  /** Seed Changes-pane selection / expansion after the pane is open. */
  readonly changesChrome?: TaskChangesChromeSeed
  /**
   * After the Events read is ready, ask for the older page once (what a
   * person's Load earlier does). The mock engine answers per task.
   */
  readonly eventsLoadEarlier?: boolean
  /** Navigate to a main route after context is ready. */
  readonly openRoute?:
    | 'new-task'
    | 'workflows'
    | 'resources'
    | 'statistics'
    | 'settings'
    | 'needs-you'
    | 'pending-launches'
  readonly openWorkflowEditorId?: string
  /** Select a node after the editor observation is ready (e.g. orchestrator). */
  readonly openWorkflowEditorNodeId?: string
  /**
   * Unsaved draft applied after the editor is ready, in this order: field
   * edits, name, name focus, seeded save and delete failures (earlier
   * attempts' outcomes; web has no save or delete operation), the Edit with
   * agent request text, a seeded builder run (web has no builder operation),
   * the missing workflows menu, the More actions menu, a dialog.
   */
  readonly workflowEditorDraft?: {
    readonly edits?: readonly {
      readonly nodeId: string
      readonly fieldId: string
      readonly value: string | boolean
    }[]
    readonly name?: string
    readonly focusName?: boolean
    readonly saveFailure?: string
    readonly deleteFailure?: string
    readonly agentRequest?: string
    readonly builder?: WorkflowBuilderSession
    readonly missingMenuOpen?: boolean
    readonly moreMenuOpen?: boolean
    readonly dialog?: 'discard' | 'replace-missing' | 'delete' | 'agent-request'
  }
  /**
   * New workflow and Generate, applied once the Workflows list is ready, in
   * this order: the Generate form (name, description, seeded builder agents,
   * a seeded refusal or interrupted request, the Builder options popover), a
   * seeded builder run for a new workflow (web has no builder operation),
   * the New workflow menu.
   */
  readonly workflowGenerate?: {
    readonly newMenuOpen?: boolean
    readonly form?: {
      readonly name: string
      readonly description: string
      readonly agents?: {
        readonly builder: WorkflowBuilderAgent
        readonly fallbacks: readonly WorkflowBuilderAgent[]
      }
      readonly refusal?: string
      readonly uncertain?: boolean
      readonly optionsOpen?: boolean
    }
    readonly run?: WorkflowGenerateRun
  }
  readonly openWorkflowExecutionId?: string
  /** Select a graph / on-demand node after the run observation is ready. */
  readonly openWorkflowExecutionNodeId?: string
  /** Select the orchestrator card after the run observation is ready. */
  readonly openWorkflowExecutionOrchestrator?: boolean
  /** Deselect the run's step so Graph shows the run pane (graph-no-selection). */
  readonly workflowRunNoStepSelected?: boolean
  /** Turn the run pane toggle off (parallel-run-pane-collapsed). */
  readonly workflowRunPaneHidden?: boolean
  /**
   * Open the revise-goal form with this draft and, when set, the engine
   * message of a refused save (Design workflow-run/revise-goal-failed).
   */
  readonly workflowRunGoalForm?: {
    readonly draft: string
    readonly failure: string | null
  }
  readonly openParallelGroupId?: string
  /** Parallel group chrome after the group observation is ready. */
  readonly parallelGroupShowPrompt?: boolean
  readonly parallelGroupOpenMenuLaneId?: string | null
  readonly parallelGroupCancelAllConfirm?: boolean
  /** Queued-message Cancel outcome kind, scoped to one lane (command result; preview only). */
  readonly parallelGroupQueuedCancelOutcome?: {
    readonly laneId: string
    readonly kind: 'cancelled'
  }
  /** Open Pending launches (inventory or a launch detail). */
  readonly openPendingLaunches?: boolean
  readonly openPendingLaunchId?: string
  readonly pendingLaunchStopConfirm?: boolean
  /** Prior Stop request outcome shown on the detail (result of the Stop command). */
  readonly pendingLaunchStopOutcome?: 'requested' | 'uncertain' | 'refused'
  readonly workflowRunView?: 'graph' | 'parallel'
  readonly settingsSection?: 'general' | 'harnesses'
  /**
   * Apply under the scenario's confirmed runtime gate instead of waiting for
   * ready (preview only), so `openRoute: 'settings'` opens Settings over that
   * gate and `sidebarCollapsed` draws the gated rail (Design `461e10c`).
   */
  readonly applyUnderRuntimeGate?: boolean
  /** Harness id whose MCP approvals start expanded (Settings Harnesses). */
  readonly settingsExpandedHarnessId?: string
  /** Harnesses session chrome, applied once the observation is ready. */
  readonly settingsHarnessesChrome?: HarnessesChromeScenarioSeed
  /** Open the work-refresh connection tip on first paint (preview only). */
  readonly connectionTipOpen?: boolean
}
