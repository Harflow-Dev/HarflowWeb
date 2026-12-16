import type {
  LoadMessagingCapabilityUseCase,
  LoadTaskArtifactsUseCase,
  LoadTaskChangesUseCase,
  LoadTaskEventsUseCase,
  LoadTaskUseCase,
  RefreshTaskApprovalUseCase,
  RespondTaskApprovalUseCase,
} from '../application'
import type {
  TaskChangesEntryRef,
  TaskId,
  TaskLoad,
  ObservationHandle,
} from '../model'
import {
  initialTaskState,
  type TaskChangesChrome,
  type TaskCommandChrome,
  type TaskDialogKind,
  type TaskDialogOpener,
  type TaskOverflowChrome,
  type TaskScreenState,
} from './taskState'
import { applyHeldTaskSelection } from './taskSessionHold'
import { taskHoldHost, taskPaneHost } from './taskSessionHosts'
import {
  withComposerEdgeScrollEnd,
  withFollowUpDraft,
} from './taskSessionSeedFields'
import {
  clearedCommandChrome,
  closedTaskDialogState,
  openedTaskDialogState,
  overflowMenuOpenState,
  seededOverflowChromeState,
  withSeededCommandChrome,
} from './taskSessionChrome'
import {
  loadingTaskScreenState,
  seededChangesChromeState,
  PaneMemory,
} from './taskSessionPane'
import {
  runRevealEventsFacts,
  runSetChangesPaneOpen,
} from './taskSessionPaneActions'
import {
  afterTaskLoad,
  eventsObservationDesired,
  nextEarlierEventsState,
  nextExpandedReposState,
  nextPaneTabState,
  nextSelectedEntryState,
  nextSelectedTurnState,
} from './taskSessionPaneOpen'
import {
  cancelledQueuedMessageState,
  seededMessagingChromeState,
  type TaskMessagingSeed,
} from './taskSessionMessaging'
import {
  seededApprovalChromeState,
  type TaskApprovalSeed,
} from './taskSessionApproval'
import { TaskApprovalCommands } from './taskApprovalCommands'
import type { TaskApprovalRegistry } from './taskApprovalRegistry'
import { MessagingCapabilityWatch } from './taskMessagingCapabilityWatch'
import { TaskPaneObservers } from './taskSessionObservers'
import type { ArtifactsReadMode } from './taskSessionArtifacts'
import { UNSUPPORTED_TASK_ARTIFACTS } from './taskArtifactsState'
import type { EventsFactsRevealId } from './taskTopbarChips'
import type { ApprovalDecision } from '../model'
import { adoptObservation } from './adoptObservation'

export type TaskListener = (state: TaskScreenState) => void

/** Selected task + Changes/Events pane observation; rejects stale callbacks. */
export class TaskSession {
  private state = initialTaskState()
  private observationEpoch = 0
  private closed = false
  /** True after suspend() until start()/resume()/dispose() clear it. */
  private suspended = false
  /** False until the first start(); cleared on dispose. */
  private started = false
  private observation: ObservationHandle | null = null
  /** Pane open state and tab per task id, kept for the session. */
  private readonly paneMemory = new PaneMemory()
  /** The selection came back with remembered pane choices (no default open). */
  private paneRestored = false
  /**
   * Explicit deep-link hold: survives dispose/start and blocks observeTask /
   * pane observation until openTask releases it.
   */
  private selectionHeld = false
  private readonly listeners = new Set<TaskListener>()
  private readonly loadTask: LoadTaskUseCase
  private readonly capability: MessagingCapabilityWatch
  private readonly panes: TaskPaneObservers
  private readonly registry: TaskApprovalRegistry
  private readonly approvals: TaskApprovalCommands

  constructor(
    loadTask: LoadTaskUseCase,
    loadTaskChanges: LoadTaskChangesUseCase,
    loadTaskEvents: LoadTaskEventsUseCase,
    loadMessagingCapability: LoadMessagingCapabilityUseCase,
    registry: TaskApprovalRegistry,
    respondApproval: RespondTaskApprovalUseCase,
    refreshApproval: RefreshTaskApprovalUseCase,
    loadTaskArtifacts: LoadTaskArtifactsUseCase = UNSUPPORTED_TASK_ARTIFACTS,
  ) {
    this.loadTask = loadTask
    this.registry = registry
    this.capability = new MessagingCapabilityWatch(
      loadMessagingCapability,
      (load) => this.publish({ ...this.state, messagingCapability: load }),
    )
    this.panes = new TaskPaneObservers({
      isDisposed: () => this.closed,
      getState: () => this.state,
      publish: (next) => this.publish(next),
      loadTaskChanges,
      loadTaskEvents,
      loadTaskArtifacts,
    })
    this.approvals = new TaskApprovalCommands(
      {
        isDisposed: () => this.closed,
        getState: () => this.state,
        publish: (next) => this.publish(next),
      },
      registry,
      respondApproval,
      refreshApproval,
    )
  }

  subscribe(listener: TaskListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => { this.listeners.delete(listener) }
  }

  getState(): TaskScreenState {
    return this.approvals.withSubmitting(this.state)
  }

  isDisposed(): boolean { return this.closed }

  start(): void {
    this.closed = false
    this.suspended = false
    this.started = true
    this.capability.start()
    if (
      this.state.selectedTaskId &&
      !this.selectionHeld &&
      !this.observation
    ) {
      this.beginObservation(this.state.selectedTaskId)
    }
  }

  /**
   * Gate leave: cancel task / pane / messaging reads. Keeps closed=false so
   * in-flight approval answers still apply through the shared registry.
   */
  suspend(): void {
    if (this.closed || this.suspended) return
    this.suspended = true
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
    this.capability.stop()
    this.panes.dispose()
  }

  /**
   * Suspended → reopen reads. Never started or disposed → start().
   * Already running and not suspended → no-op.
   */
  resume(): void {
    if (this.closed || !this.started) {
      this.start()
      return
    }
    if (!this.suspended) return
    this.suspended = false
    this.capability.start()
    if (
      this.state.selectedTaskId &&
      !this.selectionHeld &&
      !this.observation
    ) {
      this.beginObservation(this.state.selectedTaskId)
    }
  }

  dispose(): void {
    this.closed = true
    this.suspended = false
    this.started = false
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
    this.capability.stop()
    this.panes.dispose()
  }

  openTask(taskId: TaskId): void {
    if (this.closed) return
    this.selectionHeld = false
    if (
      taskId === this.state.selectedTaskId &&
      this.observation &&
      this.state.load.kind !== 'loading'
    ) {
      this.clearCommandChrome()
      return
    }
    this.beginObservation(taskId)
  }

  /** Deep-link hold: selection without observeTask. */
  holdSelection(taskId: TaskId): void {
    // Idempotent: a repeat hold must not republish (emit -> sync -> hold).
    if (this.selectionHeld && this.state.selectedTaskId === taskId) return
    // Set before publish so a nested emit → task.start() cannot auto-observe.
    this.selectionHeld = true
    applyHeldTaskSelection(this.buildHoldHost(), taskId)
  }

  setChangesPaneOpen(open: boolean): void {
    if (this.selectionHeld || this.suspended) return
    runSetChangesPaneOpen(this.buildPaneHost(), open)
    this.panes.syncArtifacts()
  }

  /** Open Events and expand a facts group (top-bar chip). */
  revealEventsFacts(
    group: EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void {
    if (this.selectionHeld || this.suspended) return
    runRevealEventsFacts(this.buildPaneHost(), group, options)
  }

  seedFollowUpDraft(draft: string): void {
    if (this.closed) return
    this.publish(withFollowUpDraft(this.state, draft))
  }

  seedComposerEdgeScrollEnd(scrollEnd: boolean): void {
    if (this.closed) return
    this.publish(withComposerEdgeScrollEnd(this.state, scrollEnd))
  }

  seedTaskCommandChrome(id: TaskId, chrome: TaskCommandChrome): void {
    this.commit(withSeededCommandChrome(this.state, id, chrome))
  }

  clearCommandChrome(): void { this.commit(clearedCommandChrome(this.state)) }

  setOverflowMenuOpen(open: boolean): void {
    this.commit(overflowMenuOpenState(this.state, open))
  }

  openTaskDialog(
    dialog: TaskDialogKind,
    opener: TaskDialogOpener | null,
  ): void {
    this.commit(openedTaskDialogState(this.state, dialog, opener))
  }

  closeTaskDialog(): void { this.commit(closedTaskDialogState(this.state)) }

  seedTaskOverflowChrome(id: TaskId, chrome: TaskOverflowChrome): void {
    this.commit(seededOverflowChromeState(this.state, id, chrome))
  }

  seedTaskChangesChrome(taskId: TaskId, chrome: TaskChangesChrome): void {
    if (this.suspended) return
    if (this.commit(seededChangesChromeState(this.state, taskId, chrome))) {
      this.panes.beginChanges()
    }
  }

  setPaneTab(tab: 'changes' | 'events' | 'artifacts'): void {
    if (this.suspended) return
    if (!this.commit(nextPaneTabState(this.state, tab))) return
    this.paneMemory.remember(this.state)
    if (tab === 'events') this.panes.beginEvents()
    else this.panes.stopEvents()
    if (!this.panes.hasChangesObservation()) this.panes.beginChanges()
    this.panes.syncArtifacts()
  }

  /** Artifacts tab: first read, Load more, or Retry/Reload (first). */
  readArtifacts(mode: ArtifactsReadMode): void {
    if (this.selectionHeld || this.suspended) return
    this.panes.beginArtifacts(mode)
  }

  loadEarlierEvents(): void {
    if (this.selectionHeld || this.suspended) return
    if (this.commit(nextEarlierEventsState(this.state))) {
      this.panes.beginOlder()
    }
  }

  selectChangedEntry(entry: TaskChangesEntryRef): void {
    if (this.suspended) return
    const has = this.panes.hasChangesObservation()
    if (this.commit(nextSelectedEntryState(this.state, entry, has))) {
      // Collapse clears selection/text then re-observes the list with no
      // entry so live updates keep applying; expand loads that entry's text.
      this.panes.beginChanges()
    }
  }

  selectChangesTurn(turnTaskId: TaskId): void {
    if (this.suspended) return
    if (this.commit(nextSelectedTurnState(this.state, turnTaskId))) {
      this.panes.beginChanges()
    }
  }

  setRepositoryExpanded(root: string, expanded: boolean): void {
    this.commit(nextExpandedReposState(this.state, root, expanded))
  }

  cancelQueuedMessage(id: string): boolean {
    return this.commit(cancelledQueuedMessageState(this.state, id))
  }

  seedTaskMessagingChrome(id: TaskId, seed: TaskMessagingSeed): void {
    this.commit(seededMessagingChromeState(this.state, id, seed))
  }

  seedTaskApprovalChrome(id: TaskId, seed: TaskApprovalSeed): void {
    this.commit(
      seededApprovalChromeState(this.state, this.registry, id, seed),
    )
  }

  respondTaskApproval(decision: ApprovalDecision): void {
    // Block new answers while suspended; in-flight outcomes still apply.
    if (this.suspended) return
    this.approvals.respondDecision(decision)
  }

  refreshTaskApproval(): void {
    if (this.suspended) return
    this.approvals.refreshRequest()
  }

  /** Publish a computed next state; false when closed or nothing changed. */
  private commit(next: TaskScreenState | null): boolean {
    if (this.closed || next === null) return false
    this.publish(next)
    return true
  }

  private publish(next: TaskScreenState): void {
    if (this.closed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }

  private buildHoldHost() {
    return taskHoldHost({
      isClosed: () => this.closed,
      getEpoch: () => this.observationEpoch,
      setEpoch: (value) => {
        this.observationEpoch = value
      },
      getObservation: () => this.observation,
      setObservation: (value) => {
        this.observation = value
      },
      getPanes: () => this.panes,
      getState: () => this.state,
      publish: (next) => this.publish(next),
    })
  }

  private buildPaneHost() {
    return taskPaneHost({
      isClosed: () => this.closed,
      getState: () => this.state,
      getPanes: () => this.panes,
      getPaneMemory: () => this.paneMemory,
      publish: (next) => this.publish(next),
    })
  }

  private beginObservation(taskId: TaskId): void {
    this.selectionHeld = false
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.observation = null
    this.panes.stopChanges()
    this.panes.stopEvents()
    this.panes.stopArtifacts()
    const remembered = this.paneMemory.get(taskId)
    this.paneRestored = remembered !== null
    this.publish({
      ...loadingTaskScreenState(
        taskId,
        remembered,
        this.state.messagingCapability,
      ),
      approvalChrome: this.registry.retainNonRefusal(),
    })
    if (this.closed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadTask.observe(taskId, (load) =>
        this.applyLoad(load, gen, taskId),
      ),
      () => !this.closed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
    if (this.closed || gen !== this.observationEpoch) return
    if (remembered?.open === true) this.setChangesPaneOpen(true)
  }

  private applyLoad(load: TaskLoad, gen: number, expected: TaskId): void {
    if (this.closed || gen !== this.observationEpoch) return
    if (expected !== this.state.selectedTaskId) return
    if (load.kind === 'ready' && load.observation.taskId !== expected) return
    const { next, openPane } = afterTaskLoad(this.state, load)
    this.publish(this.approvals.withSubmitting(next))
    if (openPane && !this.paneRestored) this.setChangesPaneOpen(true)
    const want = eventsObservationDesired(this.state)
    const has = this.panes.hasEventsObservation()
    if (want && !has) this.panes.beginEvents()
    if (!want && has) this.panes.stopEvents()
    this.panes.syncArtifacts()
  }
}
