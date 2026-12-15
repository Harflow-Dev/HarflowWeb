import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  NIGHTLY_AUDIT_RUN_ID,
  nightlyAuditRun,
  workflowExecutionLoadFor,
} from '../adapters/mock/workflowExecutionFixtures'
import type { WorkflowRunLoad } from '../model'
import { workflowRunHasParallel } from '../presentation'
import { WorkflowRunView } from './WorkflowRunView'
import { WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION } from './workflowRunUnavailable'

afterEach(() => {
  cleanup()
})

function renderRun(load: WorkflowRunLoad) {
  if (load.kind !== 'ready') throw new Error('expected ready')
  render(
    <WorkflowRunView load={load} parallelAvailable={workflowRunHasParallel(load.run)} />,
  )
}

describe('Run orchestrator attention cue (Design workflow-run/orchestrator-attention, e4e91f0)', () => {
  it('puts the locked orchestrator first in the Standalone strip with Run needs you', () => {
    renderRun(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    const card = screen.getByRole('button', { name: 'Orchestrator, locked, run needs you' })
    const strip = card.closest('.hd-standalone__nodes')
    expect(strip?.firstElementChild).toBe(card)
    expect(card.className).toContain('hd-node--orchestrator')
    expect(card.className).toContain('hd-orchestrator-attention')
    expect(within(card).getByText('Always present')).toBeInTheDocument()
    expect(within(card).getByText('Orchestrator')).toBeInTheDocument()
    // The running metadata stays; the cue is an extra run-level line.
    expect(within(card).getByLabelText('Running')).toBeInTheDocument()
    expect(within(card).getByText('Choosing the next node')).toBeInTheDocument()
    const cue = within(card).getByText('Run needs you')
    expect(cue.className).toContain('hd-orchestrator-attention__cue')
    expect(cue.querySelector('.hd-i-hand')).not.toBeNull()
  })

  it('keeps the card inert when the run has no orchestrator conversation', () => {
    const run = nightlyAuditRun()
    renderRun({
      kind: 'ready',
      run: { ...run, orchestrator: { ...run.orchestrator, conversation: null } },
    })
    const card = screen.getByRole('button', { name: 'Orchestrator, locked, run needs you' })
    expect(card).toBeDisabled()
    expect(card).toHaveAttribute('aria-disabled', 'true')
    expect(card).toHaveAccessibleDescription(WORKFLOW_RUN_ORCHESTRATOR_EXPLANATION)
    expect(card).not.toHaveAttribute('aria-pressed')
  })

  it('makes the card a toggle when the run has a conversation', () => {
    renderRun(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    const card = screen.getByRole('button', { name: 'Orchestrator, locked, run needs you' })
    expect(card).toBeEnabled()
    expect(card).toHaveAttribute('aria-pressed', 'false')
  })

  it('leaves the worker owning its request', () => {
    renderRun(workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID))
    // The waiting worker keeps its own Needs you glyph and the run pane keeps its approval.
    expect(screen.getByRole('complementary', { name: 'Selected step' })).toHaveTextContent(
      'Publish changes',
    )
    expect(screen.getByText('Needs you 01:41')).toBeInTheDocument()
  })

  it('shows only the running orchestrator when no worker needs the person', () => {
    const run = nightlyAuditRun()
    const nodes = run.nodes.map((node) =>
      node.status === 'needs-you' ? { ...node, status: 'pending' as const } : node,
    )
    renderRun({ kind: 'ready', run: { ...run, nodes } })
    const card = screen.getByRole('button', { name: 'Orchestrator, locked' })
    expect(card.className).not.toContain('hd-orchestrator-attention')
    expect(within(card).queryByText('Run needs you')).toBeNull()
    expect(within(card).getByText('Choosing the next node')).toBeInTheDocument()
  })

  it('does not change the Parallel view footer', () => {
    const load = workflowExecutionLoadFor(NIGHTLY_AUDIT_RUN_ID)
    if (load.kind !== 'ready') throw new Error('expected ready')
    render(<WorkflowRunView load={load} activeView="parallel" parallelAvailable />)
    expect(screen.queryByRole('button', { name: /Orchestrator, locked/ })).toBeNull()
  })
})
