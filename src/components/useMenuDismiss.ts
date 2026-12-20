import { useEffect, useRef, type RefObject } from 'react'

type Options = {
  /** A menu of `menuitem` buttons: focus the first on open and rove with arrows. */
  readonly items?: boolean
}

/**
 * While open: Escape closes and returns focus to the anchor's trigger (the
 * first `[aria-haspopup]` inside it); a mouse press outside `anchor` closes
 * without moving focus. With `items`, opening focuses the first menu item and
 * arrows, Home and End rove while focus is inside the menu, and Tab closes
 * the menu without moving focus itself.
 */
export function useMenuDismiss(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  onClose: () => void,
  { items = false }: Options = {},
): void {
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open || !items) return
    menuItems(anchor.current)[0]?.focus()
  }, [open, items, anchor])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeRef.current()
        anchor.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus()
        return
      }
      // Tab leaves the menu naturally; the menu does not stay open.
      if (items && event.key === 'Tab') closeRef.current()
      else if (items) rove(event, anchor.current)
    }
    const onPointer = (event: MouseEvent) => {
      if (!anchor.current?.contains(event.target as Node)) closeRef.current()
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, items, anchor])
}

function menuItems(root: HTMLElement | null): readonly HTMLElement[] {
  return root ? [...root.querySelectorAll<HTMLElement>('[role="menuitem"]')] : []
}

function rove(event: KeyboardEvent, root: HTMLElement | null): void {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return
  const list = menuItems(root)
  const index = list.indexOf(document.activeElement as HTMLElement)
  if (index < 0) return
  event.preventDefault()
  const last = list.length - 1
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? last
        : event.key === 'ArrowDown'
          ? (index + 1) % list.length
          : (index + last) % list.length
  list[next]?.focus()
}
