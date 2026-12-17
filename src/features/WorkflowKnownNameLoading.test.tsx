import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function busyGroup(scenario: string, name: string): Promise<HTMLElement> {
  window.location.hash = `#${scenario}`
  render(<PreviewShell />)
  return waitFor(() => {
    const group = screen.getByRole('group', { name })
    expect(group).toHaveAttribute('aria-busy', 'true')
    return group
  })
}

function topbarTitle(group: HTMLElement): string | null {
  const bar = group.querySelector('.hd-topbar')
  return bar?.querySelector('.hd-topbar__title')?.textContent ?? null
}

/** Design `workflow-editor/loading-known-title` and `workflow-run/loading-known-title` family, owner 2026-12-17. */
describe('workflow loading with a known workflow name', () => {
  beforeEach(() => {
    window.location.hash = ''
  })

  it.each([
    ['workflow-editor-loading-known-title', 'Loading Workflow editor', 'Release checklist'],
    ['workflow-editor-loading-known-title-minimum', 'Loading Workflow editor', 'Release checklist'],
    ['workflow-run-loading-known-title', 'Loading Workflow run', 'Nightly dependency audit'],
    ['workflow-run-loading-parallel-known-title', 'Loading Workflow run', 'Nightly dependency audit'],
    ['workflow-run-loading-parallel-known-title-minimum', 'Loading Workflow run', 'Nightly dependency audit'],
  ])('%s shows the name in the top bar and keeps the rest a placeholder', async (scenario, label, name) => {
    const group = await busyGroup(scenario, label)
    expect(topbarTitle(group)).toBe(name)
    expect(group.querySelector('.hw-editor-title-skel')).toBeNull()
    const bar = group.querySelector<HTMLElement>('.hd-topbar')!
    expect(bar.querySelector('.hd-skel')).not.toBeNull()
    for (const button of within(bar).queryAllByRole('button', { name: /^(Save|Run|Discard)$/ })) {
      expect(button).toBeDisabled()
    }
  })

  it.each([
    ['workflow-editor-loading', 'Loading Workflow editor'],
    ['workflow-editor-loading-minimum', 'Loading Workflow editor'],
    ['workflow-run-loading', 'Loading Workflow run'],
    ['workflow-run-loading-parallel', 'Loading Workflow run'],
    ['workflow-run-loading-parallel-minimum', 'Loading Workflow run'],
  ])('%s, opened before the name is read, keeps the title a placeholder', async (scenario, label) => {
    const group = await busyGroup(scenario, label)
    expect(topbarTitle(group)).toBeNull()
  })
})
