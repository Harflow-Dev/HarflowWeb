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

async function statusRow(text: RegExp): Promise<HTMLElement> {
  return screen.findByText(text)
}

describe('Workflow editing: validate and save', () => {
  it('checking keeps the edit, marks the draft unsaved and turns Save and Run off', async () => {
    await openScenario('workflow-editor-checking')
    expect(await statusRow(/^Checking workflow… · \d+ nodes · \d+ on demand$/)).toBeInTheDocument()
    expect(screen.getAllByText('Unsaved changes · Revision 7')[0]).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Run, save changes first' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Discard' })).toBeEnabled()
  })

  it('invalid names the problem and the Save it blocks', async () => {
    await openScenario('workflow-editor-invalid')
    expect(await statusRow(/^Node ‘Review’ has no outgoing connection\. · /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save, fix the problem first' })).toBeDisabled()
  })

  it('validate-unavailable says the validator did not respond', async () => {
    await openScenario('workflow-editor-validate-unavailable')
    expect(await statusRow(/^Unable to validate workflow\. The validator did not respond\./)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save, fix the problem first' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('an edit in the inspector starts a check and Discard returns to the saved revision', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-discard-confirm')
    const dialog = await screen.findByRole('dialog', { name: 'Discard unsaved changes?' })
    expect(dialog).toHaveAccessibleDescription('The workflow returns to revision 7, its last saved revision.')
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.click(within(dialog).getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getAllByText('Revision 7')[0]).toBeInTheDocument()
    expect(screen.queryByText(/Unsaved changes/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
  })

  it('missing child workflows list their paths and open the Replace all confirmation', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-missing-child-paths')
    const menu = await screen.findByRole('menu')
    const items = within(menu).getAllByRole('menuitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Release checklist → Security sweep',
      'Release checklist → Checks → Security sweep',
    ])
    expect(items[1]).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    const inspector = screen.getByRole('complementary', { name: 'Node settings' })
    expect(within(inspector).getByText(/^Unavailable workflow: security-sweep\./)).toBeInTheDocument()
    await user.click(within(inspector).getByRole('button', { name: 'Replace all matching nodes…' }))
    const dialog = await screen.findByRole('dialog', { name: 'Replace unavailable workflow in 2 nodes?' })
    expect(within(dialog).getByRole('button', { name: 'Replace all' })).toBeDisabled()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('choosing a missing reference closes the menu and returns focus to its trigger', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-missing-child-paths')
    const menu = await screen.findByRole('menu')
    await user.click(within(menu).getAllByRole('menuitem')[0]!)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(screen.getByRole('button', { name: 'Review missing workflows' })).toHaveFocus()
  })

  it('conflict keeps the draft and offers an unavailable Save copy and reload', async () => {
    await openScenario('workflow-editor-conflict-unreadable')
    expect(await screen.findByText(/could not be read\. It may have been deleted\./)).toBeInTheDocument()
    expect(screen.getByText('Workflow ‘release-checklist’ was not found.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save copy and reload' })).toBeDisabled()
  })

  it('save-failed shows the refusal over the editor', async () => {
    await openScenario('workflow-editor-save-failed')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Couldn’t save the workflow.')
    expect(alert).toHaveTextContent('The workflow catalog is busy. Try again in a moment.')
  })

  it('load-failed shows the message and Retry reads again', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-load-failed')
    expect(await screen.findByText('Workflow could not be loaded')).toBeInTheDocument()
    expect(screen.getByText('The workflow file could not be read.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Workflow could not be loaded')).toBeInTheDocument()
  })

  it('a new workflow asks for a name and keeps Save off', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-name-entry-empty')
    const name = await screen.findByRole('textbox', { name: 'Workflow name' })
    expect(name).toHaveAttribute('placeholder', 'New workflow')
    expect(screen.getAllByText('Unsaved changes')[0]).toBeInTheDocument()
    expect(await statusRow(/^Enter a workflow name\. · /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
    await user.type(name, 'Ship')
    expect(name).toHaveValue('Ship')
    expect(await statusRow(/^Checking workflow… · /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('name-entry-focused puts focus in the name field', async () => {
    await openScenario('workflow-editor-name-entry-focused')
    const name = await screen.findByRole('textbox', { name: 'Workflow name' })
    await waitFor(() => expect(name).toHaveFocus())
  })
})
