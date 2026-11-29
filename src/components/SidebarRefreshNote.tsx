import { useLayoutEffect, useRef } from 'react'

export type SidebarRefreshNoteModel = {
  readonly pending: boolean
  readonly onRetry: () => void
}

type Props = {
  readonly note: SidebarRefreshNoteModel
}

const REFRESH_NOTE_LABEL = "Couldn't refresh your work"

/**
 * Sidebar note above Running when the last work refresh failed.
 * No role="status"; StatusRegion announces the copy once.
 * Pending uses aria-disabled (not HTML disabled) so focus stays for recovery.
 */
export function SidebarRefreshNote({ note }: Props) {
  const retryRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const button = retryRef.current
    return () => {
      if (button === null || document.activeElement !== button) return
      queueMicrotask(() => {
        recoverRefreshNoteFocus()
      })
    }
  }, [])

  return (
    <div className="hd-ev-note">
      <span>{REFRESH_NOTE_LABEL}</span>
      <button
        ref={retryRef}
        type="button"
        className={`hd-btn hd-btn--ghost hd-btn--sm${note.pending ? ' is-disabled' : ''}`}
        aria-disabled={note.pending || undefined}
        onClick={() => {
          if (note.pending) return
          note.onRetry()
        }}
      >
        Retry
      </button>
    </div>
  )
}

export const WORK_REFRESH_NOTE_ANNOUNCE = REFRESH_NOTE_LABEL

/**
 * After the note unmounts, pick the destination from the live DOM so a gate
 * that went ready in the same render is not targeted. Skip if focus already
 * moved elsewhere (not body).
 */
function recoverRefreshNoteFocus(): void {
  const active = document.activeElement
  if (active !== null && active !== document.body) return
  const heading = document.querySelector<HTMLElement>(
    '.hd-m04-gate h1.display',
  )
  if (heading !== null) {
    heading.focus()
    return
  }
  const nav = document.querySelector<HTMLElement>('nav[aria-label="Main"]')
  if (nav === null) return
  const items = nav.querySelectorAll<HTMLButtonElement>('button.hd-nav-item')
  for (const item of items) {
    if (item.getAttribute('aria-disabled') === 'true') continue
    if (item.disabled) continue
    item.focus()
    return
  }
}
