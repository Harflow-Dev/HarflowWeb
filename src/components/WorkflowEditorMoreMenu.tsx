import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'

export type WorkflowEditorMoreMenuProps = {
  readonly open: boolean
  /** Delete… is on only for a workflow that has been saved. */
  readonly deleteAvailable: boolean
  readonly onMenu: (open: boolean) => void
  readonly onDelete: () => void
}

/**
 * More actions in the editor top bar: Generate with agent… (unavailable on
 * web; no engine builder) and Delete…, which opens its confirmation.
 * Escape or a click outside closes the menu.
 */
export function WorkflowEditorMoreMenu({ open, deleteAvailable, onMenu, onDelete }: WorkflowEditorMoreMenuProps) {
  const anchor = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !anchor.current?.contains(event.target as Node)) {
        onMenu(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open, onMenu])
  return (
    <span ref={anchor} className="hd-gap-menu-anchor">
      <button
        type="button"
        className="hd-btn hd-btn--icon hd-btn--sm"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onMenu(!open)}
      >
        <Icon name="more" />
      </button>
      {open ? (
        <div className="hd-menu" role="menu" aria-label="More actions">
          <button
            type="button"
            className="hd-menu__item"
            role="menuitem"
            aria-disabled="true"
            aria-describedby={WORKFLOW_EDITOR_HELP_ID}
          >
            <Icon name="sparkle" size="sm" />
            <span className="hd-menu__item-body">Generate with agent…</span>
          </button>
          <div className="hd-menu__sep" role="separator" />
          <button
            type="button"
            className="hd-menu__item hd-menu__item--danger"
            role="menuitem"
            aria-disabled={deleteAvailable ? undefined : 'true'}
            onClick={() => {
              if (deleteAvailable) onDelete()
            }}
          >
            <span className="hd-menu__item-body">Delete…</span>
          </button>
        </div>
      ) : null}
    </span>
  )
}
