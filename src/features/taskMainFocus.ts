import { useEffect, useRef, type RefObject } from 'react'
import {
  recentWorkRows,
  type SidebarData,
  type TaskId,
} from '../model'
import type { TaskDialogOpener, TaskScreenState } from '../presentation'
import { focusDialogOpener } from './taskOverflowActions'

export function resolveKnownTitle(
  state: TaskScreenState,
  sidebar: SidebarData | null,
): string | null {
  if (state.load.kind === 'ready') {
    return state.load.observation.title
  }
  if (!state.selectedTaskId || !sidebar) return null
  const rows = [
    ...sidebar.running,
    ...recentWorkRows(sidebar.recentListing),
  ]
  const match = rows.find((row) => row.mappedTaskId === state.selectedTaskId)
  return match?.title ?? null
}

/** Returns focus to the control that opened a task dialog once it closes. */
export function useDialogFocusReturn(
  state: TaskScreenState,
  moreRef: RefObject<HTMLButtonElement | null>,
  composerStopRef: RefObject<HTMLButtonElement | null>,
  bannerStopRef: RefObject<HTMLButtonElement | null>,
): void {
  const wasDialog = useRef(false)
  const openerWhileOpen = useRef<TaskDialogOpener | null>(null)
  useEffect(() => {
    if (state.dialog !== null) {
      openerWhileOpen.current = state.dialogOpener
    }
    if (wasDialog.current && state.dialog === null) {
      const opener = openerWhileOpen.current
      queueMicrotask(() => {
        focusDialogOpener(opener, moreRef, composerStopRef, bannerStopRef)
      })
      openerWhileOpen.current = null
    }
    wasDialog.current = state.dialog !== null
  }, [state.dialog, state.dialogOpener, moreRef, composerStopRef, bannerStopRef])
}

/** The listing places this task under Running (see `loadingPaneTab`). */
export function runningInListing(
  state: TaskScreenState,
  sidebar: SidebarData | null,
): boolean {
  return (
    sidebar?.running.some((row) => row.mappedTaskId === state.selectedTaskId) ??
    false
  )
}
