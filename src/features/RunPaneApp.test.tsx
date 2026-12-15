import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'
import appCss from '../styles/app.css?raw'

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

function runPane(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Run' })
}

function planRows(pane: HTMLElement): string[] {
  const list = within(pane).getByRole('list', { name: 'RUN PLAN' })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => `${within(item).getByRole('img').getAttribute('aria-label')} ${item.textContent}`)
}

describe('run pane preview (Design 461e10c, parallel-run-pane)', () => {
  it('draws the pane beside the Parallel lanes in the Mac order', async () => {
    await boot('workflow-run-parallel-run-pane')
    const pane = await screen.findByRole('complementary', { name: 'Run' })
    expect(pane).toHaveStyle({ width: '288px' })
    expect(within(pane).getByText('Overview')).toBeInTheDocument()
    expect(within(pane).queryByRole('button', { name: 'Close' })).toBeNull()
    const text = pane.textContent ?? ''
    const order = ['Original request', 'GOAL', 'RUN PLAN', 'Technical plan'].map((label) => text.indexOf(label))
    expect(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1]!))).toBe(true)
    expect(planRows(pane)).toEqual([
      'Done Scan Python deps',
      'Running Scan npm deps',
      'Pending Draft upgrade PR',
    ])
    for (const details of pane.querySelectorAll('details')) {
      expect(details.open).toBe(false)
    }
    expect(within(pane).getByRole('button', { name: 'Revise goal…' })).toBeDisabled()
    expect(screen.getByRole('region', { name: 'Parallel lanes' }).closest('.hd-rq-lanes')).not.toBeNull()
  })

  it('opens the Original request and Technical plan disclosures', async () => {
    const user = userEvent.setup()
    await boot('workflow-run-parallel-run-pane')
    const pane = await screen.findByRole('complementary', { name: 'Run' })
    await user.click(within(pane).getByText('Original request'))
    expect(within(pane).getByText('Complete stored request')).toBeVisible()
    expect(
      within(pane).getByText(
        'Audit the dependencies of HarflowMCP, upgrade the vulnerable ones with all tests passing, and open one pull request.',
      ),
    ).toBeVisible()
    await user.click(within(pane).getByText('Technical plan'))
    expect(
      within(pane).getByText('Scan both lockfiles in parallel, then draft one pull request with the upgrades.'),
    ).toBeVisible()
  })

  it('hides and shows the pane with the top bar toggle', async () => {
    const user = userEvent.setup()
    await boot('workflow-run-parallel-run-pane')
    const hide = await screen.findByRole('button', { name: 'Hide right pane' })
    expect(hide).toHaveAttribute('aria-expanded', 'true')
    expect(hide).toHaveAttribute('aria-controls', runPane().id)
    expect(hide.className).toContain('is-active')
    await user.click(hide)
    expect(screen.queryByRole('complementary', { name: 'Run' })).toBeNull()
    const show = screen.getByRole('button', { name: 'Show right pane' })
    expect(show).toHaveAttribute('aria-expanded', 'false')
    expect(show.className).not.toContain('is-active')
    expect(screen.getByRole('region', { name: 'Parallel lanes' }).closest('.hd-rq-lanes')).toBeNull()
    await user.click(show)
    expect(runPane()).toBeInTheDocument()
  })

  it('starts hidden in the collapsed state', async () => {
    await boot('workflow-run-parallel-run-pane-collapsed')
    await screen.findByRole('button', { name: 'Show right pane' })
    expect(screen.queryByRole('complementary', { name: 'Run' })).toBeNull()
    expect(screen.getByRole('region', { name: 'Parallel lanes' })).toBeInTheDocument()
  })

  it('shows the run pane in Graph with no step selected and reselects the step', async () => {
    const user = userEvent.setup()
    await boot('workflow-run-graph-no-selection')
    const pane = await screen.findByRole('complementary', { name: 'Run' })
    expect(planRows(pane)).toEqual([
      'Done Scan lockfiles',
      'Done Draft upgrade plan',
      'Needs you Open pull request',
      'Pending Notify',
    ])
    expect(screen.queryByRole('complementary', { name: 'Selected step' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Hide right pane' })).toBeInTheDocument()
    const steps = screen.getByRole('list', { name: /Workflow steps/ })
    expect(within(steps).getByText('Open pull request, Needs you, not selected')).toBeInTheDocument()
    const step = screen.getByRole('button', { name: 'Open pull request, Needs you' })
    expect(step).toHaveAttribute('aria-pressed', 'false')
    expect(step.className).not.toContain('is-selected')
    await user.click(step)
    expect(screen.getByRole('complementary', { name: 'Selected step' })).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Run' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Hide right pane' })).toBeNull()
    expect(step).toHaveAttribute('aria-pressed', 'true')
    await user.click(step)
    expect(runPane()).toBeInTheDocument()
  })

  it('hides the Graph run pane and gives the canvas the width', async () => {
    const user = userEvent.setup()
    await boot('workflow-run-graph-no-selection')
    await user.click(await screen.findByRole('button', { name: 'Hide right pane' }))
    expect(screen.queryByRole('complementary', { name: 'Run' })).toBeNull()
    const split = screen.getByRole('region', { name: 'Workflow graph' }).closest('.hd-split')
    expect(split?.querySelector('.hd-pane')).toBeNull()
  })

  it('returns to the run pane after closing an on-demand inspector', async () => {
    const user = userEvent.setup()
    await boot('workflow-run-graph-no-selection')
    await screen.findByRole('complementary', { name: 'Run' })
    await user.click(screen.getByRole('button', { name: /Security reviewer, on demand node/ }))
    expect(screen.queryByRole('complementary', { name: 'Run' })).toBeNull()
    await user.click(screen.getByRole('button', { name: /Security reviewer, on demand node/ }))
    await waitFor(() => expect(runPane()).toBeInTheDocument())
  })

  it('keeps the approved Graph top bar without the toggle while the step is selected', async () => {
    await boot('workflow-run-orchestrator-attention')
    await screen.findByRole('complementary', { name: 'Selected step' })
    expect(screen.queryByRole('button', { name: 'Hide right pane' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Show right pane' })).toBeNull()
  })

  it('opens the minimum twins in the 1000×620 frame', async () => {
    for (const id of [
      'workflow-run-parallel-run-pane-minimum',
      'workflow-run-parallel-run-pane-collapsed-minimum',
      'workflow-run-graph-no-selection-minimum',
    ]) {
      await boot(id)
      await waitFor(() => {
        expect(document.querySelector('.hw-preview__app--minimum')).not.toBeNull()
      })
      cleanup()
    }
  })

  it('narrows the Graph run pane from 288 to no less than 220 at the minimum window', () => {
    const css = appCss.replace(/\s+/g, ' ')
    expect(css).toContain('.hw-run-split > .hd-pane.hw-run-pane { flex: 0 1 288px !important; }')
    expect(css).toContain('.hw-run-split > .hd-pane { flex: 0 1 460px !important; width: auto !important; min-width: 220px; max-width: 500px; }')
  })
})
