import type { ContextLoad, SidebarData, WorkRefreshFailure } from '../../model'
import { populatedComposer } from './fixtures'
import { populatedSidebarData } from './sidebarFixtures'

export const WORK_REFRESH_FAILED_MESSAGE =
  '`harflow-ctl task-list-page` exited 1 without a JSON answer.'

export const WORK_REFRESH_TIMED_OUT_MESSAGE =
  '`harflow-ctl task-list-page` did not answer within 30 s.'

export function workRefreshFailure(
  message: string = WORK_REFRESH_FAILED_MESSAGE,
): WorkRefreshFailure {
  return { message }
}

export function sidebarWithRefreshFailure(
  sidebar: SidebarData = populatedSidebarData(),
  failure: WorkRefreshFailure = workRefreshFailure(),
): SidebarData {
  return { ...sidebar, refreshFailure: failure }
}

export function contextWithRefreshFailure(
  failure: WorkRefreshFailure = workRefreshFailure(),
  sidebar: SidebarData = populatedSidebarData(),
): ContextLoad {
  return {
    kind: 'ready',
    composer: populatedComposer(),
    sidebar: sidebarWithRefreshFailure(sidebar, failure),
  }
}

export function timedOutWorkRefreshContext(
  sidebar: SidebarData = populatedSidebarData(),
): ContextLoad {
  return contextWithRefreshFailure(
    workRefreshFailure(WORK_REFRESH_TIMED_OUT_MESSAGE),
    sidebar,
  )
}
