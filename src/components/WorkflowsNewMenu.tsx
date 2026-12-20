import { useRef } from 'react'
import { Icon } from './Icon'
import { useMenuDismiss } from './useMenuDismiss'
import { WORKFLOW_BLANK_UNAVAILABLE, WORKFLOW_BLANK_UNAVAILABLE_ID } from './workflowGenerateExplanation'

export type WorkflowsNewMenuProps = {
  readonly open: boolean
  readonly onMenu: (open: boolean) => void
  readonly onGenerate: () => void
}

/**
 * New workflow on the Workflows list: Blank workflow (unavailable on web; no
 * engine create operation) and Generate with agent…, which opens the
 * Generate page. Escape or a click outside closes the menu.
 */
export function WorkflowsNewMenu({ open, onMenu, onGenerate }: WorkflowsNewMenuProps) {
  const anchor = useRef<HTMLSpanElement>(null)
  useMenuDismiss(open, anchor, () => onMenu(false), { items: true })
  return (
    <span ref={anchor} className="hd-gap-menu-anchor">
      <button
        type="button"
        className="hd-btn hd-btn--secondary"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onMenu(!open)}
      >
        <Icon name="plus" size="sm" />
        New workflow
      </button>
      {open ? (
        <div className="hd-menu" role="menu" aria-label="New workflow">
          <button
            type="button"
            className="hd-menu__item"
            role="menuitem"
            aria-disabled="true"
            aria-describedby={WORKFLOW_BLANK_UNAVAILABLE_ID}
          >
            <Icon name="plus" size="sm" />
            <span className="hd-menu__item-body">Blank workflow</span>
          </button>
          <button type="button" className="hd-menu__item" role="menuitem" onClick={onGenerate}>
            <Icon name="sparkle" size="sm" />
            <span className="hd-menu__item-body">Generate with agent…</span>
          </button>
        </div>
      ) : null}
      <span id={WORKFLOW_BLANK_UNAVAILABLE_ID} className="hd-sr">
        {WORKFLOW_BLANK_UNAVAILABLE}
      </span>
    </span>
  )
}
