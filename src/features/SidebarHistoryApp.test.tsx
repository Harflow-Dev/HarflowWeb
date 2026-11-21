import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
  HISTORY_RUNNING_EMPTY,
} from '../presentation/sidebarHistoryCopy'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<HTMLElement> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  return screen.findByRole('complementary', { name: 'Sidebar' })
}

function mainNav(sidebar: HTMLElement): HTMLElement {
  return within(sidebar).getByRole('navigation', { name: 'Main' })
}

function newTaskNavItem(sidebar: HTMLElement): HTMLElement {
  return within(mainNav(sidebar)).getByRole('button', { name: /New task/ })
}

describe('Sidebar history scenarios', () => {
  it('empty shows running and recent empty copy on the new-task screen', async () => {
    const sidebar = await openScenario('sidebar-history-empty')
    const running = within(sidebar).getByRole('region', { name: 'Running' })
    expect(within(running).getByText(HISTORY_RUNNING_EMPTY)).toBeInTheDocument()
    expect(within(running).getByText('0')).toBeInTheDocument()
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(within(recent).getByText(HISTORY_NOTE_EMPTY)).toBeInTheDocument()
    expect(
      within(recent).queryByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeNull()
    expect(newTaskNavItem(sidebar)).toHaveAttribute('aria-current', 'page')
  })

  it('error keeps loaded rows, shows Retry, and leaves New task inactive', async () => {
    const sidebar = await openScenario('sidebar-history-error')
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(
      within(recent).getByText('Add retry budget to delivery queue'),
    ).toBeInTheDocument()
    expect(
      within(recent).getByText('Migrate events.jsonl reader'),
    ).toBeInTheDocument()
    expect(within(recent).getByText(HISTORY_NOTE_OLDER_ERROR)).toBeInTheDocument()
    expect(
      within(recent).getByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeEnabled()
    expect(newTaskNavItem(sidebar)).not.toHaveAttribute('aria-current')
    expect(
      within(recent).getByRole('button', {
        name: /Add retry budget to delivery queue/,
      }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('reconnecting keeps rows without Retry and leaves New task inactive', async () => {
    const sidebar = await openScenario('sidebar-history-reconnecting')
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(
      within(recent).getByText('Add retry budget to delivery queue'),
    ).toBeInTheDocument()
    expect(
      within(recent).getByText(HISTORY_NOTE_RECONNECTING),
    ).toBeInTheDocument()
    expect(
      within(recent).queryByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeNull()
    expect(newTaskNavItem(sidebar)).not.toHaveAttribute('aria-current')
  })

  it('retained keeps selection off-page and only the events-reader row', async () => {
    const sidebar = await openScenario('sidebar-history-retained')
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(
      within(recent).getByText('Migrate events.jsonl reader'),
    ).toBeInTheDocument()
    expect(
      within(recent).queryByText('Add retry budget to delivery queue'),
    ).toBeNull()
    expect(within(recent).getByText(HISTORY_NOTE_RETAINED)).toBeInTheDocument()
    expect(
      within(recent).queryByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeNull()
    expect(newTaskNavItem(sidebar)).not.toHaveAttribute('aria-current')
    // Selection stays on retry-budget even though its row is absent.
    expect(document.querySelector('.hd-topbar__title')?.textContent).toBe(
      'Add retry budget to delivery queue',
    )
  })
})
