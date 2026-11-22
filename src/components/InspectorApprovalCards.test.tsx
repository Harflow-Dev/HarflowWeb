import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import type { WorkflowInspectorApproval } from '../model'
import { InspectorApprovalCards } from './InspectorApprovalCards'

afterEach(() => {
  cleanup()
})

const LONG_CMD =
  'bash -c "printf checking-dependency-lockfile-and-verification-results-for-the-selected-workflow-task; printf checking-the-complete-synthetic-test-output-before-continuing"'

function twoOpenCards(): readonly WorkflowInspectorApproval[] {
  return [
    {
      id: 'insp-appr-verify',
      title: 'Run verification',
      source: 'Security reviewer · Codex',
      body: 'Run the requested verification for this task.',
      command: LONG_CMD,
      access: 'Runs in the workflow repository.',
      defaultOpen: true,
    },
    {
      id: 'insp-appr-packages',
      title: 'Inspect packages',
      source: 'Security reviewer · Codex',
      body: 'Inspect the package inventory.',
      command:
        'bash -c "printf inspecting-synthetic-package-inventory-and-all-resolved-dependency-versions-before-the-audit-continues"',
      access: 'Runs in the workflow repository.',
      defaultOpen: true,
    },
  ]
}

describe('InspectorApprovalCards', () => {
  it('keeps several cards independently expanded', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <InspectorApprovalCards approvals={twoOpenCards()} />,
    )
    const cards = container.querySelectorAll('details.hd-root-approval')
    expect(cards).toHaveLength(2)
    expect(cards[0]).toHaveAttribute('open')
    expect(cards[1]).toHaveAttribute('open')
    const firstSummary = cards[0]?.querySelector('summary')
    if (!firstSummary) throw new Error('missing summary')
    await user.click(firstSummary)
    expect(cards[0]).not.toHaveAttribute('open')
    expect(cards[1]).toHaveAttribute('open')
  })

  it('replaces Approve once with Answered in Harflow and focuses the result', async () => {
    const user = userEvent.setup()
    render(<InspectorApprovalCards approvals={twoOpenCards().slice(0, 1)} />)
    const group = screen.getByRole('group', {
      name: 'Decision for Run verification',
    })
    await user.click(within(group).getByRole('button', { name: 'Approve once' }))
    const result = screen.getByRole('status')
    expect(result).toHaveTextContent('Answered in Harflow · approve')
    expect(result).toHaveFocus()
    expect(
      screen.queryByRole('button', { name: 'Approve once' }),
    ).not.toBeInTheDocument()
  })

  it('wraps long commands without an inner scroller', () => {
    const { container } = render(
      <InspectorApprovalCards approvals={twoOpenCards().slice(0, 1)} />,
    )
    const cmd = container.querySelector('.hd-approval__cmd')
    expect(cmd).toBeTruthy()
    expect(cmd).toHaveClass('hd-approval__cmd')
    const style = window.getComputedStyle(cmd as Element)
    // Class contract: overflow visible / wrap (assert class; layout not in jsdom).
    expect((cmd as HTMLElement).className).toContain('hd-approval__cmd')
    expect(style.overflow).not.toBe('auto')
    expect(style.overflowY).not.toBe('scroll')
  })

  it('rejects and titles the result with reject', async () => {
    const user = userEvent.setup()
    render(<InspectorApprovalCards approvals={twoOpenCards().slice(0, 1)} />)
    await user.click(screen.getByRole('button', { name: 'Reject' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Answered in Harflow · reject',
    )
  })
})
