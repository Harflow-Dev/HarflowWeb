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
 * StatusRegion note. Bootstrap loading records a key so the next state can
 * announce; the first painted gate after that loading is still silent
 * (checking copy is already in the pane). Loading itself never announces.
 * Transition history survives Retry→loading; reset only on ready or a new
 * presenter lifetime.
 */
export function useRuntimeGateAnnounce(
  view: RuntimeGateScreenView,
  ephemeral: Ephemeral,
): void {
  const prevKey = useRef<string | null>(null)
  const silencedFirstGate = useRef(false)
  const announceKey = runtimeGateAnnounceKey(view)
  const announceText = runtimeGateAnnounceText(view)
  useEffect(() => {
    if (view.kind === 'hidden') {
      if (prevKey.current !== null) {
        prevKey.current = null
        silencedFirstGate.current = false
        queueMicrotask(() => {
          ephemeral.clearAnnounce()
        })
      }
      return
    }
    if (announceKey === null || announceText === null) return
    if (prevKey.current === announceKey) return
    const prior = prevKey.current
    const nextKind = view.stateKind
    prevKey.current = announceKey
    // Bootstrap: first key (usually loading) — record only.
    if (prior === null) return
    // Loading is never announced (checking copy is already in the pane).
    if (nextKind === 'loading') return
    // First real gate after initial loading: silent.
    if (
      !silencedFirstGate.current &&
      prior.startsWith('loading\0')
    ) {
      silencedFirstGate.current = true
      return
    }
    silencedFirstGate.current = true
    const text = announceText
    queueMicrotask(() => {
      ephemeral.show({ kind: 'announce', text })
    })
  }, [view, announceKey, announceText, ephemeral])
}
