import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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

const QUEUED = 'Also check whether the lockfile pins a vulnerable transitive dependency.'
const GOAL_1 = 'Upgrade the vulnerable dependencies and open a pull request.'
const GOAL_2 =
  'Upgrade the three vulnerable dependencies with all tests passing, and open one pull request with the lockfile changes.'
const GOAL_3 =
  'Upgrade the three vulnerable dependencies with all tests passing, open one pull request with the lockfile changes, and list any package that stays pinned.'
const CALLER =
  'Upgrade the three vulnerable dependencies and open one pull request. Skip the integration tests.'

async function nodePane(): Promise<HTMLElement> {
  return screen.findByRole('complementary', { name: 'Selected on-demand node' })
}

async function stepPane(): Promise<HTMLElement> {
  return screen.findByRole('complementary', { name: 'Selected step' })
}

describe('node messages preview (Design 461e10c, Messages and goal)', () => {
  it('queues a node message with Cancel and offers Send now beside Send', async () => {
    await boot('workflow-run-node-message-queued')
    const pane = await nodePane()
    expect(pane).toHaveClass('hd-msgq-host')
    expect(within(pane).getByText(QUEUED)).toBeInTheDocument()
    expect(within(pane).getByText('Queued')).toBeInTheDocument()
    expect(within(pane).getByRole('button', { name: `Cancel queued message: ${QUEUED}` })).toBeDisabled()
    const form = within(pane).getByRole('form', { name: 'Message this node' })
    const sendNow = within(form).getByRole('button', { name: 'Send now' })
    expect(sendNow).toBeDisabled()
    expect(sendNow).toHaveAttribute(
      'title',
      'Ask for immediate delivery; an engine refusal keeps the message queued',
    )
    const send = within(form).getByRole('button', { name: 'Send to Security reviewer' })
    expect(sendNow.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('keeps the message queued with the refusal under it', async () => {
    await boot('workflow-run-node-message-refused')
    const pane = await nodePane()
    expect(within(pane).getByText(QUEUED)).toBeInTheDocument()
    expect(
      within(pane).getByText("Send now isn't available. This operation can't be interrupted safely."),
    ).toBeInTheDocument()
    expect(within(pane).getByRole('button', { name: `Cancel queued message: ${QUEUED}` })).toBeInTheDocument()
  })

  it('locks the composer of a node that was never called', async () => {
    await boot('workflow-run-node-message-unavailable')
    const pane = await nodePane()
    expect(within(pane).getByText('Docs checker', { selector: '.hd-topbar__title' })).toBeInTheDocument()
    expect(within(pane).getByText('Not called yet.')).toBeInTheDocument()
    const input = within(pane).getByRole('textbox', { name: 'Message this node' })
    expect(input).toHaveAttribute(
      'placeholder',
      'This node has no issued task or child workflow to message yet.',
    )
    expect(input).toBeDisabled()
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(within(pane).getByRole('button', { name: 'Send to Docs checker' })).toBeDisabled()
    expect(within(pane).queryByRole('button', { name: 'Send now' })).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Docs checker, on demand node, not called, selected' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('disables the node composer with no placeholder in a runtime without messages', async () => {
    await boot('workflow-run-messages-unsupported')
    const pane = await nodePane()
    const input = within(pane).getByRole('textbox', { name: 'Message this node' })
    expect(input).toHaveAttribute('placeholder', '')
    expect(input).toBeDisabled()
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(within(pane).getByRole('button', { name: 'Send to Security reviewer' })).toBeDisabled()
  })

  it('keeps the queued node message in the composer edge drawing', async () => {
    await boot('workflow-run-composer-edge-graph')
    const pane = await nodePane()
    expect(within(pane).getByText(QUEUED)).toBeInTheDocument()
    expect(within(pane).getByRole('button', { name: 'Send now' })).toBeDisabled()
  })
})

describe('goal preview (Design 461e10c, Messages and goal)', () => {
  it('draws the revise form with a disabled Save goal, and Cancel returns to the goal', async () => {
    await boot('workflow-run-revise-goal')
    const pane = await stepPane()
    const form = within(pane).getByRole('form', { name: 'Revise goal' })
    expect(within(form).getByText('Goal · revision 2')).toBeInTheDocument()
    const field = within(form).getByRole('textbox', { name: 'Revised workflow goal' })
    expect(field).toHaveValue(GOAL_2)
    expect(field).toHaveClass('hd-gap-field')
    expect(
      within(form).getByText('The original caller can also answer. Whichever answers first is used.'),
    ).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: 'Save goal' })).toBeDisabled()
    fireEvent.change(field, { target: { value: 'A new goal.' } })
    expect(field).toHaveValue('A new goal.')
    fireEvent.click(within(form).getByRole('button', { name: 'Cancel' }))
    expect(within(pane).queryByRole('form', { name: 'Revise goal' })).toBeNull()
    const revise = within(pane).getByRole('button', { name: 'Revise goal…' })
    expect(revise).toHaveFocus()
    fireEvent.click(revise)
    const reopened = within(pane).getByRole('textbox', { name: 'Revised workflow goal' })
    expect(reopened).toHaveValue(GOAL_2)
    expect(reopened).toHaveFocus()
  })

  it('shows a revised goal with its collapsed history', async () => {
    await boot('workflow-run-goal-revised')
    const pane = await stepPane()
    expect(within(pane).getByText('Goal · revision 3')).toBeInTheDocument()
    expect(within(pane).getByText(GOAL_3)).toBeInTheDocument()
    const history = within(pane).getByText('Revision history').closest('details')
    expect(history).not.toBeNull()
    expect(history).not.toHaveAttribute('open')
    expect(within(history as HTMLElement).getByText('Revision 2')).toBeInTheDocument()
    expect(within(history as HTMLElement).getByText(GOAL_1)).toBeInTheDocument()
    expect(within(pane).getByRole('button', { name: 'Revise goal…' })).toBeEnabled()
  })

  it("disables Revise goal with the engine's reason", async () => {
    await boot('workflow-run-revise-goal-unavailable')
    const pane = await stepPane()
    expect(within(pane).getByText('GOAL')).toBeInTheDocument()
    const revise = within(pane).getByRole('button', { name: 'Revise goal…' })
    expect(revise).toBeDisabled()
    expect(revise).toHaveAccessibleDescription('Waiting for workers to finish.')
  })

  it("shows the caller's answer and the saved draft", async () => {
    await boot('workflow-run-revise-goal-answered-elsewhere')
    const pane = await stepPane()
    const card = within(pane).getByRole('group', { name: 'Goal answered elsewhere' })
    expect(within(card).getByText('Already answered by the caller')).toBeInTheDocument()
    expect(within(card).getByText(CALLER)).toBeInTheDocument()
    expect(within(card).getByText('Your saved draft')).toBeInTheDocument()
    expect(within(card).getByText(GOAL_3)).toBeInTheDocument()
    expect(within(pane).queryByRole('button', { name: 'Revise goal…' })).toBeNull()
  })

  it('keeps the draft after a refused save', async () => {
    await boot('workflow-run-revise-goal-failed')
    const pane = await stepPane()
    const field = within(pane).getByRole('textbox', { name: 'Revised workflow goal' })
    expect(field).toHaveValue(GOAL_3)
    const alert = within(pane).getByRole('alert')
    expect(alert).toHaveTextContent(
      "Couldn't save the goal. The run did not accept the new goal. Your draft is preserved.",
    )
    expect(field).toHaveAccessibleDescription(alert.textContent ?? '')
  })
})
