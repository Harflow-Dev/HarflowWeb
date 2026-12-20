import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  NIGHTLY_AUDIT_RUN_ID,
  workflowExecutionLoadForScenario,
} from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowRunView } from './WorkflowRunView'
import { WORKFLOW_RUN_STEER_EXPLANATION } from './workflowRunUnavailable'

afterEach(() => {
  cleanup()
})

function renderScenario(
  scenarioId: string,
  handlers: {
    readonly onSelectOrchestrator?: (selected: boolean) => void
    readonly onOpenNeedsYou?: () => void
  } = {},
) {
  const load = workflowExecutionLoadForScenario(NIGHTLY_AUDIT_RUN_ID, scenarioId)
  render(<WorkflowRunView load={load} orchestratorSelected {...handlers} />)
  return screen.getByRole('complementary', { name: 'Selected orchestrator' })
}

function composer() {
  return screen.getByRole('textbox', { name: 'Message the orchestrator' })
}

describe('Orchestrator conversation pane (Design workflow-run/orchestrator-*)', () => {
  it('shows the decision line, the earlier exchange and an open composer when selected', () => {
    const pane = renderScenario('workflow-run-orchestrator-selected')
    expect(within(pane).getByText('Orchestrator is choosing the next node…')).toBeInTheDocument()
    expect(within(pane).getByText('CONVERSATION')).toBeInTheDocument()
    expect(
      within(pane).getByText('Skip the docs checker for this run; the docs did not change.'),
    ).toHaveClass('hd-msg-user')
    expect(within(pane).getByText('Answered')).toBeInTheDocument()
    expect(composer()).toHaveAttribute('placeholder', 'Ask or tell the orchestrator')
    expect(composer()).toHaveAccessibleDescription(WORKFLOW_RUN_STEER_EXPLANATION)
    const send = screen.getByRole('button', { name: 'Send to the orchestrator' })
    expect(send).toBeDisabled()
    expect(send).toHaveAccessibleDescription(WORKFLOW_RUN_STEER_EXPLANATION)
    const card = screen.getByRole('button', { name: 'Orchestrator, locked, selected, run needs you' })
    expect(card).toHaveAttribute('aria-pressed', 'true')
    expect(card).toHaveClass('is-selected')
  })

  it('leaves no step selected on the canvas while the orchestrator is selected', () => {
    renderScenario('workflow-run-orchestrator-selected')
    const steps = screen.getByRole('list', { name: /Scan lockfiles/ })
    const selected = within(steps)
      .getAllByRole('listitem')
      .filter((item) => /, selected$/.test(item.textContent ?? ''))
    expect(selected).toEqual([])
  })

  it('closes from the pane and from the card', () => {
    const onSelectOrchestrator = vi.fn()
    const pane = renderScenario('workflow-run-orchestrator-selected', { onSelectOrchestrator })
    fireEvent.click(within(pane).getByRole('button', { name: 'Close' }))
    fireEvent.click(screen.getByRole('button', { name: /Orchestrator, locked, selected/ }))
    expect(onSelectOrchestrator.mock.calls).toEqual([[false], [false]])
  })

  it('locks the composer while a message waits, with Dismiss shown but inert', () => {
    const pane = renderScenario('workflow-run-orchestrator-steering-open')
    expect(within(pane).getByText('Waiting for the orchestrator to respond')).toBeInTheDocument()
    expect(composer()).toHaveAttribute('placeholder', 'One conversation at a time — wait for the reply')
    const dismiss = within(pane).getByRole('button', { name: 'Dismiss' })
    expect(dismiss).toHaveAttribute('aria-disabled', 'true')
    expect(dismiss).toHaveAccessibleDescription(WORKFLOW_RUN_STEER_EXPLANATION)
  })

  it('offers Open Needs you while the run has an open question', () => {
    const onOpenNeedsYou = vi.fn()
    renderScenario('workflow-run-orchestrator-steering-unavailable', { onOpenNeedsYou })
    expect(composer()).toHaveAttribute('placeholder', "Answer the run's open question first.")
    fireEvent.click(screen.getByRole('button', { name: 'Open Needs you' }))
    expect(onOpenNeedsYou).toHaveBeenCalledTimes(1)
  })

  it('shows Cancelling in the top bar without Pause or Cancel run', () => {
    renderScenario('workflow-run-orchestrator-steering-cancelling')
    expect(screen.getByText('Cancelling')).toHaveClass('hd-badge--running')
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cancel run' })).toBeNull()
    expect(composer()).toHaveAttribute('placeholder', 'Messages are off — this run is cancelling')
  })

  it('captions a message whose delivery is unknown', () => {
    const pane = renderScenario('workflow-run-orchestrator-steering-unknown')
    expect(pane).toHaveClass('hd-msgq-host')
    expect(within(pane).getByText('Delivery unknown')).toHaveClass('hd-msgq__caption')
    expect(composer()).toHaveAttribute('placeholder', 'Messages are off until delivery is settled')
  })

  it('replaces the card metadata with Needs you while the orchestrator awaits a reply', () => {
    const pane = renderScenario('workflow-run-orchestrator-attention-waiting')
    const card = screen.getByRole('button', { name: 'Orchestrator, locked, selected, needs you' })
    expect(within(card).getByText('Needs you')).toHaveClass('hd-orchestrator-attention__cue')
    expect(within(card).queryByText('Choosing the next node')).toBeNull()
    expect(within(pane).queryByText('Orchestrator is choosing the next node…')).toBeNull()
    expect(
      within(pane).getByText('The orchestrator asked a question. Reply to continue.'),
    ).toBeInTheDocument()
    expect(composer()).toHaveAttribute('placeholder', 'Reply to the orchestrator')
  })

  it.each([
    ['workflow-run-orchestrator-steering-stale', 'The run moved on since this conversation started.'],
    [
      'workflow-run-orchestrator-steering-expired',
      'This conversation expired after 30 minutes. The run waits for you until you dismiss it or send a new message.',
    ],
  ])('draws the held note with Dismiss in %s', (scenarioId, text) => {
    const pane = renderScenario(scenarioId)
    expect(within(pane).getByText('The run is waiting for you.')).toBeInTheDocument()
    const note = within(pane).getByRole('status')
    expect(note).toHaveClass('hd-rq-note')
    expect(within(note).getByText(text)).toBeInTheDocument()
    expect(within(note).getByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
    expect(within(pane).getByText('Your next message starts a new conversation.')).toBeInTheDocument()
  })

  it('shows the refusal reason when a command is refused', () => {
    const pane = renderScenario('workflow-run-orchestrator-steering-command-refused')
    const note = within(pane).getByRole('status')
    expect(note).toHaveTextContent("The orchestrator couldn't carry out that request. Reply to continue.")
    expect(note).toHaveTextContent('Reason: The request could not be applied to the current run.')
  })

  it('locks the composer while a dismissal settles', () => {
    const pane = renderScenario('workflow-run-orchestrator-steering-dismissing')
    expect(within(pane).getByText('Dismissing — waiting for running work to settle')).toBeInTheDocument()
    expect(composer()).toHaveAttribute('placeholder', 'Messages are off while the conversation closes')
  })

  it('parks the run as paused after a dismissal, with Resume disabled and its reason', () => {
    const pane = renderScenario('workflow-run-orchestrator-steering-dismissed')
    expect(within(pane).getByText('Conversation dismissed')).toBeInTheDocument()
    const reason =
      'Resume is unavailable. No qualified actionable checkpoint is available; refresh the workflow.'
    expect(within(pane).getByText(reason)).toBeInTheDocument()
    expect(screen.getByText('Paused', { selector: '.hd-badge' })).toHaveClass('hd-badge--warning')
    const resume = screen.getByRole('button', { name: 'Resume' })
    expect(resume).toBeDisabled()
    expect(resume).toHaveAccessibleDescription(reason)
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Cancel run' })).toBeDisabled()
  })
})
