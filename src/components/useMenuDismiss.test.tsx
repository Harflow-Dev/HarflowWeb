import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { WORKFLOW_EDITOR_HELP_ID } from './WorkflowEditorFields'
import { WorkflowEditorMoreMenu } from './WorkflowEditorMoreMenu'
import { WorkflowsNewMenu } from './WorkflowsNewMenu'

afterEach(() => {
  cleanup()
})

function NewMenu() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button">Elsewhere</button>
      <WorkflowsNewMenu open={open} onMenu={setOpen} onGenerate={() => {}} />
    </>
  )
}

function MoreMenu() {
  const [open, setOpen] = useState(false)
  return (
    <WorkflowEditorMoreMenu open={open} deleteAvailable onMenu={setOpen} onDelete={() => {}} />
  )
}

describe('unavailable Delete', () => {
  it('names why Delete is off for a workflow that was never saved', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p id={WORKFLOW_EDITOR_HELP_ID}>Unavailable here.</p>
        <WorkflowEditorMoreMenu open deleteAvailable={false} onMenu={() => {}} onDelete={() => {}} />
      </>,
    )
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Delete…' })).toHaveAccessibleDescription('Unavailable here.')
  })
})

describe('menu focus convention', () => {
  it('focuses the first item on open, roves with arrows and returns to the trigger on Escape', async () => {
    const user = userEvent.setup()
    render(<NewMenu />)
    const trigger = screen.getByRole('button', { name: 'New workflow' })
    await user.click(trigger)
    const items = screen.getAllByRole('menuitem')
    expect(items[0]).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(items[1]).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(items[0]).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(items[1]).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('closes on Tab and lets focus move on', async () => {
    const user = userEvent.setup()
    render(<NewMenu />)
    await user.click(screen.getByRole('button', { name: 'New workflow' }))
    expect(screen.getAllByRole('menuitem')[0]).toHaveFocus()
    await user.tab()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(screen.getAllByRole('button', { name: 'New workflow' })[0]).not.toHaveFocus()
  })

  it('does not take focus back on an outside click', async () => {
    const user = userEvent.setup()
    render(<NewMenu />)
    await user.click(screen.getByRole('button', { name: 'New workflow' }))
    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    await user.click(elsewhere)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(elsewhere).toHaveFocus()
  })

  it('applies the same convention to the editor More actions menu', async () => {
    const user = userEvent.setup()
    render(<MoreMenu />)
    const trigger = screen.getByRole('button', { name: 'More actions' })
    await user.click(trigger)
    expect(screen.getAllByRole('menuitem')[0]).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
  })
})
