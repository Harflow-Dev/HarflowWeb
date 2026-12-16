import type { ApprovalDecision } from '../model'
import type { AppNavContext } from './appSessionParallel'
import { routeWorkBlocked } from './appSessionGatePolicy'

function gateBlocks(ctx: AppNavContext): boolean {
  return routeWorkBlocked({
    runtime: ctx.children.runtimeGate.getState(),
    store: ctx.children.taskStore.getState(),
  })
}

export function seedNeedsYouApprovalChrome(
  ctx: AppNavContext,
  seed: import('./needsYouSession').NeedsYouApprovalSeed,
): void {
  ctx.children.needsYou.seedApprovalChrome(seed)
  ctx.emit()
}

export function respondNeedsYouTaskApproval(
  ctx: AppNavContext,
  itemId: string,
  decision: ApprovalDecision,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.respondTaskApproval(itemId, decision)
}

export function refreshNeedsYouTaskApproval(
  ctx: AppNavContext,
  itemId: string,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.refreshTaskApproval(itemId)
}

export function answerNeedsYouCheckpoint(
  ctx: AppNavContext,
  itemId: string,
  decision: ApprovalDecision,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.answerCheckpoint(itemId, decision)
}

/** Local draft only; no engine call, so no gate check. */
export function setNeedsYouQuestionDraft(
  ctx: AppNavContext,
  itemId: string,
  text: string,
): void {
  ctx.children.needsYou.setQuestionDraft(itemId, text)
}

export function rereadNeedsYouQuestion(
  ctx: AppNavContext,
  itemId: string,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.rereadQuestion(itemId)
}

export function refreshNeedsYouCheckpoint(
  ctx: AppNavContext,
  itemId: string,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.refreshCheckpoint(itemId)
}
