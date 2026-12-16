import type { TaskId, WorkflowRunId } from './ids'
import {
  isAwaitingDecision,
  type TaskApprovalRequest,
} from './taskApproval'

/**
 * Needs you is approvals and questions only.
 * A sidebar attention glyph is not an item in this observation.
 * Commands and paths are fixture copy, not this computer.
 */

export type NeedsYouTaskContext = {
  readonly kind: 'task'
  readonly title: string
  readonly waitingLabel: string
  /** Null stays unmapped. Never invent a fallback task. */
  readonly taskId: TaskId | null
}

export type NeedsYouWorkflowContext = {
  readonly kind: 'workflow'
  readonly title: string
  readonly step: string | null
  readonly waitingLabel: string
  /** Null stays unmapped. A definition id is not a run id. */
  readonly runId: WorkflowRunId | null
}

export type NeedsYouContext = NeedsYouTaskContext | NeedsYouWorkflowContext

type NeedsYouApprovalBase = {
  readonly kind: 'approval'
  readonly id: string
  readonly actionLabel: string
  readonly exactAction: string
  readonly detail: string
  readonly approveLabel: string
  readonly rejectLabel: string
}

/**
 * Task approval on Needs you: identity needed to respond plus the ledger row
 * the card is drawn from. Contract field names via `request` / `requestId` /
 * `ownerRevision`.
 */
export type NeedsYouTaskApproval = NeedsYouApprovalBase & {
  readonly context: NeedsYouTaskContext
  readonly requestId: string
  readonly ownerRevision: number
  readonly request: TaskApprovalRequest
}

/**
 * Workflow attention checkpoint on Needs you. Contract:
 * `attention_checkpoint_id` (and `runId` from context). `nodeId` + `path`
 * identify the pending_attention row so Refresh matches the card's own
 * token, not the root run token.
 */
export type NeedsYouWorkflowApproval = NeedsYouApprovalBase & {
  readonly context: NeedsYouWorkflowContext
  readonly attentionCheckpointId: string
  readonly nodeId: string
  readonly path: readonly string[]
}

/** One exact action. The label is not permission for the whole task. */
export type NeedsYouApproval = NeedsYouTaskApproval | NeedsYouWorkflowApproval

export type NeedsYouTaskQuestion = {
  readonly kind: 'question'
  readonly id: string
  readonly prompt: string
  readonly detail: string
  readonly context: NeedsYouTaskContext
}

/**
 * How a workflow question takes an answer. Offered answers belong to the
 * matching usage-limit decision only; they are display prose, not a universal
 * menu or a wire token set.
 */
export type NeedsYouQuestionAnswerForm =
  | { readonly kind: 'free_text' }
  | { readonly kind: 'offered'; readonly answers: readonly string[] }

/**
 * Where the observed question stands. `unavailable` is the withdrawn
 * last-known question: unresolved, still waiting, its source unreadable now.
 * `answered` is the winning receipt; the engine names a role, never a person.
 */
export type NeedsYouQuestionStanding =
  | { readonly kind: 'open' }
  | { readonly kind: 'unavailable' }
  | {
      readonly kind: 'answered'
      readonly answeredBy: 'caller' | 'monitor'
      /** Unix seconds. */
      readonly answeredAt: number
      /** Optional answer excerpt; null when the receipt carries none. */
      readonly answer: string | null
    }

/** Workflow question on Needs you (Design workflow-questions, 2026-11-17). */
export type NeedsYouWorkflowQuestion = {
  readonly kind: 'question'
  readonly id: string
  readonly prompt: string
  readonly context: NeedsYouWorkflowContext
  readonly answerForm: NeedsYouQuestionAnswerForm
  readonly standing: NeedsYouQuestionStanding
}

export type NeedsYouQuestion = NeedsYouTaskQuestion | NeedsYouWorkflowQuestion

export type NeedsYouItem = NeedsYouApproval | NeedsYouQuestion

export type NeedsYouObservation = {
  readonly coverage: 'complete' | 'partial'
  /** Required when coverage is partial. Null when complete. */
  readonly coverageNote: string | null
  readonly items: readonly NeedsYouItem[]
}

export type NeedsYouLoad =
  | { readonly kind: 'loading' }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly observation: NeedsYouObservation }

/** Sidebar mark derived only from this observation. Unknown is not zero. */
export type NeedsYouBadge =
  | { readonly kind: 'unknown' }
  | { readonly kind: 'clear' }
  | { readonly kind: 'count'; readonly count: number }
  | { readonly kind: 'partial'; readonly knownCount: number }

/** True when the item still needs a human decision in the observation. */
export function isNeedsYouWaitingItem(item: NeedsYouItem): boolean {
  // An answered question has a winning receipt; it no longer waits.
  if (isNeedsYouWorkflowQuestion(item)) {
    return item.standing.kind !== 'answered'
  }
  if (item.kind === 'question') return true
  if (item.context.kind === 'workflow') return true
  if (!isNeedsYouTaskApproval(item)) return true
  return isAwaitingDecision(item.request)
}

export function needsYouWaitingCount(
  items: readonly NeedsYouItem[],
): number {
  return items.filter(isNeedsYouWaitingItem).length
}

export function needsYouBadge(load: NeedsYouLoad): NeedsYouBadge {
  if (load.kind !== 'ready') return { kind: 'unknown' }
  if (load.observation.coverage === 'partial') {
    return {
      kind: 'partial',
      knownCount: needsYouWaitingCount(load.observation.items),
    }
  }
  const waiting = needsYouWaitingCount(load.observation.items)
  if (waiting === 0) return { kind: 'clear' }
  return { kind: 'count', count: waiting }
}

export function needsYouContextText(context: NeedsYouContext): string {
  if (context.kind === 'task') {
    return `Task: ${context.title} · ${context.waitingLabel}`
  }
  const step = context.step ? ` · step ${context.step}` : ''
  return `Workflow: ${context.title}${step} · ${context.waitingLabel}`
}

export function isNeedsYouTaskApproval(
  item: NeedsYouItem,
): item is NeedsYouTaskApproval {
  return item.kind === 'approval' && item.context.kind === 'task'
}

export function isNeedsYouWorkflowApproval(
  item: NeedsYouItem,
): item is NeedsYouWorkflowApproval {
  return item.kind === 'approval' && item.context.kind === 'workflow'
}

export function isNeedsYouWorkflowQuestion(
  item: NeedsYouItem,
): item is NeedsYouWorkflowQuestion {
  return item.kind === 'question' && item.context.kind === 'workflow'
}
