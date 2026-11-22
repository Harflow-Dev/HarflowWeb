import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { inspectorApprovalRunForScenario } from '../adapters/mock/inspectorApprovalFixtures'
import { nightlyAuditRun } from '../adapters/mock/workflowExecutionFixtures'
import { WorkflowRunDetail } from './WorkflowRunDetail'
import { WorkflowRunOnDemandPane } from './WorkflowRunOnDemandPane'

afterEach(() => {
  cleanup()
})

describe('Workflow run inspector approvals', () => {
  it('puts goal/activity and approval cards in one scroll on the selected step', () => {
    const run = inspectorApprovalRunForScenario(
      nightlyAuditRun(),
      'workflow-run-inspector-approvals-single',
    )
    if (!run) throw new Error('expected single run')
    const { container } = render(<WorkflowRunDetail detail={run.detail} />)
    const scroll = container.querySelector('[data-inspector-scroll]')
    expect(scroll).toBeTruthy()
    expect(within(scroll as HTMLElement).getByText('GOAL')).toBeInTheDocument()
    expect(
      within(scroll as HTMLElement).getByRole('region', {
        name: 'Task approval requests',
      }),
    ).toBeInTheDocument()
    expect(
      within(scroll as HTMLElement).getByText('Run verification'),
    ).toBeInTheDocument()
  })

  it('shares call content, approvals, and queued reply in one on-demand scroll', () => {
    const run = inspectorApprovalRunForScenario(
      nightlyAuditRun(),
      'workflow-run-inspector-approvals',
    )
    if (!run) throw new Error('expected stacked run')
    const demand = run.onDemand.find(
      (node) => node.inspectorApprovals !== undefined,
    )
    if (!demand) throw new Error('missing on-demand approvals')
    const { container } = render(
      <WorkflowRunOnDemandPane detail={demand} onClose={() => undefined} />,
    )
    const scroll = container.querySelector(
      '.hd-composer-edge-viewport > .hd-scroll',
    )
    expect(scroll).toBeTruthy()
    const body = within(scroll as HTMLElement)
    expect(body.getByText(/Runs only when the orchestrator/)).toBeInTheDocument()
    expect(body.getByText(/Call 2 · Codex/)).toBeInTheDocument()
    const approvals = body.getByRole('region', {
      name: 'Task approval requests',
    })
    expect(approvals).toBeInTheDocument()
    // Design: cards sit immediately after the caption — not after the call body.
    const caption = body.getByText(/Call 2 · Codex/)
    const userBubble = body.getByText(
      'Check the lockfile diff for packages with known advisories.',
    )
    expect(
      caption.compareDocumentPosition(approvals) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      approvals.compareDocumentPosition(userBubble) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(body.getByText('Check the lockfile too.')).toBeInTheDocument()
    expect(
      body.getByRole('button', { name: /Cancel queued message/ }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Send now' })).toBeNull()
    const openCards = container.querySelectorAll(
      'details.hd-root-approval[open]',
    )
    expect(openCards.length).toBe(1)
  })

  it('opens several cards for the expanded scenario', () => {
    const run = inspectorApprovalRunForScenario(
      nightlyAuditRun(),
      'workflow-run-inspector-approvals-expanded',
    )
    if (!run) throw new Error('expected expanded run')
    const demand = run.onDemand.find(
      (node) => node.inspectorApprovals !== undefined,
    )
    if (!demand) throw new Error('missing on-demand approvals')
    const { container } = render(
      <WorkflowRunOnDemandPane detail={demand} onClose={() => undefined} />,
    )
    expect(
      container.querySelectorAll('details.hd-root-approval[open]'),
    ).toHaveLength(4)
  })
})
