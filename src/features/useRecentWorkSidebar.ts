import { useEffect, useRef } from 'react'
import type { SidebarData } from '../model'
import type { AppPresenter } from '../presentation'
import type { RecentWorkUiCue } from '../presentation/sidebarHistorySession'
import { recentWorkHistoryChrome } from '../presentation/sidebarHistoryView'
import type { NewTaskScreenState } from '../presentation/screenState'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
}

/**
 * Recent work history chrome and Retry focus/announce cues for the sidebar.
 * Focus is derived from the live cue for one render; clearing the cue after
 * children apply it so collapse/expand remounts do not steal focus again.
 */
export function useRecentWorkSidebar(
  presenter: AppPresenter,
  newTask: NewTaskScreenState,
  sidebar: SidebarData | null,
  ephemeral: Ephemeral,
): {
  readonly recentHistory: ReturnType<typeof recentWorkHistoryChrome> | null
  readonly recentWorkFocus: {
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null
} {
  const recentHistory = sidebar
    ? recentWorkHistoryChrome(sidebar.recentListing, {
        historySpecimen: sidebar.historySpecimen === true,
        runningEmpty: sidebar.running.length === 0,
      })
    : null
  const recentWorkCue = newTask.recentWorkUiCue
  const recentWorkFocus =
    recentWorkCue === null
      ? null
      : { focus: recentWorkCue.focus, nonce: recentWorkCue.nonce }
  const recentWorkCueNonce = recentWorkCue?.nonce
  const handledNonce = useRef<number | null>(null)
  useEffect(() => {
    if (recentWorkCue === null || recentWorkCueNonce === undefined) return
    if (handledNonce.current === recentWorkCueNonce) return
    handledNonce.current = recentWorkCueNonce
    const announce = recentWorkCue.announce
    // Defer presenter/ephemeral updates so this effect never setStates sync.
    queueMicrotask(() => {
      if (announce !== null) {
        ephemeral.show({ kind: 'announce', text: announce })
      }
      presenter.clearRecentWorkUiCue(recentWorkCueNonce)
    })
  }, [recentWorkCue, recentWorkCueNonce, ephemeral, presenter])
  return { recentHistory, recentWorkFocus }
}
