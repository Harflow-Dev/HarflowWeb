import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ComposerEdgeViewport } from './ComposerEdgeViewport'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function mountViewport() {
  const { container } = render(
    <ComposerEdgeViewport scrollClassName="hd-scroll">
      <div>feed</div>
    </ComposerEdgeViewport>,
  )
  const viewport = container.querySelector('.hd-composer-edge-viewport')
  const scroll = container.querySelector('.hd-scroll') as HTMLDivElement
  const fade = container.querySelector('.hd-composer-edge-fade')
  return { viewport, scroll, fade }
}

function stubScrollMetrics(
  scroll: HTMLDivElement,
  metrics: {
    readonly scrollHeight: number
    readonly clientHeight: number
    readonly scrollTop: number
  },
): void {
  Object.defineProperty(scroll, 'scrollHeight', {
    value: metrics.scrollHeight,
    configurable: true,
  })
  Object.defineProperty(scroll, 'clientHeight', {
    value: metrics.clientHeight,
    configurable: true,
  })
  Object.defineProperty(scroll, 'scrollTop', {
    value: metrics.scrollTop,
    configurable: true,
    writable: true,
  })
}

describe('ComposerEdgeViewport', () => {
  it('adds has-more while content remains below and clears it at the end', () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn()
        disconnect = vi.fn()
        unobserve = vi.fn()
      },
    )

    const { viewport, scroll, fade } = mountViewport()
    expect(fade).toHaveAttribute('aria-hidden', 'true')
    expect(viewport).not.toHaveClass('has-more')

    stubScrollMetrics(scroll, {
      scrollHeight: 400,
      clientHeight: 200,
      scrollTop: 0,
    })
    act(() => {
      scroll.dispatchEvent(new Event('scroll'))
    })
    expect(viewport).toHaveClass('has-more')

    stubScrollMetrics(scroll, {
      scrollHeight: 400,
      clientHeight: 200,
      scrollTop: 200,
    })
    act(() => {
      scroll.dispatchEvent(new Event('scroll'))
    })
    expect(viewport).not.toHaveClass('has-more')
  })

  it('clears has-more while keyboard focus is inside the feed', () => {
    const { viewport, scroll } = mountViewport()
    stubScrollMetrics(scroll, {
      scrollHeight: 400,
      clientHeight: 200,
      scrollTop: 0,
    })
    const focusable = document.createElement('button')
    focusable.textContent = 'row'
    scroll.appendChild(focusable)
    act(() => {
      scroll.dispatchEvent(new Event('scroll'))
    })
    expect(viewport).toHaveClass('has-more')
    act(() => {
      focusable.focus()
    })
    expect(viewport).not.toHaveClass('has-more')
  })

  it('works without ResizeObserver via scroll and window resize', () => {
    // No ResizeObserver stub — jsdom falls back to scroll / window resize.
    const { viewport, scroll, fade } = mountViewport()
    expect(fade).toHaveAttribute('aria-hidden', 'true')
    expect(viewport).not.toHaveClass('has-more')

    stubScrollMetrics(scroll, {
      scrollHeight: 500,
      clientHeight: 120,
      scrollTop: 0,
    })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(viewport).toHaveClass('has-more')
  })

  it('turns the fade on when content grows past the fold without a scroll', () => {
    const resizeObservers: Array<{ callback: ResizeObserverCallback }> = []
    const mutationObservers: Array<{ callback: MutationCallback }> = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        callback: ResizeObserverCallback
        observe = vi.fn()
        disconnect = vi.fn()
        unobserve = vi.fn()
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback
          resizeObservers.push({ callback })
        }
      },
    )
    vi.stubGlobal(
      'MutationObserver',
      class {
        callback: MutationCallback
        observe = vi.fn()
        disconnect = vi.fn()
        takeRecords = vi.fn(() => [])
        constructor(callback: MutationCallback) {
          this.callback = callback
          mutationObservers.push({ callback })
        }
      },
    )

    const { viewport, scroll } = mountViewport()
    stubScrollMetrics(scroll, {
      scrollHeight: 120,
      clientHeight: 120,
      scrollTop: 0,
    })
    act(() => {
      resizeObservers[0]?.callback([], {} as ResizeObserver)
    })
    expect(viewport).not.toHaveClass('has-more')

    stubScrollMetrics(scroll, {
      scrollHeight: 400,
      clientHeight: 120,
      scrollTop: 0,
    })
    act(() => {
      mutationObservers[0]?.callback([], {
        disconnect: vi.fn(),
        observe: vi.fn(),
        takeRecords: vi.fn(() => []),
      } as unknown as MutationObserver)
    })
    expect(viewport).toHaveClass('has-more')
  })
})
