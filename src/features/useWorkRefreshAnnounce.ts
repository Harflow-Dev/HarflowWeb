import { useEffect, useRef } from 'react'
import { WORK_REFRESH_NOTE_ANNOUNCE } from '../components/SidebarRefreshNote'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
}

/**
 * Announce the sidebar refresh note once when a failure appears (not on
 * heartbeats or unchanged republishes; again after clear + recur).
 */
export function useWorkRefreshAnnounce(
  failureMessage: string | null,
  ephemeral: Ephemeral,
): void {
  const hadFailure = useRef(false)
  useEffect(() => {
    if (failureMessage !== null) {
      if (hadFailure.current) return
      hadFailure.current = true
      queueMicrotask(() => {
        ephemeral.show({
          kind: 'announce',
          text: WORK_REFRESH_NOTE_ANNOUNCE,
        })
      })
      return
    }
    hadFailure.current = false
  }, [failureMessage, ephemeral])
}
