import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'

type Props = {
  readonly children: ReactNode
  /** Extra class on the scroll child (e.g. hd-scroll hd-m05-scroll). */
  readonly scrollClassName: string
  readonly scrollRef?: RefObject<HTMLDivElement | null>
  /** Design composer-edge-end: land at the last message so the fade clears. */
  readonly scrollToEndOnMount?: boolean
}

function contentRemainsBelow(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight > 1
}

/**
 * Activity viewport above a fixed composer: detects whether more content
 * remains below and draws a decorative 16-point bottom fade (Design 9cfcc3f).
 * ResizeObserver / MutationObserver are optional — jsdom and older engines
 * fall back to scroll and window resize listeners.
 */
export function ComposerEdgeViewport({
  children,
  scrollClassName,
  scrollRef,
  scrollToEndOnMount = false,
}: Props) {
  const localRef = useRef<HTMLDivElement>(null)
  const ref = scrollRef ?? localRef
  const [contentBelow, setContentBelow] = useState(false)
  const [feedFocused, setFeedFocused] = useState(false)
  const didScrollEnd = useRef(false)
  // Design selected-inspector-approvals: clear the fade at end or while
  // keyboard focus is inside the feed.
  const hasMore = contentBelow && !feedFocused

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setContentBelow(contentRemainsBelow(el))
    const onFocusIn = () => setFeedFocused(true)
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget
      if (next instanceof Node && el.contains(next)) return
      setFeedFocused(false)
      update()
    }
    if (scrollToEndOnMount && !didScrollEnd.current) {
      el.scrollTop = el.scrollHeight
      didScrollEnd.current = true
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    window.addEventListener('resize', update)
    let resize: ResizeObserver | null = null
    let mutate: MutationObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resize = new ResizeObserver(update)
      resize.observe(el)
    }
    if (typeof MutationObserver !== 'undefined') {
      mutate = new MutationObserver(update)
      mutate.observe(el, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['open'],
      })
    }
    return () => {
      el.removeEventListener('scroll', update)
      el.removeEventListener('focusin', onFocusIn)
      el.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('resize', update)
      resize?.disconnect()
      mutate?.disconnect()
    }
  }, [ref, scrollToEndOnMount])

  return (
    <div
      className={`hd-composer-edge-viewport${hasMore ? ' has-more' : ''}`}
    >
      <div ref={ref} className={scrollClassName}>
        {children}
      </div>
      <div className="hd-composer-edge-fade" aria-hidden="true" />
    </div>
  )
}
