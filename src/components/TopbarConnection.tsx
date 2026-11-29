import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { CodeSpans } from './CodeSpans'
import { useWorkRefreshConnection } from './workRefreshConnection'

/**
 * Main-pane connection dot for a work-refresh failure (Design app-states/
 * engine-call-*). Hidden under any gate and when there is no failure.
 * Tip visibility: (seedOpen || focused || hovered) && !escapeDismissed.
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
  readonly visible: boolean
  readonly setFocused: (value: boolean) => void
  readonly setHovered: (value: boolean) => void
  readonly dismissEscape: () => void
}

function useConnectionTip(
  tipOpenInitially: boolean,
  failureMessage: string | null,
): TipState {
  const [focused, setFocusedState] = useState(false)
  const [hovered, setHoveredState] = useState(false)
  const [escapeDismissed, setEscapeDismissed] = useState(false)
  const [seedOpen, setSeedOpen] = useState(tipOpenInitially)
  const focusedRef = useRef(false)
  const hoveredRef = useRef(false)
  const tipKey = `${failureMessage ?? ''}\0${tipOpenInitially}`
  const [seenKey, setSeenKey] = useState(tipKey)
  if (tipKey !== seenKey) {
    setSeenKey(tipKey)
    setFocusedState(false)
    setHoveredState(false)
    setEscapeDismissed(false)
    setSeedOpen(tipOpenInitially)
  }

  useSyncedRefs(focusedRef, hoveredRef, focused, hovered)

  const setFocused = (value: boolean) => {
    focusedRef.current = value
    setFocusedState(value)
    if (!value && !hoveredRef.current) setEscapeDismissed(false)
  }
  const setHovered = (value: boolean) => {
    hoveredRef.current = value
    setHoveredState(value)
    if (!value && !focusedRef.current) setEscapeDismissed(false)
  }
  const dismissEscape = () => {
    setSeedOpen(false)
    setEscapeDismissed(true)
  }

  const visible =
    (seedOpen || focused || hovered) && !escapeDismissed

  useEffect(() => {
    if (!visible || focused) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setSeedOpen(false)
      setEscapeDismissed(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [visible, focused])

  return { visible, setFocused, setHovered, dismissEscape }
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
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== 'Escape' || !tip.visible) return
    tip.dismissEscape()
    event.stopPropagation()
  }
  return (
    <span
      className={`hd-ev-conn${tip.visible ? '' : ' is-dismissed'}`}
      tabIndex={0}
      role="img"
      aria-label="Harflow runtime error"
      aria-describedby={tip.visible ? tipId : undefined}
      onKeyDown={onKeyDown}
      onMouseEnter={() => tip.setHovered(true)}
      onMouseLeave={() => tip.setHovered(false)}
      onFocus={() => tip.setFocused(true)}
      onBlur={() => tip.setFocused(false)}
    >
      <span className="hd-ev-dot" aria-hidden="true" />
      <span
        id={tipId}
        className="hd-tooltip hd-ev-tip"
        role="tooltip"
        hidden={!tip.visible}
      >
        <CodeSpans text={message} />
      </span>
    </span>
  )
}

/** Keep the handler refs in step with a render-time reset. */
function useSyncedRefs(
  focusedRef: { current: boolean },
  hoveredRef: { current: boolean },
  focused: boolean,
  hovered: boolean,
): void {
  useEffect(() => {
    focusedRef.current = focused
    hoveredRef.current = hovered
  }, [focusedRef, hoveredRef, focused, hovered])
}
