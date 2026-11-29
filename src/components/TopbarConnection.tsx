import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { CodeSpans } from './CodeSpans'
import { useWorkRefreshConnection } from './workRefreshConnection'

/**
 * Main-pane connection dot for a work-refresh failure (Design app-states/
 * engine-call-*). Hidden under any gate and when there is no failure.
 * Tooltip behaviour mirrors TopbarMeta / CompactMeta.
 */
export function TopbarConnection() {
  const { failureMessage, gateShowing, tipOpenInitially } =
    useWorkRefreshConnection()
  const tipId = useId()
  const tip = useConnectionTip(tipOpenInitially, failureMessage)
  if (gateShowing || failureMessage === null) return null
  return (
    <ConnectionChrome
      tipId={tipId}
      message={failureMessage}
      tip={tip}
    />
  )
}

type TipState = {
  readonly dismissed: boolean
  readonly setDismissed: (value: boolean) => void
  readonly setHovered: (value: boolean) => void
}

function useConnectionTip(
  tipOpenInitially: boolean,
  failureMessage: string | null,
): TipState {
  const [dismissed, setDismissed] = useState(!tipOpenInitially)
  const [hovered, setHovered] = useState(false)
  const tipKey = `${failureMessage ?? ''}\0${tipOpenInitially}`
  const [seenKey, setSeenKey] = useState(tipKey)
  // Reset dismiss when the failure / seed identity changes (render-time).
  if (tipKey !== seenKey) {
    setSeenKey(tipKey)
    setDismissed(!tipOpenInitially)
  }
  useEffect(() => {
    if (!hovered || dismissed) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setDismissed(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [hovered, dismissed])
  return { dismissed, setDismissed, setHovered }
}

function ConnectionChrome({
  tipId,
  message,
  tip,
}: {
  readonly tipId: string
  readonly message: string
  readonly tip: TipState
}) {
  const tipVisible = !tip.dismissed
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== 'Escape' || tip.dismissed) return
    tip.setDismissed(true)
    event.stopPropagation()
  }
  const show = () => {
    tip.setHovered(true)
    tip.setDismissed(false)
  }
  const hide = () => {
    tip.setHovered(false)
    tip.setDismissed(true)
  }
  return (
    <span
      className={`hd-ev-conn${tip.dismissed ? ' is-dismissed' : ''}`}
      tabIndex={0}
      aria-describedby={tipVisible ? tipId : undefined}
      onKeyDown={onKeyDown}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={() => tip.setDismissed(false)}
      onBlur={() => tip.setDismissed(true)}
    >
      <span
        className="hd-ev-dot"
        role="img"
        aria-label="Harflow runtime error"
      />
      <span
        id={tipId}
        className="hd-tooltip hd-ev-tip"
        role="tooltip"
        hidden={!tipVisible}
        onMouseEnter={show}
        onMouseLeave={hide}
      >
        <CodeSpans text={message} />
      </span>
    </span>
  )
}
