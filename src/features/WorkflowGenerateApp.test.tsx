import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { PreviewShell } from '../composition'

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

async function openScenario(id: string): Promise<void> {
  window.location.hash = `#${id}`
  render(<PreviewShell />)
  await screen.findByRole('complementary', { name: 'Sidebar' })
}

describe('Workflow editing: New workflow menu', () => {
  it('keeps Blank workflow off and opens Generate from the menu', async () => {
    const user = userEvent.setup()
    await openScenario('workflows-new-menu')
    const menu = await screen.findByRole('menu', { name: 'New workflow' })
    expect(within(menu).getByRole('menuitem', { name: 'Blank workflow' })).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(menu).getByRole('menuitem', { name: 'Generate with agent…' }))
    expect(await screen.findByRole('heading', { name: 'Generate a workflow' })).toBeInTheDocument()
    expect(screen.queryByRole('menu', { name: 'New workflow' })).toBeNull()
    const form = screen.getByRole('form', { name: 'Generate workflow' })
    expect(within(form).getByRole('button', { name: /^Builder: Default/ })).toBeInTheDocument()
    const back = screen.getAllByRole('button', { name: 'Workflows' }).find((button) => button.closest('.hd-topbar'))
    await user.click(back!)
    expect(await screen.findByRole('heading', { name: 'Workflows' })).toBeInTheDocument()
  })

  it('closes the menu with Escape', async () => {
    const user = userEvent.setup()
    await openScenario('workflows-new-menu')
    await screen.findByRole('menu', { name: 'New workflow' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu', { name: 'New workflow' })).toBeNull())
    expect(screen.getByRole('button', { name: 'New workflow' })).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('Workflow editing: Generate a workflow', () => {
  it('edits the name and description while Generate stays off', async () => {
    const user = userEvent.setup()
    await openScenario('workflows-generate')
    const form = await screen.findByRole('form', { name: 'Generate workflow' })
    const name = within(form).getByRole('textbox', { name: 'Workflow name' })
    expect(name).toHaveValue('dependency-audit')
    await user.clear(name)
    await user.type(name, 'nightly-audit')
    expect(name).toHaveValue('nightly-audit')
    expect(within(form).getByRole('textbox', { name: 'Describe the workflow' })).not.toHaveValue('')
    expect(within(form).getByRole('button', { name: 'Generate' })).toBeDisabled()
    expect(within(form).getByRole('button', { name: /^Builder: Claude Code · Opus 5\.5/ })).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: /No repository/ })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByRole('region', { name: 'Permissions preview' })).toBeNull()
  })

  it('shows a refused Generate as an alert', async () => {
    await openScenario('workflows-generate-refused')
    expect(await screen.findByRole('alert')).toHaveTextContent('The workflow agent is already starting or running.')
  })

  it('warns about an interrupted request', async () => {
    await openScenario('workflows-generate-uncertain')
    await screen.findByRole('form', { name: 'Generate workflow' })
    expect(screen.getByText(/interrupted before its run ID was received/)).toBeInTheDocument()
  })

  it('opens Builder options with the builder and its fallback', async () => {
    const user = userEvent.setup()
    await openScenario('workflows-generate-builder-options')
    const dialog = await screen.findByRole('dialog', { name: 'Builder options' })
    const group = within(dialog).getByRole('group', { name: 'Builder agent options' })
    expect(within(group).getAllByRole('button', { name: 'Harness' })[0]).toHaveTextContent('Claude Code')
    for (const name of ['Move fallback 1 up', 'Move fallback 1 down']) {
      const move = within(group).getByRole('button', { name })
      expect(move).toHaveAttribute('aria-disabled', 'true')
      expect(move).toHaveAccessibleDescription(/^Unavailable\./)
    }
    expect(within(group).getByRole('button', { name: 'Remove fallback 1' })).toHaveAttribute('aria-disabled', 'true')
    const switches = within(group).getAllByRole('switch', { name: 'Caller approvals: ask before each eligible action' })
    expect(switches).toHaveLength(2)
    await user.click(switches[0]!)
    expect(switches[0]).toHaveAttribute('aria-checked', 'true')
    const turns = within(group).getAllByRole('textbox', { name: 'Turn limit' })[0]!
    await user.type(turns, '30')
    expect(turns).toHaveValue('30')
    const disclosure = within(group).getByRole('button', { name: 'Fallback harnesses (1)' })
    await user.click(disclosure)
    expect(disclosure).toHaveAttribute('aria-expanded', 'false')
    expect(within(group).queryByText('Fallback 1')).toBeNull()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Builder options' })).toBeNull())
  })
})

describe('Workflow editing: generating a workflow', () => {
  it('waits for the draft while the builder starts', async () => {
    await openScenario('workflow-editor-generate-starting')
    const canvas = await screen.findByRole('region', { name: 'Workflow draft' })
    expect(canvas).toHaveTextContent('The draft appears here when the builder saves it.')
    const topbar = screen.getByText('dependency-audit').closest('.hd-topbar') as HTMLElement
    expect(within(topbar).getByText('Generating')).toBeInTheDocument()
    expect(within(topbar).getAllByText('New workflow').length).toBeGreaterThan(0)
    expect(screen.getByPlaceholderText('Message the workflow builder')).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Add on-demand node' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('shows Pause and Cancel run off while working', async () => {
    await openScenario('workflow-editor-generate-working')
    expect(await screen.findByRole('button', { name: 'Pause' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel run' })).toBeDisabled()
  })

  it('draws the saved draft with Open generated draft off', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-generate-ready')
    expect(await screen.findByText('Draft saved')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open generated draft' })).toBeDisabled()
    expect(screen.getByText('Draft saved · 6 nodes')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Message the workflow builder')).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Return to workflows' }))
    expect(await screen.findByRole('heading', { name: 'Workflows' })).toBeInTheDocument()
  })

  it('opens the composer after a failure while Send stays off', async () => {
    await openScenario('workflow-editor-generate-failed')
    const box = await screen.findByPlaceholderText('Message the workflow builder')
    expect(box).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
  })
})
