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

describe('Workflow editing: More actions and delete', () => {
  it('opens More actions with Generate off and Delete… opening its confirmation', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-more-actions')
    const menu = await screen.findByRole('menu', { name: 'More actions' })
    expect(within(menu).getByRole('menuitem', { name: 'Generate with agent…' })).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(menu).getByRole('menuitem', { name: 'Delete…' }))
    const dialog = await screen.findByRole('dialog', { name: 'Delete workflow ‘Release checklist’?' })
    expect(within(dialog).getByText('Existing run snapshots remain available.')).toBeInTheDocument()
    expect(within(dialog).getByText('Unsaved changes will be lost.')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Delete' })).toBeDisabled()
    expect(screen.queryByRole('menu', { name: 'More actions' })).toBeNull()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('closes More actions with Escape and reopens it from the top bar', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-more-actions')
    await screen.findByRole('menu', { name: 'More actions' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu', { name: 'More actions' })).toBeNull())
    const button = screen.getByRole('button', { name: 'More actions' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(button)
    expect(await screen.findByRole('menu', { name: 'More actions' })).toBeInTheDocument()
  })

  it('turns Delete… off for a workflow that was never saved', async () => {
    await openScenario('workflow-editor-more-actions-unsaved')
    const menu = await screen.findByRole('menu', { name: 'More actions' })
    expect(within(menu).getByRole('menuitem', { name: 'Delete…' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('textbox', { name: 'Workflow name' })).toBeInTheDocument()
  })

  it('leaves the unsaved changes line out when nothing is unsaved', async () => {
    await openScenario('workflow-editor-delete-confirm-saved')
    const dialog = await screen.findByRole('dialog', { name: 'Delete workflow ‘Release checklist’?' })
    expect(within(dialog).queryByText('Unsaved changes will be lost.')).toBeNull()
  })

  it('shows a refused delete under the top bar and keeps the workflow open', async () => {
    await openScenario('workflow-editor-delete-failed')
    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText('Couldn’t delete the workflow.')).toBeInTheDocument()
    expect(within(alert).getByText('The workflow catalog is busy. Try again in a moment.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Workflow canvas' })).toBeInTheDocument()
  })
})

describe('Workflow editing: Edit with agent', () => {
  it('opens the request sheet from the top bar with Propose changes off', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-checking')
    await user.click(await screen.findByRole('button', { name: 'Edit with agent' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit workflow with agent' })
    const request = within(dialog).getByRole('textbox', { name: 'Describe the changes' })
    await user.type(request, 'Add a review')
    expect(request).toHaveValue('Add a review')
    expect(within(dialog).getByRole('button', { name: 'Propose changes' })).toBeDisabled()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('shows the filled-in request sheet', async () => {
    await openScenario('workflow-editor-agent-request')
    const dialog = await screen.findByRole('dialog', { name: 'Edit workflow with agent' })
    expect(within(dialog).getByRole('textbox', { name: 'Describe the changes' })).toHaveValue(
      'Add a security review that runs only when dependencies change',
    )
  })

  it('shows the proposal on the canvas and returns to the editor', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-edit-with-agent')
    const canvas = await screen.findByRole('region', { name: 'Proposed workflow' })
    expect(within(canvas).getByText('Security review')).toBeInTheDocument()
    expect(within(canvas).getByText('Added')).toBeInTheDocument()
    expect(within(canvas).getByText('Removed: Review to End')).toBeInTheDocument()
    const pane = screen.getByRole('complementary', { name: 'Workflow builder' })
    expect(within(pane).getByText('Proposal ready · 1 node added · 1 connection removed')).toBeInTheDocument()
    expect(within(pane).getByText('dependency files changed').tagName).toBe('CODE')
    expect(screen.getByRole('button', { name: 'Apply proposal' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Return to canvas' }))
    expect(await screen.findByRole('region', { name: 'Workflow canvas' })).toBeInTheDocument()
    expect(screen.getByRole('toolbar', { name: 'Add node' })).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Workflow builder' })).toBeNull()
  })

  it('locks the composer while the builder starts and works', async () => {
    await openScenario('workflow-editor-agent-starting')
    expect(await screen.findByText('Starting workflow builder…')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Workflow canvas' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Describe the changes' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Apply proposal' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
    cleanup()
    await openScenario('workflow-editor-agent-working')
    expect(await screen.findByText('Read the workflow draft')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel run' })).toBeDisabled()
  })

  it('shows a failed run with its reason and no Apply', async () => {
    const user = userEvent.setup()
    await openScenario('workflow-editor-agent-failed')
    expect(await screen.findByText('The builder stopped: the harness reported a usage limit.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Apply proposal' })).toBeNull()
    const composer = screen.getByRole('textbox', { name: 'Message the workflow builder' })
    await user.type(composer, 'Try again')
    expect(composer).toHaveValue('Try again')
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
  })

  it('shows a cancelled run with the composer locked', async () => {
    await openScenario('workflow-editor-agent-cancelled')
    const pane = await screen.findByRole('complementary', { name: 'Workflow builder' })
    expect(within(pane).getByText('Cancelled')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Message the workflow builder' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Apply proposal' })).toBeNull()
  })

  it('warns when the canvas changed after the request', async () => {
    await openScenario('workflow-editor-agent-canvas-changed')
    expect(await screen.findByText(/The canvas changed after this request\./)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Apply proposal' })).toBeDisabled()
  })
})
