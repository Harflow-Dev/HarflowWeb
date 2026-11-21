import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createControllablePromise,
  createMockEngine,
} from '../adapters/mock'
import type { EnginePort } from '../application'
import { createAppUseCases } from '../composition/createAppUseCases'
import { PreviewShell } from '../composition'
import {
  asObservationId,
  type RecentWorkOlderLoad,
} from '../model'
import { createAppPresenter } from '../presentation'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_LOADING_OLDER,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
  HISTORY_RUNNING_EMPTY,
} from '../presentation/sidebarHistoryCopy'
import { AppFeature } from './AppFeature'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<HTMLElement> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  return screen.findByRole('complementary', { name: 'Sidebar' })
}

async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

/** Error scenario with a held older-page answer so loading_older is observable. */
function mountErrorWithHeldOlder(): {
  readonly held: ReturnType<typeof createControllablePromise<RecentWorkOlderLoad>>
} {
  const mock = createMockEngine('sidebar-history-error')
  const held = createControllablePromise<RecentWorkOlderLoad>()
  const port: EnginePort = {
    ...mock.engine,
    observeRecentWorkOlder(_query, onUpdate) {
      let active = true
      void held.promise.then((load) => {
        if (active) onUpdate(load)
      })
      return {
        id: asObservationId('held-recent-older'),
        cancel() {
          active = false
        },
      }
    },
  }
  const presenter = createAppPresenter(createAppUseCases(port))
  render(<AppFeature presenter={presenter} />)
  return { held }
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

  it('older shows Loading older work without Retry and leaves New task inactive', async () => {
    const sidebar = await openScenario('sidebar-history-older')
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(
      within(recent).getByText('Add retry budget to delivery queue'),
    ).toBeInTheDocument()
    expect(
      within(recent).getByText(HISTORY_NOTE_LOADING_OLDER),
    ).toBeInTheDocument()
    expect(
      within(recent).queryByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeNull()
    expect(newTaskNavItem(sidebar)).not.toHaveAttribute('aria-current')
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

  it('Retry on error shows Loading older work… then restores Retry with announce', async () => {
    const user = userEvent.setup()
    const { held } = mountErrorWithHeldOlder()
    await settle()
    const sidebar = await screen.findByRole('complementary', { name: 'Sidebar' })
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    await user.click(
      within(recent).getByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    )
    expect(
      within(recent).getByText(HISTORY_NOTE_LOADING_OLDER),
    ).toBeInTheDocument()
    expect(
      within(recent).queryByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    ).toBeNull()
    expect(document.activeElement).toBe(
      recent.querySelector('.hd-m04-history-note'),
    )
    await act(async () => {
      held.resolve({
        kind: 'unavailable',
        message: 'Older work could not be loaded.',
      })
      await Promise.resolve()
    })
    const retry = await within(recent).findByRole('button', {
      name: HISTORY_RETRY_OLDER_LABEL,
    })
    expect(within(recent).getByText(HISTORY_NOTE_OLDER_ERROR)).toBeInTheDocument()
    expect(document.activeElement).toBe(retry)
    expect(
      screen.getByRole('status').textContent,
    ).toContain(HISTORY_NOTE_OLDER_ERROR)
  })

  it('does not re-steal focus after collapse and expand following a failed Retry', async () => {
    const user = userEvent.setup()
    const { held } = mountErrorWithHeldOlder()
    await settle()
    const sidebar = await screen.findByRole('complementary', { name: 'Sidebar' })
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    await user.click(
      within(recent).getByRole('button', { name: HISTORY_RETRY_OLDER_LABEL }),
    )
    await act(async () => {
      held.resolve({
        kind: 'unavailable',
        message: 'Older work could not be loaded.',
      })
      await Promise.resolve()
    })
    const retry = await within(recent).findByRole('button', {
      name: HISTORY_RETRY_OLDER_LABEL,
    })
    expect(document.activeElement).toBe(retry)
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    const expanded = await screen.findByRole('complementary', {
      name: 'Sidebar',
    })
    const retryAgain = within(expanded).getByRole('button', {
      name: HISTORY_RETRY_OLDER_LABEL,
    })
    expect(document.activeElement).not.toBe(retryAgain)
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

  it('retained keeps selection off-page and no Recent row is current', async () => {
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
    expect(
      within(recent)
        .queryAllByRole('button')
        .filter((button) => button.getAttribute('aria-current') === 'page'),
    ).toHaveLength(0)
    expect(newTaskNavItem(sidebar)).not.toHaveAttribute('aria-current')
    expect(document.querySelector('.hd-topbar__title')?.textContent).toBe(
      'Add retry budget to delivery queue',
    )
  })

  it('empty-sidebar does not show history Running empty copy', async () => {
    const sidebar = await openScenario('empty-sidebar')
    const running = within(sidebar).getByRole('region', { name: 'Running' })
    expect(within(running).queryByText(HISTORY_RUNNING_EMPTY)).toBeNull()
    expect(within(running).queryByText('0')).toBeNull()
    const recent = within(sidebar).getByRole('region', { name: 'Recent work' })
    expect(within(recent).queryByText(HISTORY_NOTE_EMPTY)).toBeNull()
  })
})
