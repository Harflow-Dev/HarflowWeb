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
  clear(): void
}

/**
 * Announce each gate-to-gate transition once through the ephemeral
 * StatusRegion note. Bootstrap `loading` and the first painted gate are not
 * announced (status stays in the pane). Clearing on ready restores route
 * loadingNote to the single live region.
 */
export function useRuntimeGateAnnounce(
  view: RuntimeGateScreenView,
  ephemeral: Ephemeral,
): void {
  const prevKey = useRef<string | null>(null)
  const announceKey =
    view.kind === 'gate' && view.stateKind === 'loading'
      ? null
      : runtimeGateAnnounceKey(view)
  const announceText =
    view.kind === 'gate' && view.stateKind === 'loading'
      ? null
      : runtimeGateAnnounceText(view)
  useEffect(() => {
    if (announceKey === null || announceText === null) {
      if (prevKey.current !== null) {
        prevKey.current = null
        queueMicrotask(() => {
          ephemeral.clear()
        })
      }
      return
    }
    if (prevKey.current === announceKey) return
    const hadPriorGate = prevKey.current !== null
    prevKey.current = announceKey
    // First painted gate: record key only; status is already in the pane.
    if (!hadPriorGate) return
    const text = announceText
    queueMicrotask(() => {
      ephemeral.show({ kind: 'announce', text })
    })
  }, [announceKey, announceText, ephemeral])
}
