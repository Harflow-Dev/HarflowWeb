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
}

/**
 * Announce each gate transition once through the ephemeral StatusRegion note.
 * Never feeds the persistent loading label.
 */
export function useRuntimeGateAnnounce(
  view: RuntimeGateScreenView,
  ephemeral: Ephemeral,
): void {
  const prevKey = useRef<string | null>(null)
  const announceKey = runtimeGateAnnounceKey(view)
  const announceText = runtimeGateAnnounceText(view)
  useEffect(() => {
    if (announceKey === null || announceText === null) {
      prevKey.current = null
      return
    }
    if (prevKey.current === announceKey) return
    prevKey.current = announceKey
    const text = announceText
    queueMicrotask(() => {
      ephemeral.show({ kind: 'announce', text })
    })
  }, [announceKey, announceText, ephemeral])
}
