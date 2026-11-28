import type { ApprovalDecision } from '../model'
import type { AppNavContext } from './appSessionParallel'
import { runtimeGateBlocksWork } from './appSessionRuntimeGate'
import type { NeedsYouApprovalSeed } from './needsYouSession'

function gateBlocks(ctx: AppNavContext): boolean {
  return runtimeGateBlocksWork(ctx.children.runtimeGate.getState())
}

export function seedNeedsYouApprovalChrome(
  ctx: AppNavContext,
  seed: NeedsYouApprovalSeed,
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

export function refreshNeedsYouCheckpoint(
  ctx: AppNavContext,
  itemId: string,
): void {
  if (gateBlocks(ctx)) return
  ctx.children.needsYou.refreshCheckpoint(itemId)
}
