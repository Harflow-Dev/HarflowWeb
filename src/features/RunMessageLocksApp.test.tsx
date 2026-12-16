import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

beforeEach(() => {
  window.location.hash = ''
})

async function boot(scenario: string) {
  window.location.hash = `#${scenario}`
  render(<PreviewShell />)
  await screen.findByText('Nightly dependency audit', { selector: '.hd-topbar__title' })
}

function lane(title: string): HTMLElement {
  return within(screen.getByRole('region', { name: 'Parallel lanes' })).getByRole('region', { name: title })
}

function laneInput(title: string, name: string): HTMLTextAreaElement {
  return within(lane(title)).getByRole('textbox', { name: `Message ${name}` }) as HTMLTextAreaElement
}

const COMPLETE = 'Messages are off — this run is complete'
const CANCELLING = 'Messages are off — this run is cancelling'
const CANCELLED = 'Messages are off — this run was cancelled'

describe('run message locks preview (Design 461e10c, run-message-locks)', () => {
  it('locks every lane of a completed run and shows Done', async () => {
    await boot('workflow-run-lanes-completed')
    await screen.findByRole('region', { name: 'Parallel lanes' })
    expect(screen.getByText('Done', { selector: '.hd-badge--done' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cancel run' })).toBeNull()
    for (const [title, name] of [
      ['Scan Python deps', 'Codex'],
      ['Scan npm deps', 'Claude Code'],
      ['Draft upgrade PR', 'Claude Code'],
    ] as const) {
      const input = laneInput(title, name)
      expect(input).toHaveAttribute('placeholder', COMPLETE)
      expect(input).toBeDisabled()
      expect(input).not.toHaveAttribute('aria-describedby')
    }
    expect(within(lane('Scan npm deps')).getByText('Done 02:51')).toBeInTheDocument()
    expect(
      within(lane('Draft upgrade PR')).getByText(
        'Opened one pull request with the three upgrades and the lockfile changes.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Orchestrator is choosing the next node…')).toBeNull()
  })

  it('locks the lanes while the run cancels and keeps the queued message', async () => {
    await boot('workflow-run-lanes-cancelling')
    await screen.findByRole('region', { name: 'Parallel lanes' })
    expect(screen.getByText('Cancelling', { selector: '.hd-badge' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel run' })).toBeNull()
    expect(laneInput('Scan npm deps', 'Claude Code')).toHaveAttribute('placeholder', CANCELLING)
    expect(
      within(lane('Scan npm deps')).getByText('Also list which advisories have a fixed version.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Orchestrator is choosing the next node…')).toBeNull()
  })

  it('locks the on-demand node composer of a cancelled run', async () => {
    await boot('workflow-run-cancelled-node-locked')
    const form = await screen.findByRole('form', { name: 'Message this node' })
    const input = within(form).getByRole('textbox', { name: 'Message this node' })
    expect(input).toHaveAttribute('placeholder', CANCELLED)
    expect(input).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Cancel run' })).toBeNull()
  })

  it('says the run was cancelled in the orchestrator pane and locks its composer', async () => {
    await boot('workflow-run-cancelled-orchestrator-locked')
    expect(await screen.findByText('The run was cancelled.')).toBeInTheDocument()
    const form = screen.getByRole('form', { name: 'Message the orchestrator' })
    expect(within(form).getByRole('textbox')).toHaveAttribute('placeholder', CANCELLED)
    expect(within(form).getByRole('button', { name: 'Send to the orchestrator' })).toBeDisabled()
  })

  it('draws the unsupported form when the runtime cannot message', async () => {
    await boot('workflow-run-lanes-unsupported')
    await screen.findByRole('region', { name: 'Parallel lanes' })
    const input = laneInput('Scan npm deps', 'Claude Code')
    expect(input).toHaveAttribute('placeholder', '')
    expect(input).toBeDisabled()
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(within(lane('Scan npm deps')).getByRole('button', { name: 'Send to Claude Code' })).toBeDisabled()
    expect(screen.getByText('Orchestrator is choosing the next node…')).toBeInTheDocument()
  })

  it('locks the minimum-window lanes too', async () => {
    await boot('workflow-run-lanes-completed-minimum')
    await screen.findByRole('region', { name: 'Parallel lanes' })
    expect(laneInput('Scan npm deps', 'Claude Code')).toHaveAttribute('placeholder', COMPLETE)
  })
})
