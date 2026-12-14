import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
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
  return screen.findByRole('button', { name: 'Orchestrator, locked, run needs you' })
}

/** The rules inside the main-pane `max-width: 800px` container query. */
function minimumRules(): string {
  const start = appCss.indexOf('@container hd-main (max-width: 800px)')
  expect(start).toBeGreaterThanOrEqual(0)
  const end = appCss.indexOf('\n}\n', start)
  return appCss.slice(start, end)
}

describe('orchestrator attention preview (Design e4e91f0)', () => {
  it('opens the graph run with the cue on the orchestrator card', async () => {
    const card = await boot('workflow-run-orchestrator-attention')
    expect(within(card).getByText('Run needs you')).toBeInTheDocument()
    expect(within(card).getByText('Choosing the next node')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Workflow graph' })).toBeInTheDocument()
  })

  it('draws the same cue in the 1000×620 frame with the top bar meta on the dot', async () => {
    const card = await boot('workflow-run-orchestrator-attention-minimum')
    await waitFor(() => {
      expect(document.querySelector('.hw-preview__app--minimum')).not.toBeNull()
    })
    expect(card.className).toContain('hd-orchestrator-attention')
    const meta = await screen.findByRole('note')
    expect(meta).toHaveTextContent('Run started 02:00 · HarflowMCP')
    expect(meta).toHaveAttribute('tabindex', '0')
    const split = screen.getByRole('region', { name: 'Workflow graph' }).closest('.hd-split')
    expect(split?.className).toContain('hw-run-split')
  })

  it('keeps a 400 canvas and narrows the run pane to no less than 220', () => {
    const rules = minimumRules().replace(/\s+/g, ' ')
    expect(rules).toContain('.hw-run-split > .hd-canvas { flex: 1 0 400px; min-width: 400px; }')
    expect(rules).toContain(
      '.hw-run-split > .hd-pane { flex: 0 1 460px !important; width: auto !important; min-width: 220px; max-width: 500px; }',
    )
  })

  it('ports the cue colours', () => {
    const css = appCss.replace(/\s+/g, ' ')
    expect(css).toContain(
      '.hd-orchestrator-attention { border-color: var(--attention); background: var(--attention-subtle); }',
    )
    expect(css).toContain('.hd-orchestrator-attention__cue .hd-i { color: var(--attention); flex: none; }')
  })
})
