import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'

/**
 * Loading states with a known title — Design `9709483`, approved by the owner
 * on 2026-12-17 (HarflowDesign decision "Loading states with a known title").
 * A task shows its title once the work listing is read; a parallel group opens
 * by its name, so its title always shows. Everything else stays a placeholder.
 */

const TASK_TITLE = 'Fix flaky slot release test'
const GROUP_TITLE = 'Review preload bridge'

afterEach(() => {
  cleanup()
})

beforeEach(() => {
  window.location.hash = ''
})

async function boot(scenario: string, name: string): Promise<HTMLElement> {
  window.location.hash = `#${scenario}`
  render(<PreviewShell />)
  return waitFor(() => {
    const busy = screen.getByRole('group', { name })
    expect(busy).toHaveAttribute('aria-busy', 'true')
    return busy
  })
}

function topbarTitle(): Element | null {
  return document.querySelector('.hd-m05-bar .hd-topbar__title')
}

describe('task loading with the title known', () => {
  it('task-loading-known-title shows the title and the loaded sidebar with the task selected', async () => {
    await boot('task-loading-known-title', 'Loading Task')
    expect(topbarTitle()).toHaveTextContent(TASK_TITLE)
    expect(screen.queryByRole('group', { name: 'Loading tasks' })).toBeNull()
    const selected = document.querySelector('[aria-current="page"]')
    expect(selected).toHaveTextContent(TASK_TITLE)
    // Status, meta and the transcript are still placeholders.
    expect(document.querySelector('.hd-m05-bar .hd-badge')).toBeNull()
    expect(screen.getByRole('button', { name: 'More actions' })).toBeDisabled()
  })

  it('task-loading-pane-known-title adds the pane with real tab names', async () => {
    await boot('loading-pane-known-title', 'Loading Task')
    expect(topbarTitle()).toHaveTextContent(TASK_TITLE)
    const aside = document.getElementById('task-details-pane') as HTMLElement
    expect(aside).not.toBeNull()
    expect(within(aside).getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Changes',
      'Artifacts',
      'Events',
    ])
    expect(
      within(aside).getByRole('group', { name: 'Loading task details' }),
    ).toHaveAttribute('aria-busy', 'true')
  })
})

describe('task loading before the title is known', () => {
  it('task-loading shimmers the title while the listing is unread', async () => {
    await boot('task-loading', 'Loading Task')
    expect(topbarTitle()?.textContent).toBe('')
    expect(topbarTitle()?.querySelector('.hd-skel')).not.toBeNull()
    expect(screen.getByRole('group', { name: 'Loading tasks' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.queryByText(TASK_TITLE)).toBeNull()
  })

  it('loading-pane keeps the pane and shimmers the title', async () => {
    await boot('loading-pane', 'Loading Task')
    expect(topbarTitle()?.textContent).toBe('')
    expect(document.getElementById('task-details-pane')).not.toBeNull()
  })
})

describe('parallel group loading with the title known', () => {
  it.each([
    ['parallel-group-loading-known-title', 3],
    ['parallel-group-loading-two-known-title', 2],
    ['parallel-group-loading-known-title-minimum', 3],
  ] as const)('%s shows the group name over %i placeholder lanes', async (scenario, lanes) => {
    const busy = await boot(scenario, 'Loading Parallel group')
    const title = busy.querySelector('.hd-topbar .hd-topbar__title')
    expect(title).toHaveTextContent(GROUP_TITLE)
    expect(busy.querySelector('.hd-topbar .hd-badge')).toBeNull()
    expect(busy.querySelectorAll('.hd-lane')).toHaveLength(lanes)
    expect(within(busy).getByRole('button', { name: 'Cancel all' })).toBeDisabled()
  })
})
