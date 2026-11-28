import { useEffect, useRef } from 'react'
import {
  runtimeGateAnnounceKey,
  runtimeGateAnnounceText,
  type RuntimeGateScreenView,
} from '../presentation/runtimeGateView'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
  /** Clear only a gate announce note; leave unrelated unavailable notes. */
  clearAnnounce(): void
}

/**
 * Announce each gate-to-gate transition once through the ephemeral
 * StatusRegion note. Loading itself never announces (bootstrap loading only
 * records a key). Every real gate is announced — including after ready.
 * Transition history survives Retry→loading; ready clears the announce note.
 */
export function useRuntimeGateAnnounce(
  view: RuntimeGateScreenView,
  ephemeral: Ephemeral,
): void {
  const prevKey = useRef<string | null>(null)
  const announceKey = runtimeGateAnnounceKey(view)
  const announceText = runtimeGateAnnounceText(view)
  useEffect(() => {
    if (view.kind === 'hidden') {
      if (prevKey.current !== null) {
        prevKey.current = null
        queueMicrotask(() => {
          ephemeral.clearAnnounce()
        })
      }
      return
    }
    if (announceKey === null || announceText === null) return
    if (prevKey.current === announceKey) return
    const nextKind = view.stateKind
    prevKey.current = announceKey
    // Loading is never announced (checking copy is already in the pane).
    if (nextKind === 'loading') return
    const text = announceText
    queueMicrotask(() => {
      ephemeral.show({ kind: 'announce', text })
    })
  }, [view, announceKey, announceText, ephemeral])
}
