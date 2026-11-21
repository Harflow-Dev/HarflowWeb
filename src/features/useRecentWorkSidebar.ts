import { useEffect, useState } from 'react'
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
 * Focus requests are cleared after one apply so collapse/expand does not steal.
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
  const [recentWorkFocus, setRecentWorkFocus] = useState<{
    readonly focus: RecentWorkUiCue['focus']
    readonly nonce: number
  } | null>(null)
  const recentWorkCueNonce = recentWorkCue?.nonce
  useEffect(() => {
    if (recentWorkCue === null || recentWorkCueNonce === undefined) return
    setRecentWorkFocus({
      focus: recentWorkCue.focus,
      nonce: recentWorkCue.nonce,
    })
    if (recentWorkCue.announce !== null) {
      ephemeral.show({ kind: 'announce', text: recentWorkCue.announce })
    }
    presenter.clearRecentWorkUiCue()
  }, [recentWorkCue, recentWorkCueNonce, ephemeral, presenter])
  // Children apply focus in their effects first; then drop the request so a
  // later remount (collapse/expand) does not steal focus again.
  useEffect(() => {
    if (recentWorkFocus === null) return
    setRecentWorkFocus(null)
  }, [recentWorkFocus])
  return { recentHistory, recentWorkFocus }
}
