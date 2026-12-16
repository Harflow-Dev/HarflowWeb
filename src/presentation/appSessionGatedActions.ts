import type { ApprovalDecision, TaskChangesEntryRef, TaskId } from '../model'
import type { GatePolicyInput } from './appSessionGatePolicy'
import { routeWorkBlocked } from './appSessionGatePolicy'
import type { EventsFactsRevealId } from './taskTopbarChips'

/** Guard a void action behind routeWorkBlocked. */
export function unlessRouteWorkBlocked(
  input: GatePolicyInput,
  run: () => void,
): void {
  if (routeWorkBlocked(input)) return
  run()
}

/** Super-delegates gated by routeWorkBlocked (keeps AppSession under 400). */
export type RouteWorkGateDelegates = {
  policyInput(): GatePolicyInput
  submitSuper(): void
  setTaskChangesPaneOpenSuper(open: boolean): void
  setTaskPaneTabSuper(tab: 'changes' | 'events' | 'artifacts'): void
  selectTaskChangedEntrySuper(entry: TaskChangesEntryRef): void
  selectTaskChangesTurnSuper(taskId: TaskId): void
  respondTaskApprovalSuper(decision: ApprovalDecision): void
  refreshTaskApprovalSuper(): void
  cancelTaskQueuedMessageSuper(messageId: string): boolean
  setPendingLaunchStopConfirmSuper(open: boolean): void
  revealTaskEventsFactsSuper(
    group: EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void
  loadTaskEarlierEventsSuper(): void
  readTaskArtifactsSuper(mode: 'first' | 'more'): void
}

export function gatedSubmit(d: RouteWorkGateDelegates): void {
  unlessRouteWorkBlocked(d.policyInput(), () => d.submitSuper())
}

export function gatedSetTaskChangesPaneOpen(
  d: RouteWorkGateDelegates,
  open: boolean,
): void {
  unlessRouteWorkBlocked(d.policyInput(), () =>
    d.setTaskChangesPaneOpenSuper(open),
  )
}

export function gatedSetTaskPaneTab(
  d: RouteWorkGateDelegates,
  tab: 'changes' | 'events' | 'artifacts',
): void {
  unlessRouteWorkBlocked(d.policyInput(), () => d.setTaskPaneTabSuper(tab))
}

export function gatedSelectTaskChangedEntry(
  d: RouteWorkGateDelegates,
  entry: TaskChangesEntryRef,
): void {
  unlessRouteWorkBlocked(d.policyInput(), () =>
    d.selectTaskChangedEntrySuper(entry),
  )
}

export function gatedSelectTaskChangesTurn(
  d: RouteWorkGateDelegates,
  taskId: TaskId,
): void {
  unlessRouteWorkBlocked(d.policyInput(), () =>
    d.selectTaskChangesTurnSuper(taskId),
  )
}

export function gatedRespondTaskApproval(
  d: RouteWorkGateDelegates,
  decision: ApprovalDecision,
): void {
  unlessRouteWorkBlocked(d.policyInput(), () =>
    d.respondTaskApprovalSuper(decision),
  )
}

export function gatedRefreshTaskApproval(d: RouteWorkGateDelegates): void {
  unlessRouteWorkBlocked(d.policyInput(), () => d.refreshTaskApprovalSuper())
}

export function gatedCancelTaskQueuedMessage(
  d: RouteWorkGateDelegates,
  messageId: string,
): boolean {
  if (routeWorkBlocked(d.policyInput())) return false
  return d.cancelTaskQueuedMessageSuper(messageId)
}

export function gatedSetPendingLaunchStopConfirm(
  d: RouteWorkGateDelegates,
  open: boolean,
): void {
  if (open && routeWorkBlocked(d.policyInput())) return
  d.setPendingLaunchStopConfirmSuper(open)
}

export function gatedRevealTaskEventsFacts(
  d: RouteWorkGateDelegates,
  group: EventsFactsRevealId,
  options?: { readonly moveFocus?: boolean },
): void {
  unlessRouteWorkBlocked(d.policyInput(), () =>
    d.revealTaskEventsFactsSuper(group, options),
  )
}

export function gatedLoadTaskEarlierEvents(d: RouteWorkGateDelegates): void {
  unlessRouteWorkBlocked(d.policyInput(), () => d.loadTaskEarlierEventsSuper())
}

export function gatedReadTaskArtifacts(
  d: RouteWorkGateDelegates,
  mode: 'first' | 'more',
): void {
  unlessRouteWorkBlocked(d.policyInput(), () => d.readTaskArtifactsSuper(mode))
}
