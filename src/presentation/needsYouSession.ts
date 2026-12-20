import type {
  AnswerWorkflowAttentionCheckpointUseCase,
  LoadNeedsYouUseCase,
  RefreshTaskApprovalUseCase,
  RefreshWorkflowAttentionCheckpointUseCase,
  RespondTaskApprovalUseCase,
} from '../application'
import type {
  ApprovalDecision,
  NeedsYouItem,
  NeedsYouLoad,
} from '../model'
import {
  isNeedsYouTaskApproval,
  isNeedsYouWorkflowApproval,
} from '../model'
import {
  EMPTY_NEEDS_YOU_CHROME,
  leaveNeedsYouChrome,
} from './needsYouChrome'
import { applyNeedsYouLoad } from './needsYouCommandApply'
import {
  pruneQuestionRereads,
  withQuestionDraft,
  withQuestionReread,
} from './needsYouQuestionChrome'
import { NeedsYouCommands } from './needsYouCommands'
import {
  applyNeedsYouApprovalSeed,
  type NeedsYouApprovalSeed,
} from './needsYouSeed'
import { initialNeedsYouState, type NeedsYouScreenState } from './needsYouState'
import { CheckpointAnswerRegistry } from './needsYouCheckpointRegistry'
import type { TaskApprovalRegistry } from './taskApprovalRegistry'
import { SuspendableObservation } from './suspendableObservation'

export type NeedsYouListener = (state: NeedsYouScreenState) => void
export type { NeedsYouApprovalSeed } from './needsYouSeed'

/**
 * Needs you observation plus approval / checkpoint commands. Leaving the
 * route clears settle-in-place chrome via `leave()` while keeping shared
 * non_actionable / answered task entries.
 */
export class NeedsYouSession {
  private state = initialNeedsYouState()
  private readonly watch = new SuspendableObservation()
  private readonly listeners = new Set<NeedsYouListener>()
  private readonly loadNeedsYou: LoadNeedsYouUseCase
  private readonly registry: TaskApprovalRegistry
  private readonly checkpoints = new CheckpointAnswerRegistry()
  private readonly commands: NeedsYouCommands

  constructor(
    loadNeedsYou: LoadNeedsYouUseCase,
    registry: TaskApprovalRegistry,
    respondApproval: RespondTaskApprovalUseCase,
    refreshApproval: RefreshTaskApprovalUseCase,
    answerCheckpoint: AnswerWorkflowAttentionCheckpointUseCase,
    refreshCheckpoint: RefreshWorkflowAttentionCheckpointUseCase,
  ) {
    this.loadNeedsYou = loadNeedsYou
    this.registry = registry
    this.commands = new NeedsYouCommands(
      {
        isDisposed: () => this.watch.isDisposed,
        getState: () => this.state,
        publish: (next) => this.publish(next),
      },
      registry,
      this.checkpoints,
      respondApproval,
      refreshApproval,
      answerCheckpoint,
      refreshCheckpoint,
    )
  }

  subscribe(listener: NeedsYouListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Whether this card has an answer in flight, from the live registries. */
  private isSubmitting = (item: NeedsYouItem): boolean => {
    if (isNeedsYouTaskApproval(item)) {
      const taskId = item.context.taskId
      return taskId !== null && this.registry.isInFlight(taskId, item.requestId)
    }
    if (isNeedsYouWorkflowApproval(item)) {
      const runId = item.context.runId
      return (
        runId !== null &&
        this.checkpoints.isInFlight(runId, item.attentionCheckpointId)
      )
    }
    return false
  }

  getState(): NeedsYouScreenState {
    const submittingItemIds = this.state.displayItems
      .filter(this.isSubmitting)
      .map((item) => item.id)
    return {
      ...this.state,
      chrome: {
        ...this.state.chrome,
        submittingItemIds,
        taskApprovals: {
          ...this.registry.asChrome(),
          focusResultSeq: this.state.chrome.taskApprovals.focusResultSeq,
          submitting: submittingItemIds.length > 0,
        },
      },
    }
  }

  start(): void {
    this.watch.reopen()
    this.beginObservation(true)
  }

  /** Gate leave: cancel listing reads; keep in-flight approval answers. */
  suspend(): void {
    if (!this.watch.suspend()) return
    this.publish({
      ...this.state,
      load: { kind: 'loading' },
      displayItems: [],
    })
  }

  /**
   * Suspended → reopen reads. Never started or disposed → start().
   * Already running and not suspended → no-op.
   */
  resume(): void {
    if (this.watch.isDisposed) {
      this.start()
      return
    }
    if (!this.watch.isSuspended) {
      if (this.watch.generation === 0) this.start()
      return
    }
    this.watch.resume()
    this.beginObservation(false)
  }

  /**
   * Clear settle-in-place display, focus, typed refusals, and
   * checkpoint_stale. Keep non_actionable / answered task entries and
   * checkpoint non_actionable / answered / refused entries.
   */
  leave(): void {
    if (this.watch.isDisposed) return
    const retained = this.registry.retainNonRefusal()
    const chrome = leaveNeedsYouChrome({
      ...this.state.chrome,
      taskApprovals: retained,
    })
    this.publish({
      ...this.state,
      chrome,
      displayItems:
        this.state.load.kind === 'ready'
          ? this.state.load.observation.items
          : [],
    })
  }

  dispose(): void {
    this.watch.dispose()
  }

  seedApprovalChrome(seed: NeedsYouApprovalSeed): void {
    if (this.watch.isDisposed) return
    this.publish(applyNeedsYouApprovalSeed(this.state, seed, this.registry))
  }

  /** Local unsent draft for a workflow question. Never sent in this slice. */
  setQuestionDraft(itemId: string, text: string): void {
    if (this.watch.isDisposed) return
    this.publish({
      ...this.state,
      chrome: withQuestionDraft(this.state.chrome, itemId, text),
    })
  }

  /**
   * Try again on an unavailable question: reports the current live
   * observation without issuing a new read, never a send. The result stays
   * only while the item is still unavailable.
   */
  rereadQuestion(itemId: string): void {
    if (this.watch.isDisposed) return
    this.publish({
      ...this.state,
      chrome: withQuestionReread(this.state.chrome, itemId),
    })
  }

  respondTaskApproval(itemId: string, decision: ApprovalDecision): void {
    this.commands.respondTaskApproval(itemId, decision)
  }

  refreshTaskApproval(itemId: string): void {
    this.commands.refreshTaskApproval(itemId)
  }

  answerCheckpoint(itemId: string, decision: ApprovalDecision): void {
    this.commands.answerCheckpoint(itemId, decision)
  }

  refreshCheckpoint(itemId: string): void {
    this.commands.refreshCheckpoint(itemId)
  }

  private beginObservation(resetChrome: boolean): void {
    const gen = this.watch.begin()
    this.publish(
      resetChrome
        ? {
            ...initialNeedsYouState(),
            chrome: {
              ...EMPTY_NEEDS_YOU_CHROME,
              taskApprovals: this.registry.asChrome(),
            },
            load: { kind: 'loading' },
          }
        : {
            ...this.state,
            load: { kind: 'loading' },
            displayItems: [],
          },
    )
    if (!this.watch.accepts(gen)) return
    this.watch.attach(
      this.loadNeedsYou.observe((load) => this.applyLoad(load, gen)),
      gen,
    )
  }

  private applyLoad(load: NeedsYouLoad, gen: number): void {
    if (!this.watch.accepts(gen)) return
    const next = applyNeedsYouLoad(this.state, load, this.isSubmitting)
    this.publish({
      ...next,
      chrome: pruneQuestionRereads(next.chrome, next.displayItems),
    })
  }

  private publish(next: NeedsYouScreenState): void {
    if (this.watch.isDisposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
