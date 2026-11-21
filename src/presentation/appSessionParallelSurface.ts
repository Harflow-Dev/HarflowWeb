import type { ParallelGroupId, PendingLaunchId } from '../model'
import * as parallelNav from './appSessionParallel'
import type { PendingLaunchStopOutcome } from './pendingLaunchesState'

/** Parallel group and pending-launch surface API. */
export function appSessionParallelSurface(nav: parallelNav.AppNavContext) {
  return {
    openParallelGroup(id: ParallelGroupId): void {
      parallelNav.openParallelGroup(nav, id)
    },
    openPendingLaunches(): void {
      parallelNav.openPendingLaunches(nav)
    },
    openPendingLaunch(id: PendingLaunchId): void {
      parallelNav.openPendingLaunch(nav, id)
    },
    setPendingLaunchStopConfirm(open: boolean): void {
      parallelNav.setPendingLaunchStopConfirm(nav, open)
    },
    seedPendingLaunchStopOutcome(outcome: PendingLaunchStopOutcome): void {
      parallelNav.seedPendingLaunchStopOutcome(nav, outcome)
    },
    setParallelGroupShowPrompt(show: boolean): void {
      parallelNav.setParallelGroupShowPrompt(nav, show)
    },
    setParallelGroupOpenMenuLaneId(laneId: string | null): void {
      parallelNav.setParallelGroupOpenMenuLaneId(nav, laneId)
    },
    setParallelGroupCancelAllConfirm(open: boolean): void {
      parallelNav.setParallelGroupCancelAllConfirm(nav, open)
    },
    applyParallelGroupChrome(chrome: parallelNav.ParallelGroupChrome): void {
      parallelNav.applyParallelGroupChrome(nav, chrome)
    },
  }
}
