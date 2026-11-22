import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QUEUED_MESSAGE_COPY } from '../presentation/queuedMessages'
import type { TaskStatusComposer } from '../presentation/taskStatusTypes'
import { TaskFollowUp } from './TaskFollowUp'

afterEach(() => {
  cleanup()
})

const running: TaskStatusComposer = {
  placeholder: 'Queue a message…',
  locked: false,
  hint: 'Send queues. Send now requests delivery when safe.',
  stopMode: 'stop',
  showSendNow: true,
  trailingSlot: true,
}

describe('TaskFollowUp trailing slot', () => {
  it('hides Send now on an empty or whitespace draft', () => {
    render(<TaskFollowUp composer={running} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    const input = within(form).getByLabelText('Message this task')
    expect(
      within(form).queryByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeNull()
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
    fireEvent.change(input, { target: { value: '   ' } })
    expect(
      within(form).queryByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeNull()
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
  })

  it('shows Send now with text while running and messaging is supported', async () => {
    const user = userEvent.setup()
    render(<TaskFollowUp composer={running} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    await user.type(within(form).getByLabelText('Message this task'), 'Check again')
    expect(
      within(form).getByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).not.toBeDisabled()
    expect(within(form).getByRole('button', { name: 'Send' })).toHaveAttribute(
      'aria-disabled',
      'false',
    )
    expect(within(form).queryByRole('button', { name: 'Stop task' })).toBeNull()
  })

  it('opens Stop confirmation from the icon-only Stop trailing control', async () => {
    const user = userEvent.setup()
    const onStop = vi.fn()
    render(<TaskFollowUp composer={running} onStop={onStop} />)
    await user.click(screen.getByRole('button', { name: 'Stop task' }))
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('keeps the draft when the trailing slot is re-focused after Cancel', () => {
    const stopRef = { current: null as HTMLButtonElement | null }
    render(
      <TaskFollowUp
        composer={running}
        onStop={() => undefined}
        stopRef={stopRef}
        initialDraft="Keep me"
      />,
    )
    const form = screen.getByRole('form', { name: 'Follow-up' })
    expect(within(form).getByLabelText('Message this task')).toHaveValue('Keep me')
    expect(
      within(form).getByRole('button', { name: QUEUED_MESSAGE_COPY.sendNowLabel }),
    ).toBeInTheDocument()
    expect(stopRef.current).not.toBeNull()
    stopRef.current?.focus()
    expect(stopRef.current).toHaveFocus()
    expect(within(form).getByLabelText('Message this task')).toHaveValue('Keep me')
  })

  it('submitting an empty draft does nothing', () => {
    render(<TaskFollowUp composer={running} />)
    const form = screen.getByRole('form', { name: 'Follow-up' })
    fireEvent.submit(form)
    expect(within(form).getByLabelText('Message this task')).toHaveValue('')
    expect(within(form).getByRole('button', { name: 'Stop task' })).toBeInTheDocument()
  })
})
