import { useEffect, useRef } from 'react'

/**
 * Returns focus to the control that opened a dialog once it closes. The
 * opener is the last element focused outside any dialog. An opener that no
 * longer exists (a menu item, a button the change removed) falls back to
 * the element `fallback` finds.
 */
export function useDialogOpenerFocus(open: boolean, fallback: () => HTMLElement | null): void {
  const last = useRef<HTMLElement | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(false)
  const fallbackRef = useRef(fallback)
  useEffect(() => {
    fallbackRef.current = fallback
  })
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const target = event.target
      if (target instanceof HTMLElement && !target.closest('[role="dialog"]')) last.current = target
    }
    document.addEventListener('focusin', onFocus)
    return () => document.removeEventListener('focusin', onFocus)
  }, [])
  useEffect(() => {
    if (open && !wasOpen.current) opener.current = last.current
    if (!open && wasOpen.current) {
      const target = opener.current
      opener.current = null
      queueMicrotask(() => {
        const element = target?.isConnected ? target : fallbackRef.current()
        element?.focus()
      })
    }
    wasOpen.current = open
  }, [open])
}
