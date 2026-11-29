import { useEffect, useRef } from 'react'
import {
  storeGateAnnounceKey,
  storeGateAnnounceText,
  type StoreGateScreenView,
} from '../presentation/storeGateView'

type Ephemeral = {
  show(note: {
    readonly kind: 'unavailable' | 'announce'
    readonly text: string
  }): void
  clearAnnounce(): void
}

/**
 * Announce store-gate transitions once through StatusRegion. A runtime gate
 * owns the announce note while it shows: this hook neither shows nor clears
 * then, so the runtime announcement survives a store -> runtime switch.
 */
export function useStoreGateAnnounce(
  view: StoreGateScreenView,
  runtimeGateShowing: boolean,
  ephemeral: Ephemeral,
): void {
  const prevKey = useRef<string | null>(null)
  const announceKey = storeGateAnnounceKey(view)
  const announceText = storeGateAnnounceText(view)
  useEffect(() => {
    if (runtimeGateShowing) {
      // The runtime hook announces and clears; re-announce after it leaves.
      prevKey.current = null
      return
    }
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
    prevKey.current = announceKey
    const text = announceText
    queueMicrotask(() => {
      ephemeral.show({ kind: 'announce', text })
    })
  }, [view, runtimeGateShowing, announceKey, announceText, ephemeral])
}
