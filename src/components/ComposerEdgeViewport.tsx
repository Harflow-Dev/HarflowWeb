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
  const [hasMore, setHasMore] = useState(false)
  const didScrollEnd = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setHasMore(contentRemainsBelow(el))
    if (scrollToEndOnMount && !didScrollEnd.current) {
      el.scrollTop = el.scrollHeight
      didScrollEnd.current = true
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    let resize: ResizeObserver | null = null
    let mutate: MutationObserver | null = null
    const content = el.firstElementChild
    if (typeof ResizeObserver !== 'undefined') {
      resize = new ResizeObserver(update)
      resize.observe(el)
      if (content instanceof Element) resize.observe(content)
    } else if (
      typeof MutationObserver !== 'undefined' &&
      content instanceof Element
    ) {
      mutate = new MutationObserver(update)
      mutate.observe(content, {
        childList: true,
        subtree: true,
        characterData: true,
      })
    }
    return () => {
      el.removeEventListener('scroll', update)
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
