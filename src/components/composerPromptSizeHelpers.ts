import {
  classifyPromptGrow,
  promptCapHeight,
} from '../presentation/promptGrow'

/** Apply height / overflow / data-prompt-grow for the composer textarea. */
export function applyPromptSize(el: HTMLTextAreaElement | null): void {
  if (!el) return
  const { lineHeight, verticalExtra } = readLineMetrics(el)
  const cap = promptCapHeight(lineHeight, verticalExtra)
  el.style.height = 'auto'
  const wanted = el.scrollHeight
  el.style.height = `${Math.min(wanted, cap)}px`
  el.style.overflowY = wanted > cap ? 'auto' : 'hidden'
  el.dataset.promptGrow = classifyPromptGrow(wanted, lineHeight, verticalExtra)
}

function readLineMetrics(el: HTMLTextAreaElement): {
  readonly lineHeight: number
  readonly verticalExtra: number
} {
  const style =
    typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
      ? window.getComputedStyle(el)
      : null
  if (!style) return { lineHeight: 22, verticalExtra: 4 }
  return {
    lineHeight: parseFloat(style.lineHeight) || 22,
    verticalExtra:
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0) +
      (parseFloat(style.borderTopWidth) || 0) +
      (parseFloat(style.borderBottomWidth) || 0),
  }
}

/** ResizeObserver that re-sizes when the textarea width changes. */
export function observePromptWidth(
  input: HTMLTextAreaElement,
  lastWidthRef: { current: number },
  rafRef: { current: number },
  size: () => void,
): ResizeObserver | null {
  if (typeof ResizeObserver !== 'function') return null
  return new ResizeObserver(() => {
    const width = input.getBoundingClientRect().width
    if (width === lastWidthRef.current) return
    lastWidthRef.current = width
    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0
        size()
      })
    }
  })
}
