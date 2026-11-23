import { useLayoutEffect, useRef, type RefObject } from 'react'
import { applyPromptSize, observePromptWidth } from './composerPromptSizeHelpers'

/**
 * Sizes the New task prompt from one visual line up to a six-line cap, matching
 * HarflowDesign's centered-composer amendment (scrollHeight, soft wrap).
 * Sets data-prompt-grow for tests (jsdom has no app CSS).
 */
export function useComposerPromptSize(
  ref: RefObject<HTMLTextAreaElement | null>,
  prompt: string,
): void {
  const lastWidthRef = useRef(0)
  const rafRef = useRef(0)

  useLayoutEffect(() => {
    const input = ref.current
    if (!input) return
    const size = () => applyPromptSize(ref.current)
    size()
    lastWidthRef.current = input.getBoundingClientRect().width
    const observer = observePromptWidth(input, lastWidthRef, rafRef, size)
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      observer?.disconnect()
    }
  }, [ref, prompt])
}
